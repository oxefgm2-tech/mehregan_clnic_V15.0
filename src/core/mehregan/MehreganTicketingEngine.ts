import { BaseTicketingEngine } from '../mother/BaseTicketingEngine.ts';
import type { BaseAuthUserRecord, BaseTicketRecord } from '../mother/BaseModuleTypes.ts';

/**
 * Child Class: MehreganTicketingEngine extends BaseTicketingEngine
 * Configures veterinary clinic departments (clinical, surgery, reception, grooming, petshop, accounting)
 * and Persian mission notifications.
 */
export class MehreganTicketingEngine extends BaseTicketingEngine {
  constructor() {
    super('clinical', ['open', 'in_progress', 'completed']);
  }

  public getClinicDepartments(): Array<{ id: string; labelFa: string }> {
    return [
      { id: 'clinical', labelFa: 'بخش درمانی و معاینه' },
      { id: 'surgery', labelFa: 'جراحی و بستری ICU' },
      { id: 'reception', labelFa: 'پذیرش و نوبت‌دهی' },
      { id: 'grooming', labelFa: 'گرومینگ و پیرایش' },
      { id: 'petshop', labelFa: 'پت‌شاپ و انبار دارو' },
      { id: 'accounting', labelFa: 'صندوق و حسابداری' },
      { id: 'it', labelFa: 'فناوری اطلاعات و تجهیزات' },
    ];
  }

  protected override formatNotificationTitle(_ticket: BaseTicketRecord): string {
    return 'واگذاری ماموریت جدید';
  }

  protected override formatNotificationBody(
    ticket: BaseTicketRecord,
    creator: Pick<BaseAuthUserRecord, 'name'>
  ): string {
    return `تیکت "${ticket.title}" توسط ${creator.name} به شما ارجاع گردید.`;
  }
}
