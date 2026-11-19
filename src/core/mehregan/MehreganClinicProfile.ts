import type { TenantBrandConfig, WorkingHoursMatrixConfig } from '../mother/BaseModuleTypes.ts';

export const MEHREGAN_DEFAULT_WORKING_HOURS: WorkingHoursMatrixConfig = {
  enabled: true,
  timezone: 'Asia/Tehran',
  sections: {
    medical: {
      enabled: true,
      days: {
        saturday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        sunday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        monday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        tuesday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        wednesday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        thursday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        friday: { enabled: true, windows: [{ open: '10:00', close: '14:00' }, { open: '17:00', close: '02:00' }] },
      },
    },
    petshop: {
      enabled: true,
      days: {
        saturday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        sunday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        monday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        tuesday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        wednesday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        thursday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        friday: { enabled: true, windows: [{ open: '17:00', close: '21:30' }] },
      },
    },
  },
};

export const MEHREGAN_BRAND_CONFIG: TenantBrandConfig = {
  tenantId: 'mehregan-vet-clinic',
  brandNameFa: 'کلینیک اختصاصی حیوانات خانگی مهرگان',
  brandNameEn: 'Mehregan Pet Clinic',
  domainUrl: 'https://mehreganpetclinic.ir',
  addressFa: 'اصفهان، خیابان توحید میانی، حدفاصل مهرداد و شریعتی، کوچه مشکلانی ۲۲',
  phone: '03136292278',
  emergencyPhone: '093021820044',
  descriptionFa: 'مرکز تخصصی جراحی و خدمات تشخیصی حیوانات خانگی در اصفهان تحت نظارت دکتر امین بیاتی.',
  mapLinks: {
    googleMaps: 'https://maps.app.goo.gl/NjzpmkgHTuJJ9E2c9',
    neshan: 'https://nshn.ir/32_bZnCYQxaMFQ',
    balad: 'https://balad.ir/location?latitude=32.6331396&longitude=51.6532624',
  },
  coordinates: {
    lat: 32.6331396,
    lng: 51.6532624,
  },
  workingHours: MEHREGAN_DEFAULT_WORKING_HOURS,
};
