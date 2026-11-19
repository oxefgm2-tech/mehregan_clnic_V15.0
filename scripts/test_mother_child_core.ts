import assert from 'node:assert/strict';
import {
  BaseAccountingEngine,
  BaseBaleMessengerEngine,
  type BaseInvoiceRecord,
  type BaseMessengerMenuButton,
  type BaseMessengerServiceCategory,
  type TenantBrandConfig,
} from '../src/core/mother/index.ts';
import {
  MehreganAccountingEngine,
  MehreganAuthEngine,
  MehreganBaleMessengerEngine,
  MehreganBiometricEngine,
  MehreganTicketingEngine,
} from '../src/core/mehregan/index.ts';
import { NodeCryptoProvider } from '../src/core/mehregan/NodeCryptoProvider.ts';

// ------------------------------------------------------------
// 1. Prove Reusability: Instantiate a Second Unrelated Child Project
// ------------------------------------------------------------
const SECOND_PROJECT_BRAND: TenantBrandConfig = {
  tenantId: 'isfahan-dental-child',
  brandNameFa: 'کلینیک دندانپزشکی نمونه اصفهان',
  brandNameEn: 'Sample Dental Clinic',
  domainUrl: 'https://sample-dental.example.ir',
  addressFa: 'اصفهان، خیابان چهارباغ',
  phone: '03130001122',
  emergencyPhone: '09130001122',
  descriptionFa: 'نمونه پروژه فرزند دوم مبتنی بر هسته مادر مشترک',
  mapLinks: { neshan: 'https://nshn.ir/sample' },
  workingHours: {
    enabled: true,
    timezone: 'Asia/Tehran',
    sections: {},
  },
};

class SampleDentalAccountingEngine extends BaseAccountingEngine<{ target: string; total: number }> {
  public override exportExternalAccountingPackage(inv: BaseInvoiceRecord) {
    const t = this.computeInvoiceTotals(inv);
    return { target: 'Sepidar', total: t.finalTotal };
  }
}

class SampleDentalBaleEngine extends BaseBaleMessengerEngine {
  public override getServicesSummary(): string[] {
    return ['ایمپلنت', 'ارتودنسی'];
  }
  public override getMenuButtons(): BaseMessengerMenuButton[] {
    return [{ text: 'نوبت دندانپزشکی', callback_data: 'dental_apt' }];
  }
  public override getServiceCatalog(): BaseMessengerServiceCategory[] {
    return [];
  }
}

function runMotherChildSuite(): void {
  // Test Child 1: Mehregan Engines
  const crypto = new NodeCryptoProvider();
  const auth = new MehreganAuthEngine(crypto, 'test-secret-key-mehregan');
  const hash = auth.hashPassword('SecurePass#1405');
  assert.equal(auth.verifyPassword('SecurePass#1405', hash), true);
  assert.equal(auth.verifyPassword('WrongPass', hash), false);
  assert.equal(auth.normalizeIdentity('۰۹۱۳-۳۱۱-۵۵۰۹'), '09133115509');

  const petChallenge = auth.createLivenessChallenge('pet');
  assert.equal(petChallenge.challengeType, 'pet_respiratory_motion');
  const staffChallenge = auth.createLivenessChallenge('staff');
  assert.ok(['blink_and_head_turn', 'smile_and_blink'].includes(staffChallenge.challengeType));

  const signed = auth.issueSignedToken({ kind: 'test', uid: 'u1' }, 5);
  const verified = auth.verifySignedToken(signed.token);
  assert.equal(verified.valid, true);
  assert.equal(verified.payload?.uid, 'u1');

  // Ticketing
  const ticketing = new MehreganTicketingEngine();
  const ticket = ticketing.createTicketRecord(
    { title: 'آماده‌سازی اتاق جراحی', assigneeUsername: 'doctor.mehregan', priority: 'high' },
    { username: 'dr.bayati', name: 'دکتر بیاتی' },
    { username: 'doctor.mehregan', name: 'دکتر کشوری', role: 'veterinarian' }
  );
  assert.equal(ticket.status, 'open');
  assert.equal(ticketing.isValidStatusTransition('completed'), true);
  ticketing.applyTicketUpdate(ticket, { status: 'completed', note: 'انجام شد' }, { username: 'doctor.mehregan', name: 'دکتر کشوری' });
  assert.equal(ticket.updates.length, 1);

  // Accounting & Parsian 1405 Export
  const accounting = new MehreganAccountingEngine();
  const sampleInv: BaseInvoiceRecord = {
    id: 'inv-mc-1',
    invoiceNumber: '1405001',
    subtotal: 2000000,
    discount: 200000,
    tax: 162000,
    finalTotal: 1962000,
    paymentMethod: 'pos',
    items: [{ id: 's1', title: 'جراحی بافت نرم', quantity: 1, unitPrice: 2000000 }],
  };
  const voucher = accounting.generateDoubleEntryVoucher(sampleInv);
  assert.equal(voucher.isBalanced, true, 'Double-entry voucher must satisfy Debit === Credit');
  assert.equal(voucher.totalDebit, voucher.totalCredit);
  const parsianPkg = accounting.exportExternalAccountingPackage(sampleInv, 'vps_ubuntu');
  assert.ok(parsianPkg.tsvContentWithBom.startsWith('\uFEFF'));
  assert.ok(parsianPkg.jsonFilename.startsWith('parsian_inv_1405001_'));

  // Bale Messenger Child
  const bale = new MehreganBaleMessengerEngine();
  const info = bale.generateInfoPayload();
  assert.equal(info.neshan_link, 'https://nshn.ir/32_bZnCYQxaMFQ');
  assert.equal(bale.getServiceCatalog().length, 6);

  // Biometric & OCR Child
  const bio = new MehreganBiometricEngine();
  assert.equal(bio.detectSpeciesAndModality('گربه پرشین').mode, 'feline_periocular_muzzle');
  assert.equal(bio.validateIranianNationalIdModulo11('۰۰۹۹۹۹۹۹۹۴').valid, true);
  assert.equal(bio.maskIranianNationalId('0099999994'), '***-******-4');

  // Test Child 2: Second Unrelated Project Using Same Mother Classes
  const dentalAccounting = new SampleDentalAccountingEngine();
  const dentalExport = dentalAccounting.exportExternalAccountingPackage(sampleInv);
  assert.equal(dentalExport.target, 'Sepidar');
  assert.equal(dentalAccounting.generateDoubleEntryVoucher(sampleInv).isBalanced, true);

  const dentalBale = new SampleDentalBaleEngine(SECOND_PROJECT_BRAND);
  assert.equal(dentalBale.generateInfoPayload().name, 'کلینیک دندانپزشکی نمونه اصفهان');
  assert.deepEqual(dentalBale.getServicesSummary(), ['ایمپلنت', 'ارتودنسی']);

  console.log('✅ Mother/Child Cross-Project Core Suite Passed (Mehregan Child + Second Sample Child).');
}

runMotherChildSuite();
