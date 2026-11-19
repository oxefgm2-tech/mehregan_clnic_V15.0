import { BaseAccountingEngine } from '../mother/BaseAccountingEngine.ts';
import type { BaseInvoiceRecord } from '../mother/BaseModuleTypes.ts';

export interface ParsianExportPackage {
  exportPayload: Record<string, unknown>;
  tsvContentWithBom: string;
  jsonFilename: string;
  txtFilename: string;
  safeInvoiceNumber: string;
}

/**
 * Child Class: MehreganAccountingEngine extends BaseAccountingEngine
 * Adds Mehregan Veterinary Clinic chart-of-accounts defaults and Parsian 1405
 * JSON + UTF-8 BOM Tab-Delimited pre-invoice export formatting.
 */
export class MehreganAccountingEngine extends BaseAccountingEngine<ParsianExportPackage> {
  constructor() {
    super({
      systemLabel: 'Mehregan Veterinary Clinic - Parsian Accounting Bridge',
      defaultCurrency: 'IRR_OR_TOMAN',
      revenueAccountCode: '401001',
      revenueAccountTitle: 'درآمد خدمات کلینیکی، جراحی و پت‌شاپ مهرگان',
      receivableAccountCode: '101001',
      receivableAccountTitle: 'صندوق و کارت‌خوان کلینیک مهرگان',
    });
  }

  public override exportExternalAccountingPackage(
    inv: BaseInvoiceRecord,
    deploymentMode: string = 'lan_windows'
  ): ParsianExportPackage {
    const now = new Date();
    const stamp = now.getTime();
    const exportId = `parsian-${stamp}-${inv.id}`;
    const dateStr = inv.date || now.toLocaleDateString('fa-IR');
    const safeInvNum = String(inv.invoiceNumber || inv.id).replace(/[^a-zA-Z0-9_-]/g, '_');
    const totals = this.computeInvoiceTotals(inv);

    const normalizedItems =
      Array.isArray(inv.items) && inv.items.length > 0
        ? inv.items.map((item, idx) => ({
            row: idx + 1,
            itemCode: item.id || `ITEM-${idx + 1}`,
            title: item.title || item.name || 'خدمت/کالا',
            quantity: Number(item.quantity || 1),
            unitPrice: Number(item.unitPrice || item.price || 0),
            totalPrice: Number((item.quantity || 1) * (item.unitPrice || item.price || 0)),
            category: item.category || 'clinic_service',
          }))
        : [
            {
              row: 1,
              itemCode: 'SERV-01',
              title: 'خدمات کلینیکی و دارویی مهرگان',
              quantity: 1,
              unitPrice: totals.finalTotal,
              totalPrice: totals.finalTotal,
              category: 'clinic_service',
            },
          ];

    const exportPayload = {
      exportId,
      system: this.options.systemLabel,
      softwareTarget: 'نرم‌افزار حسابداری پارسیان',
      version: '1.0',
      exportMode: deploymentMode,
      exportedAt: now.toISOString(),
      status: 'ready_for_import',
      invoice: {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber || inv.id,
        issueDate: dateStr,
        issueTime: inv.time || now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        paymentStatus: inv.paymentStatus || 'paid',
        paymentMethod: inv.paymentMethod || 'pos',
        paidAt: inv.paidAt || now.toISOString(),
        cashierName: inv.cashierName || 'صندوق کلینیک',
        customer: {
          id: inv.ownerId || '',
          name: inv.ownerName || 'مشتری کلینیک مهرگان',
          phone: inv.ownerPhone || '',
        },
        patient: {
          id: inv.petId || '',
          name: inv.petName || '',
          species: inv.petSpecies || '',
        },
        financials: {
          subtotal: totals.subtotal,
          discount: totals.discount,
          tax: totals.tax,
          finalTotal: totals.finalTotal,
          currency: this.options.defaultCurrency,
        },
        items: normalizedItems,
        notes: inv.notes || '',
      },
    };

    const textLines = [
      '# خروجی پیش‌فاکتور سامانه کلینیک مهرگان جهت ورود به نرم‌افزار حسابداری پارسیان',
      `# تاریخ صدور: ${dateStr} | شماره فاکتور: ${inv.invoiceNumber || inv.id} | مشتری: ${inv.ownerName || 'نامشخص'} | تلفن: ${inv.ownerPhone || ''}`,
      'ردیف\tشماره_فاکتور\tتاریخ\tنام_مشتری\tشماره_همراه\tنام_بیمار\tکد_کالا\tشرح_کالا_یا_خدمت\tتعداد\tقیمت_واحد\tمبلغ_کل_ردیف\tتخفیف\tمبلغ_نهایی\tروش_پرداخت',
    ];

    if (Array.isArray(inv.items) && inv.items.length > 0) {
      inv.items.forEach((it, idx) => {
        const q = Number(it.quantity || 1);
        const u = Number(it.unitPrice || it.price || 0);
        const t = q * u;
        textLines.push(
          `${idx + 1}\t${inv.invoiceNumber || inv.id}\t${dateStr}\t${inv.ownerName || ''}\t${inv.ownerPhone || ''}\t${inv.petName || ''}\t${it.id || ''}\t${it.title || it.name || ''}\t${q}\t${u}\t${t}\t${inv.discount || 0}\t${inv.finalTotal || t}\t${inv.paymentMethod || 'pos'}`
        );
      });
    } else {
      textLines.push(
        `1\t${inv.invoiceNumber || inv.id}\t${dateStr}\t${inv.ownerName || ''}\t${inv.ownerPhone || ''}\t${inv.petName || ''}\tSERV-01\tخدمات کلینیک مهرگان\t1\t${inv.finalTotal || 0}\t${inv.finalTotal || 0}\t${inv.discount || 0}\t${inv.finalTotal || 0}\t${inv.paymentMethod || 'pos'}`
      );
    }

    return {
      exportPayload,
      tsvContentWithBom: '\uFEFF' + textLines.join('\r\n'),
      jsonFilename: `parsian_inv_${safeInvNum}_${stamp}.json`,
      txtFilename: `parsian_inv_${safeInvNum}_${stamp}.txt`,
      safeInvoiceNumber: safeInvNum,
    };
  }
}
