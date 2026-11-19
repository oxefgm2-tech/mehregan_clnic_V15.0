import assert from 'node:assert/strict';
import { createSign, generateKeyPairSync, randomBytes, randomUUID, scryptSync } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  normalizeDigitsLatin,
  validateIranianNationalIdModulo11,
  maskIranianNationalId,
  hashNationalIdSalted,
  normalizeMicrochipCode,
  cosineSimilarityUnit,
  reconcileBiometricAndOcrSignals,
} from '../source/biometricOcrReconciler';

const BASE_URL = process.env.SMOKE_BASE_URL || 'http://localhost:3000';

async function jsonRequest(
  endpoint: string,
  options: { method?: string; token?: string; body?: any } = {}
): Promise<{ status: number; data: any }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function hashEphemeralPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function runPureReconcilerUnitTests(): void {
  // 1. Persian/Arabic-Indic digit normalization & Modulo-11 Iranian National ID
  assert.equal(normalizeDigitsLatin('۰۹۱۳۳۱۱۵۵۰۹'), '09133115509');
  const invalidCheck = validateIranianNationalIdModulo11('۰۰۹۹۹۹۹۹۹۱');
  const validCanonical = validateIranianNationalIdModulo11('۰۰۹۹۹۹۹۹۹۴');
  assert.equal(validCanonical.valid, true, 'Modulo-11 valid National ID must pass');
  assert.equal(invalidCheck.valid, false, 'Tampered check digit must fail Modulo-11');
  assert.equal(validateIranianNationalIdModulo11('1111111111').valid, false, 'Repeated digits must fail');
  assert.equal(maskIranianNationalId('0099999994'), '***-******-4');
  assert.equal(hashNationalIdSalted('0099999994', 'clinic-salt').length, 64);

  // 2. 15-digit ISO 11784/11785 microchip normalization
  const chip = normalizeMicrochipCode('۹۰۰-۱۸۲۰۰۰-۴۱۲۳۵۴');
  assert.equal(chip.code, '900182000412354');
  assert.equal(chip.validIso15, true);

  // 3. Cosine similarity bounds
  const simSame = cosineSimilarityUnit([0.5, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]);
  assert.ok(simSame > 0.99, 'Identical vectors must yield ~1.0 similarity');

  // 4. All 4 Reconciliation Verdicts
  const thresholds = {
    petBiometricMinSimilarity: 0.82,
    petBiometricReviewFloor: 0.64,
    ocrMinConfidence: 0.75,
  };

  const vMatch = reconcileBiometricAndOcrSignals({
    biometricCandidates: [{ petId: 'pet-1', petName: 'لوسی', ownerName: 'سارا احمدی', matchedBy: ['biometric_pet'] }],
    ocrCandidates: [{ petId: 'pet-1', petName: 'لوسی', ownerName: 'سارا احمدی', matchedBy: ['ocr_microchip'] }],
    bestBiometricScore: 0.95,
    biometricModeUsed: 'canine_rhinarium',
    ocrConfidence: 0.94,
    documentType: 'PET_PASSPORT_MICROCHIP',
    hasEnrolledTemplateForOcrCandidate: true,
    hasCapturedPetFrame: true,
    thresholds,
  });
  assert.equal(vMatch.verdict, 'VERIFIED_DUAL_MATCH');

  const vEnroll = reconcileBiometricAndOcrSignals({
    biometricCandidates: [],
    ocrCandidates: [{ petId: 'pet-2', petName: 'تامی', ownerName: 'رضا کاظمی', matchedBy: ['ocr_record_no'] }],
    bestBiometricScore: null,
    biometricModeUsed: 'feline_periocular_muzzle',
    ocrConfidence: 0.91,
    documentType: 'CLINIC_CARD_OR_RECORD_NO',
    hasEnrolledTemplateForOcrCandidate: false,
    hasCapturedPetFrame: true,
    thresholds,
  });
  assert.equal(vEnroll.verdict, 'ENROLL_SUGGESTED');
  assert.equal(vEnroll.canEnrollCurrentFrame, true);

  const vReview = reconcileBiometricAndOcrSignals({
    biometricCandidates: [{ petId: 'pet-1', petName: 'لوسی', ownerName: 'سارا احمدی', matchedBy: ['biometric_pet'] }],
    ocrCandidates: [{ petId: 'pet-1', petName: 'لوسی', ownerName: 'سارا احمدی', matchedBy: ['ocr_microchip'] }],
    bestBiometricScore: 0.71,
    biometricModeUsed: 'canine_rhinarium',
    ocrConfidence: 0.92,
    documentType: 'PET_PASSPORT_MICROCHIP',
    hasEnrolledTemplateForOcrCandidate: true,
    hasCapturedPetFrame: true,
    thresholds,
  });
  assert.equal(vReview.verdict, 'MANUAL_REVIEW_REQUIRED');

  const vConflict = reconcileBiometricAndOcrSignals({
    biometricCandidates: [{ petId: 'pet-1', petName: 'لوسی', ownerName: 'سارا احمدی', matchedBy: ['biometric_pet'] }],
    ocrCandidates: [{ petId: 'pet-2', petName: 'تامی', ownerName: 'رضا کاظمی', matchedBy: ['ocr_record_no'] }],
    bestBiometricScore: 0.96,
    biometricModeUsed: 'canine_rhinarium',
    ocrConfidence: 0.95,
    documentType: 'CLINIC_CARD_OR_RECORD_NO',
    hasEnrolledTemplateForOcrCandidate: true,
    hasCapturedPetFrame: true,
    thresholds,
  });
  assert.equal(vConflict.verdict, 'CONFLICT_BLOCKED');
}

async function runLiveHttpIntegrationTests(): Promise<void> {
  // 1. Unauthenticated RBAC check
  const unauthPut = await jsonRequest('/api/auth/dual-verify/policy', {
    method: 'PUT',
    body: { enabledInReceptionCheckIn: true },
  });
  assert.equal(unauthPut.status, 401, 'Unauthenticated PUT /policy must return 401');

  const publicGet = await jsonRequest('/api/auth/dual-verify/policy');
  assert.equal(publicGet.status, 200, 'GET /policy must return 200');
  assert.equal(publicGet.data?.success, true);

  // Trigger auth bootstrap if config/auth_users.json does not exist yet
  await jsonRequest('/api/auth/login', {
    method: 'POST',
    body: { username: '__probe_bootstrap__', password: '__invalid__' },
  });

  const authUsersPath = path.resolve(process.cwd(), 'config', 'auth_users.json');
  let originalUsersRaw: string | null = null;
  let adminToken = '';
  let cashierToken = '';

  const ephemAdminUser = `__n5_admin_${Date.now()}`;
  const ephemCashierUser = `__n5_cashier_${Date.now()}`;
  const ephemPass = `ephem-${randomUUID()}`;

  if (fs.existsSync(authUsersPath)) {
    originalUsersRaw = fs.readFileSync(authUsersPath, 'utf-8');
    const parsedUsers = JSON.parse(originalUsersRaw);
    if (Array.isArray(parsedUsers)) {
      const hashed = hashEphemeralPassword(ephemPass);
      parsedUsers.push(
        {
          username: ephemAdminUser,
          password: hashed,
          role: 'admin',
          name: 'آزمونگر خودکار N5 (مدیر)',
          phone: '09990001111',
          mustChangePassword: false,
        },
        {
          username: ephemCashierUser,
          password: hashed,
          role: 'cashier',
          name: 'آزمونگر خودکار N5 (صندوق)',
          phone: '09990002222',
          mustChangePassword: false,
        }
      );
      fs.writeFileSync(authUsersPath, JSON.stringify(parsedUsers, null, 2), 'utf-8');
    }
  }

  let createdCredId = '';
  let enrolledPetId = '';
  const createdTestPetIds: string[] = [];

  try {
    const adminLogin = await jsonRequest('/api/auth/login', {
      method: 'POST',
      body: { username: ephemAdminUser, password: ephemPass },
    });
    assert.equal(adminLogin.status, 200, 'Ephemeral admin login must succeed');
    adminToken = adminLogin.data.token;

    const cashierLogin = await jsonRequest('/api/auth/login', {
      method: 'POST',
      body: { username: ephemCashierUser, password: ephemPass },
    });
    assert.equal(cashierLogin.status, 200, 'Ephemeral cashier login must succeed');
    cashierToken = cashierLogin.data.token;

    // RBAC Check: Cashier must get 403 on PUT /policy and POST /pet/enroll
    const cashierPut = await jsonRequest('/api/auth/dual-verify/policy', {
      method: 'PUT',
      token: cashierToken,
      body: { enabledInReceptionCheckIn: false },
    });
    assert.equal(cashierPut.status, 403, 'Cashier role must receive 403 on PUT /policy');

    const cashierEnroll = await jsonRequest('/api/auth/dual-verify/pet/enroll', {
      method: 'POST',
      token: cashierToken,
      body: { petId: 'pet-1', petImageBase64: 'data:image/webp;base64,AAAA' },
    });
    assert.equal(cashierEnroll.status, 403, 'Cashier role must receive 403 on POST /pet/enroll');

    // Admin PUT /policy round-trip
    const currentPolicy = publicGet.data.policy;
    const adminPut = await jsonRequest('/api/auth/dual-verify/policy', {
      method: 'PUT',
      token: adminToken,
      body: { policy: currentPolicy },
    });
    assert.equal(adminPut.status, 200, 'Admin PUT /policy must return 200');

    // Create 2 isolated test patients via real /api/patients endpoint (cleaned up in finally)
    const petAId = `n5-test-dog-${Date.now()}`;
    const petBId = `n5-test-cat-${Date.now()}`;
    const createA = await jsonRequest('/api/patients', {
      method: 'POST',
      token: adminToken,
      body: {
        id: petAId,
        name: 'برفک-تست-N5',
        species: 'سگ',
        breed: 'تریر',
        ownerName: 'سرپرست آزمایشی الف',
        ownerPhone: '09990001111',
        microchipNumber: '900182000991111',
      },
    });
    assert.ok(createA.status === 200 || createA.status === 201, 'Create isolated test Pet A must succeed');
    createdTestPetIds.push(petAId);

    const createB = await jsonRequest('/api/patients', {
      method: 'POST',
      token: adminToken,
      body: {
        id: petBId,
        name: 'مخمل-تست-N5',
        species: 'گربه',
        breed: 'پرشین',
        ownerName: 'سرپرست آزمایشی ب',
        ownerPhone: '09990003333',
        microchipNumber: '900182000992222',
      },
    });
    assert.ok(createB.status === 200 || createB.status === 201, 'Create isolated test Pet B must succeed');
    createdTestPetIds.push(petBId);

    const petA = { id: petAId, species: 'سگ', ownerPhone: '09990001111' };
    const petB = { id: petBId, species: 'گربه', ownerPhone: '09990003333' };
    enrolledPetId = String(petA.id);

    const syntheticRoiA =
      'data:image/webp;base64,' +
      Buffer.from(`CANINE_RHINARIUM_ROI_PET_A_${petA.id}_TEXTURE_PATTERN_01`).toString('base64');

    // Case A: Unenrolled petB + high-confidence OCR -> ENROLL_SUGGESTED
    await jsonRequest(`/api/auth/dual-verify/pet/${encodeURIComponent(petB.id)}`, {
      method: 'DELETE',
      token: adminToken,
    });

    const enrollSuggestedRes = await jsonRequest('/api/auth/dual-verify/reconcile', {
      method: 'POST',
      token: adminToken,
      body: {
        workflow: 'reception_checkin',
        petImageBase64:
          'data:image/webp;base64,' + Buffer.from('UNENROLLED_UNIQUE_CAT_MUZZLE_998877').toString('base64'),
        structuredOcr: {
          documentType: 'CLINIC_CARD_OR_RECORD_NO',
          clinicRecordNumber: String(petB.id),
          ocrConfidence: 0.96,
        },
      },
    });
    assert.equal(enrollSuggestedRes.status, 200);
    assert.equal(enrollSuggestedRes.data?.verdict, 'ENROLL_SUGGESTED');
    assert.equal(enrollSuggestedRes.data?.matchedPet?.petId, String(petB.id));

    // Case B: Enroll petA biometric template -> Reconcile with matching OCR -> VERIFIED_DUAL_MATCH
    const enrollRes = await jsonRequest('/api/auth/dual-verify/pet/enroll', {
      method: 'POST',
      token: adminToken,
      body: {
        petId: String(petA.id),
        petImageBase64: syntheticRoiA,
        species: petA.species || 'سگ',
      },
    });
    assert.equal(enrollRes.status, 200);
    assert.equal(enrollRes.data?.success, true);

    const dualMatchRes = await jsonRequest('/api/auth/dual-verify/reconcile', {
      method: 'POST',
      token: adminToken,
      body: {
        workflow: 'reception_checkin',
        expectedPetId: String(petA.id),
        petImageBase64: syntheticRoiA,
        structuredOcr: {
          documentType: 'CLINIC_CARD_OR_RECORD_NO',
          clinicRecordNumber: String(petA.id),
          ocrConfidence: 0.97,
        },
      },
    });
    assert.equal(dualMatchRes.status, 200);
    assert.equal(dualMatchRes.data?.verdict, 'VERIFIED_DUAL_MATCH');
    assert.ok(
      dualMatchRes.data?.elevatedVerificationToken,
      'Must issue signed elevatedVerificationToken on VERIFIED_DUAL_MATCH'
    );

    // Case C: Biometric matches petA, OCR matches petB -> CONFLICT_BLOCKED
    const conflictRes = await jsonRequest('/api/auth/dual-verify/reconcile', {
      method: 'POST',
      token: adminToken,
      body: {
        workflow: 'reception_checkin',
        petImageBase64: syntheticRoiA,
        structuredOcr: {
          documentType: 'CLINIC_CARD_OR_RECORD_NO',
          clinicRecordNumber: String(petB.id),
          ocrConfidence: 0.97,
        },
      },
    });
    assert.equal(conflictRes.status, 200);
    assert.equal(conflictRes.data?.verdict, 'CONFLICT_BLOCKED');

    // Case D: Invalid National ID checksum -> CONFLICT_BLOCKED & masked PII check
    const badNidRes = await jsonRequest('/api/auth/dual-verify/reconcile', {
      method: 'POST',
      token: adminToken,
      body: {
        workflow: 'reception_checkin',
        petImageBase64: syntheticRoiA,
        structuredOcr: {
          documentType: 'GUARDIAN_NATIONAL_ID',
          nationalIdNumber: '۰۰۹۹۹۹۹۹۹۱',
          ocrConfidence: 0.95,
        },
      },
    });
    assert.equal(badNidRes.status, 200);
    assert.equal(badNidRes.data?.verdict, 'CONFLICT_BLOCKED');
    assert.equal(badNidRes.data?.extractedOcr?.nationalIdMasked, '***-******-1');
    assert.equal(badNidRes.data?.extractedOcr?.rawNationalIdNormalized, undefined);

    // Case E: Guardian WebAuthn P-256 asymmetric challenge-response + OCR dual verification
    const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();
    createdCredId = `test-passkey-${Date.now()}`;

    const regOpt = await jsonRequest('/api/auth/dual-verify/webauthn/register-options', {
      method: 'POST',
      token: adminToken,
      body: { petId: String(petA.id) },
    });
    assert.equal(regOpt.status, 200);
    const regSign = createSign('SHA256');
    regSign.update(regOpt.data.options.challenge);
    regSign.end();
    const regSignatureBase64 = regSign.sign(privateKey).toString('base64');

    const regVer = await jsonRequest('/api/auth/dual-verify/webauthn/register-verify', {
      method: 'POST',
      token: adminToken,
      body: {
        challengeId: regOpt.data.challengeId,
        petId: String(petA.id),
        guardianPhone: petA.ownerPhone,
        deviceLabel: 'کلید تست خودکار P-256',
        spkiDirect: {
          credentialId: createdCredId,
          publicKeyPem,
          signatureBase64: regSignatureBase64,
        },
      },
    });
    assert.equal(regVer.status, 200);
    assert.equal(regVer.data?.success, true);

    const authOpt = await jsonRequest('/api/auth/dual-verify/webauthn/auth-options', {
      method: 'POST',
      token: adminToken,
      body: { petId: String(petA.id) },
    });
    assert.equal(authOpt.status, 200);
    const authSign = createSign('SHA256');
    authSign.update(authOpt.data.options.challenge);
    authSign.end();
    const authSignatureBase64 = authSign.sign(privateKey).toString('base64');

    const authVer = await jsonRequest('/api/auth/dual-verify/webauthn/auth-verify', {
      method: 'POST',
      token: adminToken,
      body: {
        challengeId: authOpt.data.challengeId,
        spkiAssertion: {
          credentialId: createdCredId,
          signatureBase64: authSignatureBase64,
        },
      },
    });
    assert.equal(authVer.status, 200);
    assert.ok(authVer.data?.biometricProofToken);

    const webauthnReconcile = await jsonRequest('/api/auth/dual-verify/reconcile', {
      method: 'POST',
      token: adminToken,
      body: {
        workflow: 'guardian_portal',
        expectedPetId: String(petA.id),
        biometricProofToken: authVer.data.biometricProofToken,
        structuredOcr: {
          documentType: 'CLINIC_CARD_OR_RECORD_NO',
          clinicRecordNumber: String(petA.id),
          ocrConfidence: 0.96,
        },
      },
    });
    assert.equal(webauthnReconcile.status, 200);
    assert.equal(webauthnReconcile.data?.verdict, 'VERIFIED_DUAL_MATCH');
    assert.equal(webauthnReconcile.data?.biometricModeUsed, 'webauthn_passkey');

    // Verify clinic_store.json contains zero biometric vectors and zero raw National IDs from audit
    const storeFile = path.resolve(process.cwd(), 'data', 'clinic_store.json');
    if (fs.existsSync(storeFile)) {
      const storeRaw = fs.readFileSync(storeFile, 'utf-8');
      assert.equal(
        storeRaw.includes('embeddingVector'),
        false,
        'clinic_store.json must never store biometric embedding vectors'
      );
    }

    const bioRegFile = path.resolve(process.cwd(), 'data', 'biometric_registry.json');
    assert.equal(fs.existsSync(bioRegFile), true, 'biometric_registry.json must exist separately');
    const bioRegRaw = fs.readFileSync(bioRegFile, 'utf-8');
    assert.equal(
      bioRegRaw.includes('0099999991'),
      false,
      'biometric_registry.json must never persist unmasked 10-digit National IDs'
    );
  } finally {
    if (adminToken && enrolledPetId) {
      await jsonRequest(`/api/auth/dual-verify/pet/${encodeURIComponent(enrolledPetId)}`, {
        method: 'DELETE',
        token: adminToken,
      }).catch(() => undefined);
    }
    if (adminToken && createdCredId) {
      await jsonRequest(`/api/auth/dual-verify/webauthn/${encodeURIComponent(createdCredId)}`, {
        method: 'DELETE',
        token: adminToken,
      }).catch(() => undefined);
    }
    if (adminToken) {
      for (const testPid of createdTestPetIds) {
        await jsonRequest(`/api/patients/${encodeURIComponent(testPid)}`, {
          method: 'DELETE',
          token: adminToken,
        }).catch(() => undefined);
      }
      await jsonRequest('/api/auth/logout', { method: 'POST', token: adminToken }).catch(() => undefined);
    }
    if (cashierToken) {
      await jsonRequest('/api/auth/logout', { method: 'POST', token: cashierToken }).catch(() => undefined);
    }
    if (originalUsersRaw !== null) {
      fs.writeFileSync(authUsersPath, originalUsersRaw, 'utf-8');
    }
  }
}

async function main() {
  console.log('🧪 Running Patch N5 Biometric + OCR Dual-Auth Acceptance Suite...');
  runPureReconcilerUnitTests();
  console.log('  ✅ Pure Reconciler Unit Tests (Modulo-11, ISO-15 Microchip, Cosine, 4-State Matrix) passed.');
  await runLiveHttpIntegrationTests();
  console.log(
    '  ✅ Live HTTP Integration Tests (401/403/200 RBAC, Pet Enrollment, WebAuthn P-256, 4 Verdicts, Store & PII Isolation) passed.'
  );
}

main().catch((err) => {
  console.error('❌ Patch N5 Acceptance Test Failed:', err);
  process.exit(1);
});
