import {
  createHash,
  createHmac,
  pbkdf2Sync,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from 'crypto';
import type { ICryptoProvider } from '../mother/BaseModuleTypes.ts';

/**
 * Node.js Cryptography Provider implementing Mother ICryptoProvider
 * Keeps Mother & Child engines free of runtime-locked imports when bundled for browsers.
 */
export class NodeCryptoProvider implements ICryptoProvider {
  public hashScrypt(password: string, saltHex: string): string {
    return scryptSync(password, saltHex, 64).toString('hex');
  }

  public hashPbkdf2(password: string, saltHex: string, iterations: number): string {
    return pbkdf2Sync(password, saltHex, iterations, 64, 'sha512').toString('hex');
  }

  public randomHex(byteLength: number): string {
    return randomBytes(byteLength).toString('hex');
  }

  public randomUuid(): string {
    return randomUUID();
  }

  public timingSafeEqualHex(hexA: string, hexB: string): boolean {
    const bufA = Buffer.from(hexA, 'hex');
    const bufB = Buffer.from(hexB, 'hex');
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  }

  public hmacSha256Base64Url(secret: string, data: string): string {
    return createHmac('sha256', secret).update(data).digest('base64url');
  }

  public sha256Hex(data: string | Uint8Array): string {
    return createHash('sha256').update(data).digest('hex');
  }
}
