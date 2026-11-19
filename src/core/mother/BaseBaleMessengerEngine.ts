import type {
  BaseIncomingMessengerWebhook,
  BaseMessengerMenuButton,
  BaseMessengerServiceCategory,
  DayScheduleConfig,
  TenantBrandConfig,
  WorkingHoursMatrixConfig,
} from './BaseModuleTypes.ts';

/**
 * Mother Class: BaseBaleMessengerEngine
 * Domain-agnostic Bale/Messenger bot payload generator (clinic/business info,
 * working hours matrix, inline menu buttons, service catalog, and webhook parser).
 * Child projects customize brand copy, departments, and menu actions.
 */
export abstract class BaseBaleMessengerEngine {
  protected brand: TenantBrandConfig;

  constructor(brand: TenantBrandConfig) {
    this.brand = brand;
  }

  public getBrandConfig(): TenantBrandConfig {
    return this.brand;
  }

  public abstract getServicesSummary(): string[];
  public abstract getMenuButtons(): BaseMessengerMenuButton[];
  public abstract getServiceCatalog(): BaseMessengerServiceCategory[];

  public generateInfoPayload(overrides?: {
    clinicName?: string;
    address?: string;
    phone?: string;
    emergencyPhone?: string;
    description?: string;
  }) {
    return {
      name: overrides?.clinicName || this.brand.brandNameFa,
      address: overrides?.address || this.brand.addressFa,
      phone: overrides?.phone || this.brand.phone,
      emergency_phone: overrides?.emergencyPhone || this.brand.emergencyPhone,
      description: overrides?.description || this.brand.descriptionFa,
      services_summary: this.getServicesSummary(),
      map_link: this.brand.mapLinks.googleMaps || '',
      neshan_link: this.brand.mapLinks.neshan || '',
      balad_link: this.brand.mapLinks.balad || '',
      coordinates: this.brand.coordinates
        ? {
            latitude: this.brand.coordinates.lat,
            longitude: this.brand.coordinates.lng,
          }
        : undefined,
    };
  }

  public generateWorkingHoursPayload(workingConfig?: WorkingHoursMatrixConfig) {
    const cfg = workingConfig || this.brand.workingHours;
    const sectionNames = Object.keys(cfg.sections);
    const primaryKey = sectionNames[0] || 'medical';
    const primary = cfg.sections[primaryKey];
    const secondaryKey = sectionNames[1];
    const secondary = secondaryKey ? cfg.sections[secondaryKey] : undefined;

    const schedule: Record<string, Record<string, DayScheduleConfig>> = {};
    const dayKeys = [
      'saturday',
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
    ] as const;

    for (const day of dayKeys) {
      const entry: Record<string, DayScheduleConfig> = {};
      if (primary) {
        const d = primary.days[day];
        entry[primaryKey] = {
          enabled: primary.enabled && d.enabled,
          windows: d.windows,
        };
      }
      if (secondary && secondaryKey) {
        const d2 = secondary.days[day];
        entry[secondaryKey] = {
          enabled: secondary.enabled && d2.enabled,
          windows: d2.windows,
        };
      }
      schedule[day] = entry;
    }

    return {
      enabled: cfg.enabled,
      timezone: cfg.timezone,
      schedule,
      sections: cfg.sections,
      open_message: cfg.enabled
        ? this.getOpenMessageFa()
        : this.getClosedMessageFa(),
      closed_message: this.getClosedMessageFa(),
      emergency_note: this.getEmergencyNoteFa(),
    };
  }

  public generateMenuPayload(displayName?: string) {
    const title = displayName || this.brand.brandNameFa;
    return {
      welcome_message: this.getWelcomeTemplateFa(title),
      main_menu: {
        buttons: this.getMenuButtons(),
      },
      back_button: {
        text: '🔙 بازگشت به منوی اصلی',
        callback_data: 'back_to_menu',
      },
    };
  }

  public summarizeWorkingHours(config?: WorkingHoursMatrixConfig): string {
    const cfg = config || this.brand.workingHours;
    if (!cfg.enabled) return 'تعطیل';
    const med = cfg.sections['medical'];
    if (!med) return 'فعال';
    if (med.enabled) {
      return [
        'درمانی: شنبه تا چهارشنبه ۰۹:۰۰ الی ۰۲:۰۰ بامداد',
        'پنج‌شنبه ۰۹:۰۰ الی ۲۱:۳۰',
        'جمعه ۱۰:۰۰ الی ۱۴:۰۰ و ۱۷:۰۰ الی ۰۲:۰۰',
      ].join(' | ');
    }
    return 'درمانی: غیرفعال';
  }

  public parseAppointmentWebhook(payload: BaseIncomingMessengerWebhook) {
    const aptId = `bale-${Date.now()}`;
    const queueCode = `BALE-${Math.floor(100 + Math.random() * 900)}`;
    const now = new Date();

    const appointment = {
      id: aptId,
      petId: 'pet-bale-temp',
      petName: payload.subjectName || 'پت نامشخص (ثبت از بازوی بله)',
      ownerId: 'owner-bale-temp',
      ownerName: payload.contactName || payload.displayName || 'کاربر پیام‌رسان بله',
      ownerPhone: payload.contactPhone || 'ثبت در پیام بله',
      appointmentDate: now.toLocaleDateString('fa-IR'),
      appointmentTime: 'در انتظار تایید اپراتور',
      serviceType: 'general_exam',
      notes: `[ثبت خودکار از ربات بله]\nآیدی بله: ${payload.messengerUserId || ''} (@${payload.username || ''})\nمتن پیام: ${payload.messageText}`,
      status: 'scheduled' as const,
      operatorApprovalStatus: 'pending_operator' as const,
      queueCode,
      queueTime: now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      createdAt: now.toISOString(),
    };

    const notification = {
      id: `notif-${Date.now()}`,
      title: `درخواست نوبت جدید از پیام‌رسان بله (${queueCode})`,
      message: `کاربر ${appointment.ownerName} از بازوی بله درخواست نوبت ثبت کرد:\n${payload.messageText.slice(0, 90)}...`,
      type: 'appointment',
      targetRole: 'receptionist',
      createdAt: now.toISOString(),
      isRead: false,
      requiresAction: true,
      actionStatus: 'pending' as const,
      relatedEntityId: aptId,
    };

    return { appointment, notification, queueCode };
  }

  protected getOpenMessageFa(): string {
    return `🟢 ${this.brand.brandNameFa} فعال و آماده خدمت‌رسانی است.`;
  }

  protected getClosedMessageFa(): string {
    return `🔴 ${this.brand.brandNameFa} در حال حاضر تعطیل است. در شرایط اضطراری با شماره ${this.brand.emergencyPhone} تماس بگیرید.`;
  }

  protected getEmergencyNoteFa(): string {
    return 'پشتیبانی کشیک و اورژانس با هماهنگی تلفنی فعال است.';
  }

  protected getWelcomeTemplateFa(_brandName: string): string {
    return `سلام به بازوی هوشمند {clinic_name} خوش آمدید 🐾\nجهت دریافت خدمات یا راهنمایی، یکی از گزینه‌های زیر را انتخاب کنید:`;
  }
}
