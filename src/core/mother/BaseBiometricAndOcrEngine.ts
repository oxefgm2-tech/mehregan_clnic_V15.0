import type {
  BaseDualVerifyThresholds,
  BaseReconcileDecision,
  BaseReconcileInput,
} from './BaseModuleTypes.ts';

/**
 * Mother Class: BaseBiometricAndOcrEngine
 * Pure biometric vector math, Persian/Arabic digit normalization, Modulo-11 Iranian National ID
 * validation & PII masking, 15-digit ISO-11784/11785 microchip normalization, and 4-state
 * dual-layer signal reconciliation matrix. Reusable across any Web/Node project.
 */
export abstract class BaseBiometricAndOcrEngine {
  protected defaultThresholds: BaseDualVerifyThresholds;

  constructor(defaultThresholds?: Partial<BaseDualVerifyThresholds>) {
    this.defaultThresholds = {
      petBiometricMinSimilarity: defaultThresholds?.petBiometricMinSimilarity ?? 0.82,
      petBiometricReviewFloor: defaultThresholds?.petBiometricReviewFloor ?? 0.64,
      ocrMinConfidence: defaultThresholds?.ocrMinConfidence ?? 0.75,
    };
  }

  public getDefaultThresholds(): BaseDualVerifyThresholds {
    return { ...this.defaultThresholds };
  }

  public normalizeDigitsLatin(input: string): string {
    return String(input || '')
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  }

  public normalizePhone(raw: string): string {
    return this.normalizeDigitsLatin(raw).replace(/\s|-/g, '').replace(/^(\+98|0098)/, '0');
  }

  public validateIranianNationalIdModulo11(raw: string): { normalized: string; valid: boolean } {
    const digits = this.normalizeDigitsLatin(raw).replace(/\D/g, '');
    if (!/^\d{10}$/.test(digits)) return { normalized: digits, valid: false };
    if (/^(\d)\1{9}$/.test(digits)) return { normalized: digits, valid: false };
    const check = Number(digits[9]);
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += Number(digits[i]) * (10 - i);
    }
    const rem = sum % 11;
    const valid = (rem < 2 && check === rem) || (rem >= 2 && check === 11 - rem);
    return { normalized: digits, valid };
  }

  public maskIranianNationalId(digits: string): string {
    const clean = this.normalizeDigitsLatin(digits).replace(/\D/g, '');
    if (clean.length < 4) return '***';
    return `***-******-${clean.slice(-1)}`;
  }

  public normalizeIso15Microchip(raw: string): { code: string; validIso15: boolean } {
    const ascii = this.normalizeDigitsLatin(raw).trim().replace(/[\s-]/g, '');
    const onlyDigits = ascii.replace(/\D/g, '');
    if (/^\d{15}$/.test(onlyDigits)) {
      return { code: onlyDigits, validIso15: true };
    }
    return { code: ascii, validIso15: false };
  }

  public l2NormalizeVector(vec: number[]): number[] {
    let normSq = 0;
    for (const v of vec) normSq += v * v;
    const norm = Math.sqrt(normSq);
    if (norm < 1e-12) return vec.map(() => 0);
    return vec.map((v) => v / norm);
  }

  public cosineSimilarityUnit(a: number[], b: number[]): number {
    if (!a.length || !b.length) return 0;
    const len = Math.min(a.length, b.length);
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < len; i++) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    if (denom < 1e-12) return 0;
    const raw = dot / denom;
    return Math.max(0, Math.min(1, ((raw + 1) / 2) * 0.15 + Math.max(0, raw) * 0.85));
  }

  public computeDeterministicStructuralVector(rawBytes: Uint8Array, sha256DigestBytes?: Uint8Array): number[] {
    const bins = new Array<number>(64).fill(0);
    const start = Math.min(64, Math.floor(rawBytes.length * 0.1));
    const step = Math.max(1, Math.floor((rawBytes.length - start) / 4096));
    for (let i = start; i < rawBytes.length; i += step) {
      const b = rawBytes[i];
      const next = rawBytes[(i + 1) % rawBytes.length] || 0;
      const grad = Math.abs(b - next);
      bins[b % 32] += 1;
      bins[32 + (grad % 32)] += 1;
    }
    if (sha256DigestBytes && sha256DigestBytes.length >= 32) {
      for (let i = 0; i < 32; i++) {
        bins[i] += sha256DigestBytes[i] / 16;
        bins[32 + i] += sha256DigestBytes[31 - i] / 16;
      }
    }
    return this.l2NormalizeVector(bins);
  }

  /**
   * Pure 4-State Dual-Layer Reconciliation Matrix
   */
  public reconcileDualSignals(input: BaseReconcileInput): BaseReconcileDecision {
    const bioTop = input.biometricCandidates[0];
    const ocrTop = input.ocrCandidates[0];
    const thresholds = input.thresholds || this.defaultThresholds;
    const ocrHighConf = input.ocrConfidence >= thresholds.ocrMinConfidence;

    if (input.documentType === 'GUARDIAN_NATIONAL_ID' && input.nationalIdChecksumValid === false) {
      return {
        verdict: 'CONFLICT_BLOCKED',
        reasonFa: 'شماره ملی استخراج‌شده توسط OCR از نظر الگوریتم کنترل رقم نامعتبر است.',
        canProceedDirectly: false,
        canEnrollCurrentFrame: false,
        requiresSupervisorOverride: true,
      };
    }

    if (input.ocrCandidates.length === 0) {
      return {
        verdict: 'MANUAL_REVIEW_REQUIRED',
        reasonFa: 'مدرک OCR با هیچ پرونده یا رکوردی در پایگاه داده تطبیق داده نشد.',
        canProceedDirectly: false,
        canEnrollCurrentFrame: false,
        requiresSupervisorOverride: true,
      };
    }

    if (input.expectedPetId && ocrTop && ocrTop.petId !== input.expectedPetId) {
      return {
        verdict: 'CONFLICT_BLOCKED',
        reasonFa: `مدرک OCR متعلق به «${ocrTop.petName}» است و با پرونده انتخاب‌شده مغایرت دارد.`,
        canProceedDirectly: false,
        canEnrollCurrentFrame: false,
        requiresSupervisorOverride: true,
      };
    }

    const ocrMatchedBio =
      bioTop !== undefined && input.ocrCandidates.some((c) => c.petId === bioTop.petId);

    if (bioTop && !ocrMatchedBio) {
      return {
        verdict: 'CONFLICT_BLOCKED',
        reasonFa: `تضاد دو لایه: بیومتریک متعلق به «${bioTop.petName}» اما مدرک OCR متعلق به «${ocrTop.petName}» است.`,
        canProceedDirectly: false,
        canEnrollCurrentFrame: false,
        requiresSupervisorOverride: true,
      };
    }

    if (input.biometricModeUsed === 'webauthn_passkey' && ocrMatchedBio && ocrHighConf) {
      return {
        verdict: 'VERIFIED_DUAL_MATCH',
        reasonFa: 'تأیید دوگانه برقرار است: کلید سخت‌افزاری WebAuthn با مدرک OCR تطابق کامل دارد.',
        canProceedDirectly: true,
        canEnrollCurrentFrame: false,
        requiresSupervisorOverride: false,
        matchedPet: ocrTop,
      };
    }

    if (!input.hasEnrolledTemplateForOcrCandidate && input.hasCapturedPetFrame && ocrHighConf) {
      return {
        verdict: 'ENROLL_SUGGESTED',
        reasonFa: `مدرک OCR برای «${ocrTop.petName}» معتبر است؛ الگوی بیومتریک هنوز ثبت نشده و آماده ثبت اولیه است.`,
        canProceedDirectly: false,
        canEnrollCurrentFrame: true,
        requiresSupervisorOverride: false,
        matchedPet: ocrTop,
      };
    }

    const score = input.bestBiometricScore ?? 0;
    if (ocrMatchedBio && score >= thresholds.petBiometricMinSimilarity && ocrHighConf) {
      return {
        verdict: 'VERIFIED_DUAL_MATCH',
        reasonFa: `تطابق دوگانه تأیید شد (${Math.round(score * 100)}٪ شباهت بیومتریک + OCR معتبر).`,
        canProceedDirectly: true,
        canEnrollCurrentFrame: false,
        requiresSupervisorOverride: false,
        matchedPet: bioTop,
      };
    }

    if (score >= thresholds.petBiometricReviewFloor && ocrTop) {
      return {
        verdict: 'MANUAL_REVIEW_REQUIRED',
        reasonFa: `امتیاز شباهت بیومتریک (${Math.round(score * 100)}٪) در محدوده میانی است و نیاز به بازبینی دستی دارد.`,
        canProceedDirectly: false,
        canEnrollCurrentFrame: false,
        requiresSupervisorOverride: true,
        matchedPet: ocrTop,
      };
    }

    return {
      verdict: 'MANUAL_REVIEW_REQUIRED',
      reasonFa: 'تطبیق کامل بیومتریک و OCR حاصل نشد؛ تأیید سرپرست بخش یا پذیرش لازم است.',
      canProceedDirectly: false,
      canEnrollCurrentFrame: input.hasCapturedPetFrame && !input.hasEnrolledTemplateForOcrCandidate,
      requiresSupervisorOverride: true,
      matchedPet: ocrTop,
    };
  }
}
