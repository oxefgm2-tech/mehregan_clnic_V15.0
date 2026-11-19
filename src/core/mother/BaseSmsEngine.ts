import type {
  BaseSmsConfig,
  BaseSmsDispatchResult,
  ISmsTransportAdapter,
} from './BaseModuleTypes.ts';

/**
 * Mother Class: BaseSmsEngine
 * Domain-agnostic Iranian E.164 phone normalization, pattern/direct SMS orchestration,
 * credit polling, and outbox log retrieval backed by an injectable ISmsTransportAdapter.
 */
export abstract class BaseSmsEngine {
  protected transport: ISmsTransportAdapter;

  constructor(transport: ISmsTransportAdapter) {
    this.transport = transport;
  }

  public abstract getConfig(): BaseSmsConfig;

  public normalizeIranianMobile(raw: string): string {
    const cleaned = String(raw || '')
      .trim()
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/\s+/g, '');
    return cleaned.replace(/^0/, '+98');
  }

  public isValidIranianMobile(raw: string): boolean {
    const normalized = this.normalizeIranianMobile(raw).replace(/^\+98/, '0');
    return /^09\d{9}$/.test(normalized);
  }

  public async getCredit(): Promise<{
    success: boolean;
    credit?: number;
    currency?: string;
    error?: string;
  }> {
    return this.transport.getBalance(this.getConfig());
  }

  public async sendPattern(params: {
    patternCode: string;
    recipient: string;
    values: Record<string, string | number>;
    from?: string;
  }): Promise<BaseSmsDispatchResult> {
    const cfg = this.getConfig();
    return this.transport.sendPattern(cfg, {
      ...params,
      recipient: this.normalizeIranianMobile(params.recipient),
      from: params.from || cfg.senderNumber,
    });
  }

  public async sendDirect(params: {
    recipients: string[];
    message: string;
    from?: string;
  }): Promise<BaseSmsDispatchResult> {
    const cfg = this.getConfig();
    return this.transport.sendDirect(cfg, {
      ...params,
      recipients: params.recipients.map((r) => this.normalizeIranianMobile(r)),
      from: params.from || cfg.senderNumber,
    });
  }

  public async getOutboxReports(page: number = 1, perPage: number = 20) {
    return this.transport.fetchOutbox(this.getConfig(), page, perPage);
  }
}
