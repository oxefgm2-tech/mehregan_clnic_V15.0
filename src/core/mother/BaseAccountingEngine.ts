import type {
  BaseAccountingVoucher,
  BaseAccountingVoucherLine,
  BaseInvoiceRecord,
  BasePaymentMethod,
} from './BaseModuleTypes.ts';

export interface BaseAccountingOptions {
  systemLabel: string;
  defaultCurrency: string;
  revenueAccountCode: string;
  revenueAccountTitle: string;
  receivableAccountCode: string;
  receivableAccountTitle: string;
  discountAccountCode: string;
  discountAccountTitle: string;
  taxAccountCode: string;
  taxAccountTitle: string;
}

/**
 * Mother Class: BaseAccountingEngine
 * Domain-agnostic double-entry invoicing, settlement, tax/discount math,
 * balanced accounting voucher generation, and pluggable external ERP/Accounting export hook.
 */
export abstract class BaseAccountingEngine<TExternalExport = unknown> {
  protected options: BaseAccountingOptions;

  constructor(options?: Partial<BaseAccountingOptions>) {
    this.options = {
      systemLabel: options?.systemLabel || 'Core Double-Entry Accounting Engine',
      defaultCurrency: options?.defaultCurrency || 'IRR_OR_TOMAN',
      revenueAccountCode: options?.revenueAccountCode || '401001',
      revenueAccountTitle: options?.revenueAccountTitle || 'درآمد ارائه خدمات و فروش',
      receivableAccountCode: options?.receivableAccountCode || '101001',
      receivableAccountTitle: options?.receivableAccountTitle || 'صندوق / بانک / حساب دریافتنی',
      discountAccountCode: options?.discountAccountCode || '409001',
      discountAccountTitle: options?.discountAccountTitle || 'تخفیفات اعطایی',
      taxAccountCode: options?.taxAccountCode || '202001',
      taxAccountTitle: options?.taxAccountTitle || 'مالیات و عوارض ارزش افزوده پرداختنی',
    };
  }

  public computeInvoiceTotals(inv: BaseInvoiceRecord): {
    subtotal: number;
    discount: number;
    tax: number;
    finalTotal: number;
  } {
    const itemsSubtotal =
      Array.isArray(inv.items) && inv.items.length > 0
        ? inv.items.reduce((acc, item) => {
            const qty = Number(item.quantity ?? 1);
            const price = Number(item.unitPrice ?? item.price ?? 0);
            return acc + qty * price;
          }, 0)
        : 0;
    const subtotal = Number(inv.subtotal ?? inv.totalAmount ?? itemsSubtotal);
    const discount = Math.max(0, Number(inv.discount ?? 0));
    const tax = Math.max(0, Number(inv.tax ?? 0));
    const computedFinal = Math.max(0, subtotal - discount + tax);
    const finalTotal = Number(inv.finalTotal ?? inv.paidAmount ?? (computedFinal || inv.totalAmount || 0));
    return { subtotal, discount, tax, finalTotal };
  }

  public settleInvoice(
    inv: BaseInvoiceRecord,
    params: {
      paymentMethod?: BasePaymentMethod;
      notes?: string;
      cashierName?: string;
      amount?: number;
    }
  ): BaseInvoiceRecord {
    inv.paymentStatus = 'paid';
    inv.status = 'paid';
    inv.paidAt = new Date().toISOString();
    if (params.amount !== undefined) {
      inv.paidAmount = params.amount;
    } else if (inv.totalAmount !== undefined) {
      inv.paidAmount = inv.totalAmount;
    }
    if (params.paymentMethod) inv.paymentMethod = params.paymentMethod;
    if (params.notes) inv.notes = params.notes;
    if (params.cashierName) inv.cashierName = params.cashierName;
    return inv;
  }

  /**
   * Generates a strictly balanced Double-Entry Accounting Voucher (Debit === Credit)
   */
  public generateDoubleEntryVoucher(inv: BaseInvoiceRecord): BaseAccountingVoucher {
    const { subtotal, discount, tax, finalTotal } = this.computeInvoiceTotals(inv);
    const lines: BaseAccountingVoucherLine[] = [];
    let row = 1;

    // Debit: Cash / Bank / POS settlement
    lines.push({
      row: row++,
      accountCode: this.options.receivableAccountCode,
      accountTitle: this.options.receivableAccountTitle,
      description: `دریافت بابت فاکتور ${inv.invoiceNumber || inv.id} (${inv.paymentMethod || 'pos'})`,
      debit: finalTotal,
      credit: 0,
    });

    // Debit: Discount given (if any)
    if (discount > 0) {
      lines.push({
        row: row++,
        accountCode: this.options.discountAccountCode,
        accountTitle: this.options.discountAccountTitle,
        description: `تخفیف فاکتور ${inv.invoiceNumber || inv.id}`,
        debit: discount,
        credit: 0,
      });
    }

    // Credit: Revenue
    const netRevenueCredit = Math.max(0, finalTotal + discount - tax);
    if (netRevenueCredit > 0 || subtotal === 0) {
      lines.push({
        row: row++,
        accountCode: this.options.revenueAccountCode,
        accountTitle: this.options.revenueAccountTitle,
        description: `درآمد فاکتور ${inv.invoiceNumber || inv.id}`,
        debit: 0,
        credit: netRevenueCredit,
      });
    }

    // Credit: VAT / Tax (if any)
    if (tax > 0) {
      lines.push({
        row: row++,
        accountCode: this.options.taxAccountCode,
        accountTitle: this.options.taxAccountTitle,
        description: `مالیات فاکتور ${inv.invoiceNumber || inv.id}`,
        debit: 0,
        credit: tax,
      });
    }

    const totalDebit = lines.reduce((sum, l) => sum + l.debit, 0);
    const totalCredit = lines.reduce((sum, l) => sum + l.credit, 0);

    return {
      voucherId: `vch-${inv.invoiceNumber || inv.id}-${Date.now()}`,
      invoiceId: inv.id,
      issueDate: inv.date || new Date().toLocaleDateString('fa-IR'),
      lines,
      totalDebit,
      totalCredit,
      isBalanced: Math.abs(totalDebit - totalCredit) < 0.01,
    };
  }

  /**
   * Abstract Child Hook: External accounting software bridge (Parsian, Sepidar, Holoo, etc.)
   */
  public abstract exportExternalAccountingPackage(
    inv: BaseInvoiceRecord,
    deploymentMode?: string
  ): TExternalExport;
}
