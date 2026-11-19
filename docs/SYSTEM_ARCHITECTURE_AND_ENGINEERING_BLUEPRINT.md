# طرح فنی دقیق و مهندسی معماری جامع سامانه (الگوی مادر و فرزند + کلاینت ویندوزی دلفی VCL)

**نسخه سند:** ۲.۰ (معماری بازطراحی‌شده مادر/فرزند و پلتفرم مشترک بین‌پروژه‌ای)  
**دامنه عملیاتی:** `https://mehreganpetclinic.ir`  
**پشته فناوری:** TypeScript (Node.js 22 / Express 5 + React 19 / Vite 6 + WebSocket) • Delphi VCL (Win32/Win64) • PostgreSQL + Atomic JSON • Balethon Python Bot • IPPanel SMS

---

## ۱. فلسفه مهندسی: بازتعریف «مادر و فرزند» (Mother/Child Inheritance Architecture)

برای جلوگیری از تکرار کد و امکان استفاده مجدد از تمام قابلیت‌های بنیادین سامانه (احراز هویت، تیکت‌گذاری، حسابداری، پیام‌رسان بله، پیامک، و تطبیق بیومتریک/OCR) در پروژه‌های دیگر (مانند کلینیک‌های دیگر، داروخانه‌ها، آزمایشگاه‌ها یا سامانه‌های نوبت‌دهی سازمانی)، معماری سامانه به دو لایه کاملاً مجزا تفکیک شده است:

1. **لایه مادر (Mother / Domain-Agnostic Cross-Project Core):**
   - شامل کلاس‌های پایه (`abstract class`)، رابط‌ها (`interface`) و توابع خالص بدون وابستگی به نام کلینیک، نژاد، زبان، یا مسیرهای ذخیره‌سازی خاص.
   - قابل انتقال مستقیم به عنوان یک کتابخانه مستقل در پروژه‌های دیگر (در نسخه TypeScript در `src/core/mother/` و در نسخه Delphi Object Pascal در `delphi_vcl_client/Core/`).
2. **لایه فرزند (Child Domain Specialization — کلینیک دامپزشکی مهرگان):**
   - با ارث‌بری (`extends` در TypeScript و ارث‌بری کلاسی در دلفی) و تزریق `TenantBrandConfig`، منطق اختصاصی کلینیک مهرگان (نقش‌های دامپزشکی، حسابداری پارسیان ۱۴۰۵، منوهای ربات بله، الگوی بینی سگ و چهره گربه، و نگاشت نشان `https://nshn.ir/32_bZnCYQxaMFQ`) را پیاده‌سازی می‌کند.

```text
                ┌────────────────────────────────────────────────────┐
                │          لایه مادر (Cross-Project Core)             │
                │   src/core/mother/   |   delphi_vcl_client/Core/   │
                ├────────────────────────────────────────────────────┤
                │ • BaseAuthAndRbacEngine    • TBaseAuthService      │
                │ • BaseTicketingEngine      • TBaseTicketingService │
                │ • BaseAccountingEngine     • TBaseAccountingService│
                │ • BaseBaleMessengerEngine  • TBaseBaleService      │
                │ • BaseSmsEngine            • TBaseBackendClient    │
                │ • BaseBiometricAndOcrEngine                        │
                └─────────────────────────┬──────────────────────────┘
                                          │ extends / inherits
         ┌────────────────────────────────┴────────────────────────────────┐
         ▼                                                                 ▼
┌───────────────────────────────────────────┐    ┌───────────────────────────────────────────┐
│   فرزند ۱: کلینیک اختصاصی مهرگان          │    │   فرزند ۲ (مثال پروژه آتی غیرمرتبط)        │
│ src/core/mehregan/ | delphi_vcl_client/   │    │ e.g. آزمایشگاه / کلینیک دندانپزشکی        │
├───────────────────────────────────────────┤    ├───────────────────────────────────────────┤
│ • MehreganAuthEngine (staff/guardian/pet) │    │ • DentalAuthEngine                        │
│ • MehreganAccountingEngine (Parsian 1405) │    │ • DentalAccountingEngine (Sepidar/Holoo)  │
│ • MehreganBaleMessengerEngine             │    │ • DentalBaleMessengerEngine               │
│ • MehreganBiometricEngine (Rhinarium/Cat) │    │ • DentalBiometricEngine                   │
└───────────────────────────────────────────┘    └───────────────────────────────────────────┘
```

---

## ۲. ساختار کتابخانه مشترک بین‌پروژه‌ای (`src/core/`)

### ۲.۱. قواعد سازگاری چندمحیطی (Node 22 + Browser + External Projects)
تمامی فایل‌های زیر `src/core/` با قواعد سخت‌گیرانه زیر نوشته شده‌اند تا هم در مرورگر (Vite/React)، هم در `tsx` و هم مستقیماً در **Node.js 22 native strip-types (`node server.ts`)** بدون نیاز به مرحله کامپایل اضافه اجرا شوند:
- عدم استفاده از `enum` و پارامترهای سازنده (`constructor(protected x)`) در TS؛ استفاده از union types و فیلدهای صریح کلاس.
- تزریق وابستگی رمزنگاری از طریق واسط `ICryptoProvider` (در Node با `NodeCryptoProvider` و در پروژه‌های کلاینت/ابری با پیاده‌سازی دلخواه).
- تزریق آداپتور پیامک از طریق `ISmsTransportAdapter` (مستقل از درگاه IPPanel، کاوه‌نگار و غیره).

### ۲.۲. نگاشت کلاس‌های مادر به فرزند در بک‌اند و فرانت‌اند وب

| ماژول بنیادین | کلاس مادر (`src/core/mother/`) | کلاس فرزند مهرگان (`src/core/mehregan/`) | مسئولیت کلیدی قابل استفاده مجدد |
|---|---|---|---|
| **احراز هویت و RBAC** | `BaseAuthAndRbacEngine` | `MehreganAuthEngine` | هش `scrypt/pbkdf2`، توکن امضاشده HMAC، ماتریس مجوز نقش‌ها، و تولید چالش Active Liveness (۳ مسیر پرسنل/سرپرست/پت) |
| **تیکت‌گذاری جامع** | `BaseTicketingEngine` | `MehreganTicketingEngine` | ایجاد تیکت، فیلتر نقش‌محور، انتقال وضعیت، ثبت تاریخچه و تولید اعلان ارجاع |
| **حسابداری و سند** | `BaseAccountingEngine<T>` | `MehreganAccountingEngine` | محاسبه تخفیف/مالیات، تسویه، تولید سند حسابداری دوبل متوازن (`Debit === Credit`) و خروجی پارسیان ۱۴۰۵ |
| **پیام‌رسان بله** | `BaseBaleMessengerEngine` | `MehreganBaleMessengerEngine` | ساخت `clinic_info`، ماتریس ساعات کاری، منوی شیشه‌ای، کاتالوگ خدمات و پارسر وب‌هوک نوبت |
| **درگاه پیامک** | `BaseSmsEngine` | `MehreganSmsEngine` | نرمال‌سازی شماره `+98`، ارسال پترن و گروهی، بررسی اعتبار از طریق `ISmsTransportAdapter` (آداپتور IPPanel) |
| **بیومتریک و OCR** | `BaseBiometricAndOcrEngine` | `MehreganBiometricEngine` | شباهت کسینوسی بردار L2، اعتبارسنجی Modulo-11 کد ملی + ماسک PII، میکروچیپ ISO-15، و ماتریس تطبیق ۴ حالته |

---

## ۳. راهنمای استفاده مجدد در پروژه دیگر (ایجاد فرزند جدید در ۵ دقیقه)

برای استفاده از این کتابخانه در یک پروژه کاملاً متفاوت (مثلاً «پروژه فرزند آزمایشگاه پاتولوژی»):
1. پوشه `src/core/mother/` را در پروژه جدید کپی (یا به‌صورت workspace package منتشر) کنید.
2. یک فایل پروفایل `TenantBrandConfig` با برند، آدرس، لینک نشان/گوگل و ساعات کاری پروژه جدید بسازید.
3. برای هر ماژول یک زیرکلاس بسازید؛ به عنوان مثال:
   ```ts
   import { BaseAccountingEngine, type BaseInvoiceRecord } from './core/mother/index.ts';

   export class LabSepidarAccountingEngine extends BaseAccountingEngine<string> {
     public override exportExternalAccountingPackage(inv: BaseInvoiceRecord): string {
       const voucher = this.generateDoubleEntryVoucher(inv);
       return JSON.stringify({ target: 'Sepidar', voucher });
     }
   }
   ```
4. تمام منطق توازن سند دوبل، تخفیف، مالیات، نرمال‌سازی ارقام فارسی، کد ملی Modulo-11 و تیکت‌گذاری بدون تغییر مجدداً کار خواهند کرد.

---

## ۴. معماری امنیت، احراز هویت سه‌مسیره و تطبیق دولایه (Biometric + OCR)

جزئیات تخصصی این بخش در دو سند مرجع زیر تکمیل و نگهداری می‌شود:
- [معماری احراز هویت دولایه (بیومتریک بینی/چهره + WebAuthn + OCR)](./BIOMETRIC_OCR_DUAL_AUTH_ARCHITECTURE.md)
- [معماری احراز هویت با تشخیص زنده‌بودن فعال (Active Liveness 3-Route)](./BIOMETRIC_ACTIVE_LIVENESS_AND_MULTI_ROUTE_AUTH.md)

خلاصه جریان امنیتی در `server.ts`:
- **مسیر اول احراز هویت (سنجش زنده‌بودن فعال):** `/api/auth/liveness/create-session` و `/api/auth/liveness/verify-session` با چالش‌های تصادفی سمت سرور برای پرسنل و سرپرست، و رفلکس قرنیه/تنفس برای پت؛ **رمز عبور با هش `scrypt` به‌عنوان مسیر Fallback** در صورت نبود دوربین یا خطای نور.
- **لایه تطبیق دولایه (`Patch N5`):** ترکیب شباهت کسینوسی بردار بیومتریک پت یا کلید سخت‌افزاری WebAuthn P-256 سرپرست با داده‌های OCR استخراج‌شده از کارت نوبت، شناسنامه/میکروچیپ ۱۵ رقمی ISO، یا کارت ملی سرپرست در اندپوینت `/api/auth/dual-verify/reconcile`.
- **حفاظت حریم خصوصی (PII):** کد ملی هرگز به‌صورت خام ذخیره نمی‌شود؛ فقط مقدار ماسک‌شده (`***-******-X`) و هش نمک‌دار در `data/biometric_registry.json` نگهداری می‌شود و `data/clinic_store.json` عاری از بردارهای بیومتریک است.

---

## ۵. معماری کلاینت ویندوزی دلفی (Delphi VCL Frontend) و اتصال به بک‌اند دلفی

پوشه `/delphi_vcl_client/` یک اپلیکیشن کامل دسکتاپ ویندوز با **کتابخانه‌های استاندارد Embarcadero VCL** (`Vcl.Forms`, `Vcl.ComCtrls`, `Vcl.Grids`, `Vcl.StdCtrls`, `System.Net.HttpClient`, `System.JSON`, `System.IniFiles`) است که دقیقاً همتای معماری مادر و فرزند طراحی شده است:

### ۵.۱. سلسله‌مراتب کلاس‌های دلفی (`delphi_vcl_client/`)
- **مادر (`Core/`):**
  - `TBaseBackendClient` (`UCoreHttpClient.pas`): مدیریت درخواست‌های HTTP REST، هدر Bearer، و حالت `btmDelphiDataSnap` با پیشوند `/datasnap/rest/TServerMethods1`.
  - `TBaseAuthService` (`UCoreAuthEngine.pas`): ورود، صدور چالش Active Liveness، و خروج.
  - `TBaseTicketingService` (`UCoreTicketingEngine.pas`): دریافت، ایجاد و تکمیل تیکت‌ها.
  - `TBaseAccountingService` (`UCoreAccountingEngine.pas`): فهرست فاکتورها، تسویه و مشاهده خطوط سند دوبل (`TBaseAccountingVoucher`).
  - `TBaseBaleService` (`UCoreBaleEngine.pas`): مانیتورینگ وضعیت ربات بله، اعتبار IPPanel و ارسال پیامک سریع.
- **فرزند مهرگان (`Clinic/`):**
  - `TMehreganBackendClient` (`UMehreganBackendAdapter.pas`): تزریق تنظیمات `mehregan_client.ini` و تست سلامت سرور بک‌اند دلفی.
  - `TMehreganAuthService`, `TMehreganTicketingService`, `TMehreganAccountingService`, `TMehreganBaleService`, `TMehreganPatientService` (`UMehreganServices.pas`): نگاشت مسیرهای اختصاصی کلینیک مهرگان.
- **رابط کاربری RTL VCL (`UI/`):**
  - `ULoginForm`: انتخاب مسیر احراز هویت (Staff/Guardian/Pet)، دریافت چالش Liveness، ورود با رمز جایگزین و دکمه تست اتصال به بک‌اند دلفی.
  - `UMainForm`: ۵ تب کامل (بیماران و میکروچیپ، تیکت‌گذاری، حسابداری و سند دوبل/پارسیان، ربات بله و پیامک، تنظیمات آدرس بک‌اند دلفی و لینک نشان).

### ۵.۲. پروتکل اتصال به بک‌اند دلفی موجود شما
> **شفاف‌سازی حقیقت فنی:** در مخزن فعلی این محیط، سورس پروژه بک‌اند دلفی شما قرار ندارد (فقط بک‌اند Node.js/Express موجود است). بنابراین کلاینت VCL با آداپتور دوگانه (`delphi_rest` / `delphi_datasnap` / `node_rest`) و فایل نگاشت `mehregan_client.ini` طراحی شده است تا بتوانید بدون تغییر کد، مسیرهای دقیق سرور دلفی خود (Horse / DMVC / DataSnap / WebBroker) را تنظیم و در محیط **Windows Delphi IDE** کامپایل و متصل کنید.

---

## ۶. لایه داده، استقرار سه‌حالته و نقشه اندپوینت‌ها

1. **ذخیره‌سازی دوگانه هیبرید:** نوشتار اتمیک روی `data/clinic_store.json` (با فایل `.tmp` و `rename`) + همگام‌سازی اختیاری استخر PostgreSQL (`pg.Pool`)، به همراه جداگانه نگه‌داشتن `data/biometric_registry.json` و خروجی‌های مالی `data/parsian_exports/`.
2. **ارتباط بلادرنگ WebSocket (`/ws`):** همگام‌سازی زنده رویدادهای `task:created`, `task:updated`, `task:deleted`, اتاق گفتگو و احضار اضطراری بین کلاینت‌های وب.
3. **اندپوینت‌های کلیدی پیاده‌سازی‌شده و فعال:**
   - سلامت: `GET /api/health`
   - احراز هویت و Liveness: `POST /api/auth/login`, `POST /api/auth/liveness/create-session`, `POST /api/auth/liveness/verify-session`, `POST /api/auth/guardian/reset-password`
   - تطبیق دولایه بیومتریک + OCR: `/api/auth/dual-verify/{policy,status,pet/enroll,ocr/extract,reconcile}` و `/api/auth/dual-verify/webauthn/*`
   - تیکت‌گذاری: `GET/POST/PATCH/DELETE /api/tasks`
   - مالی، پارسیان و سند دوبل: `GET/POST /api/invoices`, `PATCH /api/invoices/:id/pay`, `GET /api/invoices/:id/voucher`, `GET /api/integrations/parsian/invoices`
   - بله و پیامک: `GET /api/bale/config/{clinic-info,working-hours,menu,services}`, `POST /api/bale/webhook/appointment`, `GET /api/sms/status`, `POST /api/sms/send-quick`
4. **راهنمای بهینه‌سازی و استقرار:** [DEPLOYMENT-TRIMODE-GUIDE.md](./DEPLOYMENT-TRIMODE-GUIDE.md) و [PERFORMANCE_AND_MEMORY_OPTIMIZATION_GUIDE.md](./PERFORMANCE_AND_MEMORY_OPTIMIZATION_GUIDE.md).
