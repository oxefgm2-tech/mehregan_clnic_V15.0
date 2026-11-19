import type {
  BaseAuthUserRecord,
  BaseLivenessChallengeSpec,
  BaseLivenessTargetRole,
  ICryptoProvider,
} from './BaseModuleTypes.ts';

export interface BaseAuthEngineOptions {
  tokenSecret: string;
  roleAliases?: Record<string, string>;
  privilegedTaskRoles?: string[];
  privilegedUserManagerRoles?: string[];
  privilegedUsernames?: string[];
  allowedInvitationRoles?: string[];
}

/**
 * Mother Class: BaseAuthAndRbacEngine
 * Domain-agnostic authentication, password hashing, RBAC evaluation, token signing,
 * and active liveness challenge generation. Child projects extend and override hooks.
 */
export abstract class BaseAuthAndRbacEngine {
  protected crypto: ICryptoProvider;
  protected options: BaseAuthEngineOptions;

  constructor(cryptoProvider: ICryptoProvider, options: BaseAuthEngineOptions) {
    this.crypto = cryptoProvider;
    this.options = options;
  }

  /**
   * Normalize Persian/Arabic digits and strip whitespace/formatting from usernames/phones
   */
  public normalizeIdentity(value: string): string {
    return String(value || '')
      .trim()
      .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
      .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
      .replace(/[\s()-]/g, '');
  }

  public hashPassword(password: string): string {
    const salt = this.crypto.randomHex(16);
    const hash = this.crypto.hashScrypt(password, salt);
    return `scrypt:${salt}:${hash}`;
  }

  public verifyPassword(password: string, storedHash: string): boolean {
    if (!storedHash) return false;
    if (storedHash.startsWith('scrypt:')) {
      const parts = storedHash.split(':');
      const salt = parts[1];
      const hash = parts[2];
      if (!salt || !hash) return false;
      const testHash = this.crypto.hashScrypt(password, salt);
      return this.crypto.timingSafeEqualHex(hash, testHash);
    }
    if (storedHash.startsWith('pbkdf2:')) {
      const parts = storedHash.split(':');
      const salt = parts[1];
      const hash = parts[2];
      if (!salt || !hash) return false;
      const testHash = this.crypto.hashPbkdf2(password, salt, 100000);
      return this.crypto.timingSafeEqualHex(hash, testHash);
    }
    return password === storedHash;
  }

  public normalizeRoleAlias(roleRaw: string | undefined): string {
    if (!roleRaw) return '';
    const aliases = this.getRoleAliases();
    return aliases[roleRaw] || roleRaw;
  }

  public getRoleAliases(): Record<string, string> {
    return this.options.roleAliases || {};
  }

  public roleHasPermission(
    roleRaw: string | undefined,
    permission: string,
    permissionsMap: Map<string, Set<string>>
  ): boolean {
    if (!roleRaw) return false;
    const normalizedRole = this.normalizeRoleAlias(roleRaw);
    return Boolean(
      permissionsMap.get(roleRaw)?.has(permission) ||
      permissionsMap.get(normalizedRole)?.has(permission)
    );
  }

  public isTaskManager(user: Pick<BaseAuthUserRecord, 'role' | 'username'>): boolean {
    const roles = this.options.privilegedTaskRoles || ['admin'];
    const names = this.options.privilegedUsernames || [];
    return roles.includes(user.role) || names.includes(user.username);
  }

  public isUserManager(user: Pick<BaseAuthUserRecord, 'role'>): boolean {
    const roles = this.options.privilegedUserManagerRoles || ['admin'];
    return roles.includes(user.role);
  }

  public getAllowedInvitationRoles(): string[] {
    return this.options.allowedInvitationRoles || ['admin', 'user'];
  }

  public findMatchingUser(
    users: BaseAuthUserRecord[],
    usernameOrPhone: string,
    password: string,
    bootstrapToken?: string
  ): BaseAuthUserRecord | undefined {
    const raw = String(usernameOrPhone || '').trim();
    const norm = this.normalizeIdentity(raw);
    return users.find((candidate) => {
      const matchIdentity =
        candidate.username === raw ||
        candidate.email === raw ||
        (norm.length > 0 && this.normalizeIdentity(candidate.phone || '') === norm);
      if (!matchIdentity) return false;
      return (
        this.verifyPassword(password, candidate.password) ||
        (Boolean(bootstrapToken) && password === bootstrapToken)
      );
    });
  }

  public issueSignedToken(
    payload: Record<string, unknown>,
    ttlMinutes: number
  ): { token: string; expiresAt: string } {
    const expMs = Date.now() + ttlMinutes * 60 * 1000;
    const jsonBytes = new TextEncoder().encode(JSON.stringify({ ...payload, exp: expMs }));
    const body = BaseAuthAndRbacEngine.toBase64Url(jsonBytes);
    const sig = this.crypto.hmacSha256Base64Url(this.options.tokenSecret, body);
    return {
      token: `${body}.${sig}`,
      expiresAt: new Date(expMs).toISOString(),
    };
  }

  public verifySignedToken(tokenStr: string): { valid: boolean; payload?: Record<string, unknown>; reason?: string } {
    const parts = String(tokenStr || '').split('.');
    if (parts.length !== 2) return { valid: false, reason: 'ساختار توکن نامعتبر است.' };
    const body = parts[0];
    const sig = parts[1];
    const expectedSig = this.crypto.hmacSha256Base64Url(this.options.tokenSecret, body);
    if (sig !== expectedSig) {
      return { valid: false, reason: 'امضای دیجیتال توکن معتبر نیست.' };
    }
    try {
      const decoded = BaseAuthAndRbacEngine.fromBase64Url(body);
      const parsed = JSON.parse(decoded) as Record<string, unknown>;
      if (!parsed.exp || Date.now() > Number(parsed.exp)) {
        return { valid: false, reason: 'مهلت اعتبار توکن به پایان رسیده است.' };
      }
      return { valid: true, payload: parsed };
    } catch {
      return { valid: false, reason: 'محتوای توکن قابل بازخوانی نیست.' };
    }
  }

  /**
   * Mother factory method for generating active liveness challenges.
   * Child classes override `buildChallengeForRole` for domain-specific challenges.
   */
  public createLivenessChallenge(
    targetRole: BaseLivenessTargetRole,
    ttlMs: number = 3 * 60 * 1000
  ): BaseLivenessChallengeSpec {
    const sessionId = this.crypto.randomUuid();
    const spec = this.buildChallengeForRole(targetRole);
    const issuedAt = Date.now();
    return {
      sessionId,
      targetRole,
      challengeType: spec.challengeType,
      challengePromptFa: spec.challengePromptFa,
      expectedActions: spec.expectedActions,
      expectedDurationSec: spec.expectedDurationSec,
      issuedAt,
      expiresAt: issuedAt + ttlMs,
    };
  }

  protected buildChallengeForRole(_targetRole: BaseLivenessTargetRole): {
    challengeType: string;
    challengePromptFa: string;
    expectedActions: string[];
    expectedDurationSec: number;
  } {
    if (Math.random() > 0.5) {
      return {
        challengeType: 'smile_and_blink',
        challengePromptFa: 'لبخند بزنید و ۲ بار پلک بزنید',
        expectedActions: ['smile', 'blink'],
        expectedDurationSec: 2.5,
      };
    }
    return {
      challengeType: 'blink_and_head_turn',
      challengePromptFa: 'پلک بزنید و سر را کمی به سمت راست بچرخانید',
      expectedActions: ['blink', 'turn_right'],
      expectedDurationSec: 2.5,
    };
  }

  private static toBase64Url(bytes: Uint8Array): string {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    const b64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  private static fromBase64Url(b64u: string): string {
    const padded = b64u.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64u.length + 3) % 4);
    if (typeof atob === 'function') {
      const bin = atob(padded);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(arr);
    }
    return Buffer.from(padded, 'base64').toString('utf-8');
  }
}
