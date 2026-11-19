import { BaseSmsEngine } from '../mother/BaseSmsEngine.ts';
import type { BaseSmsConfig, ISmsTransportAdapter } from '../mother/BaseModuleTypes.ts';

/**
 * Child Class: MehreganSmsEngine extends BaseSmsEngine
 * Specializes SMS configuration & pattern codes for Mehregan Pet Clinic (IPPanel Edge).
 */
export class MehreganSmsEngine extends BaseSmsEngine {
  private configLoader: () => BaseSmsConfig;

  constructor(transport: ISmsTransportAdapter, configLoader: () => BaseSmsConfig) {
    super(transport);
    this.configLoader = configLoader;
  }

  public override getConfig(): BaseSmsConfig {
    return this.configLoader();
  }

  public buildBaleAppointmentConfirmationText(ownerName: string, queueCode: string): string {
    return `سرپرست گرامی ${ownerName}، درخواست نوبت شما در کلینیک اختصاصی حیوانات خانگی مهرگان با کد رهگیری ${queueCode} دریافت شد و همکاران پذیرش با شما تماس خواهند گرفت.`;
  }
}
