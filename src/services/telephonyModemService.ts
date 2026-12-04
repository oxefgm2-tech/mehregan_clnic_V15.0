import { DialUpModemDevice, TelephonyCallRecord, TelephonyIvrConfig } from '../types';
import { CLINIC_LOCATION } from '../constants/clinicLocation';

export const INITIAL_MODEMS: DialUpModemDevice[] = [];

export const INITIAL_IVR_CONFIG: TelephonyIvrConfig = {
  id: 'ivr-cfg-1',
  enabled: false,
  selectedModemPort: '',
  ringsBeforeAnswer: 2,
  greetingMessageText:
    'با سلام، شما با منشی تلفنی گویای کلینیک اختصاصی حیوانات خانگی مهرگان اصفهان تماس گرفته‌اید. جهت دریافت پیامک آدرس و لوکیشن عدد ۱، جهت ثبت و رزرو پیام صوتی نوبت جراحی و ویزیت عدد ۲، سفارش تلفنی پت‌شاپ MDI عدد ۳، و ارتباط با اورژانس ۲۴ ساعته عدد ۴ را شماره‌گیری فرمایید.',
  addressMessageText: `کلینیک مهرگان واقع در اصفهان، خیابان توحید میانی، حدفاصل مهرداد و شریعتی، کوچه مشکلانی ۲۲ می‌باشد. پیامک لینک مسیریابی نشان و بلد هم‌اکنون به شماره شما ارسال گردید.`,
  maxRecordingDurationSec: 60,
  autoSendSmsForAddress: true,
  autoSendSmsWithBaleLink: false,
  emergencyForwardPhone: '093021820044',
  recordingBeepFrequencyHz: 1000,
  operatingMode: 'always',
  storageTarget: 'both',
  localRecordingPath: 'C:\\MehreganTelephony\\Recordings',
  vpsUploadEndpoint: '/api/telephony/upload-recording',
};

export const INITIAL_TELEPHONY_CALLS: TelephonyCallRecord[] = [];

export const MODEM_AT_COMMANDS = [
  { cmd: 'ATZ', desc: 'ریست کامل سخت‌افزار مودم به تنظیمات اولیه کارخانه' },
  { cmd: 'ATE0', desc: 'خاموش کردن اکو جهت جلوگیری از نویز در خط فرمان' },
  { cmd: 'AT+VCID=1', desc: 'فعال‌سازی سرویس کالر آیدی (Caller ID) مخابرات ایران' },
  { cmd: 'AT+FCLASS=8', desc: 'تغییر وضعیت سخت‌افزار مودم به مود صوتی (Voice Mode)' },
  { cmd: 'AT+VLS=1', desc: 'برداشتن گوشی خط تلفن (Off Hook) و اتصال اسپیکر/میکروفون' },
  { cmd: 'AT+VTX', desc: 'شروع ارسال و پخش فایل صوتی پیغام منشی (Play Greeting)' },
  { cmd: 'AT+VRX', desc: 'شروع ضبط صدای ورودی تماس‌گیرنده با نرخ نمونه‌برداری صوتی (Record Audio)' },
  { cmd: 'ATH', desc: 'قطع تماس و گذاشتن گوشی (Hang Up / On Hook)' },
  { cmd: 'ATS0=2', desc: 'پاسخگویی خودکار پس از شنیدن ۲ زنگ (Auto Answer)' },
];
