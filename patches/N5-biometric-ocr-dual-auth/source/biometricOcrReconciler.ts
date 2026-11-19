import { createHash } from 'crypto';

export type OcrDocType =
  | 'PET_PASSPORT_MICROCHIP'
  | 'GUARDIAN_NATIONAL_ID'
  | 'CLINIC_CARD_OR_RECORD_NO'
  | 'UNKNOWN';

export type ReconciliationVerdict =
  | 'VERIFIED_DUAL_MATCH'
  | 'ENROLL_SUGGESTED'
  | 'MANUAL_REVIEW_REQUIRED'
  | 'CONFLICT_BLOCKED';

export interface ReconciliationThresholds {
  petBiometricMinSimilarity: number;
  petBiometricReviewFloor: number;
  ocrMinConfidence: number;
}

export interface ReconcileCandidate {
  petId: string;
  petName: string;
  ownerName: string;
  biometricSimilarity?: number;
  matchedBy: string[];
}

export interface ReconcileDecisionInput {
  biometricCandidates: ReconcileCandidate[];
  ocrCandidates: ReconcileCandidate[];
  bestBiometricScore: number | null;
  biometricModeUsed: 'canine_rhinarium' | 'feline_periocular_muzzle' | 'webauthn_passkey' | 'unregistered_pet';
  ocrConfidence: number;
  documentType: OcrDocType;
  nationalIdChecksumValid?: boolean;
  expectedPetId?: string;
  hasEnrolledTemplateForOcrCandidate: boolean;
  hasCapturedPetFrame: boolean;
  thresholds: ReconciliationThresholds;
}

export interface ReconcileDecisionOutput {
  verdict: ReconciliationVerdict;
  matchedPet?: ReconcileCandidate;
  canEnrollCurrentFrame: boolean;
}

/**
 * Normalizes Persian (۰-۹) and Arabic-Indic (٠-٩) digits to standard ASCII Latin digits (0-9).
 */
export function normalizeDigitsLatin(input: string): string {
  return String(input || '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/**
 * Validates a 10-digit Iranian National ID using the official Modulo-11 positional check digit.
 */
export function validateIranianNationalIdModulo11(raw: string): {
  normalized: string;
  valid: boolean;
} {
  const digits = normalizeDigitsLatin(raw).replace(/\D/g, '');
  if (!/^\d{10}$/.test(digits)) {
    return { normalized: digits, valid: false };
  }
  if (/^(\d)\1{9}$/.test(digits)) {
    return { normalized: digits, valid: false };
  }
  const check = Number(digits[9]);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(digits[i]) * (10 - i);
  }
  const rem = sum % 11;
  const valid = (rem < 2 && check === rem) || (rem >= 2 && check === 11 - rem);
  return { normalized: digits, valid };
}

/**
 * Masks an Iranian National ID to ***-******-X so raw PII never enters audit logs.
 */
export function maskIranianNationalId(digits: string): string {
  const clean = normalizeDigitsLatin(digits).replace(/\D/g, '');
  if (clean.length < 4) return '***';
  return `***-******-${clean.slice(-1)}`;
}

/**
 * Computes a salted SHA-256 hash of a National ID for non-reversible audit correlation.
 */
export function hashNationalIdSalted(digits: string, salt: string): string {
  const clean = normalizeDigitsLatin(digits).replace(/\D/g, '');
  if (!clean) return '';
  return createHash('sha256').update(`${salt}:nid:${clean}`).digest('hex');
}

/**
 * Normalizes microchip strings and validates 15-digit ISO 11784/11785 FDX-B numeric codes.
 */
export function normalizeMicrochipCode(raw: string): { code: string; validIso15: boolean } {
  const ascii = normalizeDigitsLatin(raw).trim().replace(/[\s-]/g, '');
  const onlyDigits = ascii.replace(/\D/g, '');
  if (/^\d{15}$/.test(onlyDigits)) {
    return { code: onlyDigits, validIso15: true };
  }
  return { code: ascii, validIso15: false };
}

/**
 * L2-normalizes a feature vector onto the unit hypersphere.
 */
export function l2NormalizeVector(vec: number[]): number[] {
  let normSq = 0;
  for (const v of vec) normSq += v * v;
  const norm = Math.sqrt(normSq);
  if (norm < 1e-12) return vec.map(() => 0);
  return vec.map((v) => v / norm);
}

/**
 * Bounded [0..1] cosine similarity between two embedding vectors.
 */
export function cosineSimilarityUnit(a: number[], b: number[]): number {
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

/**
 * Deterministic 4-state cross-reconciliation decision function between Layer 1 (Biometric) and Layer 2 (OCR).
 */
export function reconcileBiometricAndOcrSignals(
  input: ReconcileDecisionInput
): ReconcileDecisionOutput {
  const {
    biometricCandidates,
    ocrCandidates,
    bestBiometricScore,
    biometricModeUsed,
    ocrConfidence,
    documentType,
    nationalIdChecksumValid,
    expectedPetId,
    hasEnrolledTemplateForOcrCandidate,
    hasCapturedPetFrame,
    thresholds,
  } = input;

  if (documentType === 'GUARDIAN_NATIONAL_ID' && nationalIdChecksumValid === false) {
    return { verdict: 'CONFLICT_BLOCKED', canEnrollCurrentFrame: false };
  }

  const intersection = biometricCandidates.filter((bc) =>
    ocrCandidates.some((oc) => oc.petId === bc.petId)
  );

  if (biometricCandidates.length > 0 && ocrCandidates.length > 0 && intersection.length === 0) {
    return { verdict: 'CONFLICT_BLOCKED', canEnrollCurrentFrame: false };
  }

  if (expectedPetId && ocrCandidates.length === 1 && ocrCandidates[0].petId !== String(expectedPetId)) {
    return { verdict: 'CONFLICT_BLOCKED', canEnrollCurrentFrame: false };
  }

  if (intersection.length === 1) {
    const candidate = intersection[0];
    const ocrMatch = ocrCandidates.find((c) => c.petId === candidate.petId);
    const mergedReasons = Array.from(
      new Set([...candidate.matchedBy, ...(ocrMatch?.matchedBy || [])])
    );
    const bioStrong =
      biometricModeUsed === 'webauthn_passkey' ||
      (bestBiometricScore !== null && bestBiometricScore >= thresholds.petBiometricMinSimilarity);
    const ocrStrong = ocrConfidence >= thresholds.ocrMinConfidence;

    return {
      verdict: bioStrong && ocrStrong ? 'VERIFIED_DUAL_MATCH' : 'MANUAL_REVIEW_REQUIRED',
      matchedPet: { ...candidate, matchedBy: mergedReasons },
      canEnrollCurrentFrame: false,
    };
  }

  if (ocrCandidates.length === 1 && ocrConfidence >= thresholds.ocrMinConfidence) {
    const ocrOnlyPet = ocrCandidates[0];
    if (!hasEnrolledTemplateForOcrCandidate && biometricCandidates.length === 0) {
      return {
        verdict: 'ENROLL_SUGGESTED',
        matchedPet: ocrOnlyPet,
        canEnrollCurrentFrame: hasCapturedPetFrame,
      };
    }
    return {
      verdict: 'MANUAL_REVIEW_REQUIRED',
      matchedPet: ocrOnlyPet,
      canEnrollCurrentFrame: false,
    };
  }

  return {
    verdict: 'MANUAL_REVIEW_REQUIRED',
    canEnrollCurrentFrame: false,
  };
}
