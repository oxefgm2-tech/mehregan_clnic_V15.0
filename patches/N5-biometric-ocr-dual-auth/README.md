# بسته انتقال N5 — احراز هویت و تطبیق دولایه (بیومتریک پت/سرپرست + خوانش هوشمند OCR)

این بسته مستقل برای انتقال ایمن ماژول **احراز هویت و تطبیق متقاطع دولایه** به مخزن اصلی کلینیک دامپزشکی مهرگان (`Version5New` / سرور `https://mehreganpetclinic.ir`) طراحی شده است.

## ۱. تضمین حفاظت از داده‌های عملیاتی سرور

- **عدم دستکاری `clinic_store.json`:** هیچ تصویر یا بردار بیومتریکی داخل `/var/www/vetclinic/data/clinic_store.json` ذخیره نمی‌شود. تمامی بردارهای مرجع بینی/چهره پت، کلیدهای عمومی WebAuthn سرپرست و لاگ‌های ممیزی پوشیده در فایل ایزولهٔ `/var/www/vetclinic/data/biometric_registry.json` (و در صورت فعال بودن PostgreSQL در جدول مجزای `biometric_registry_store`) نگهداری می‌شوند.
- **حفاظت کامل از حریم خصوصی:** کد ملی ۱۰ رقمی سرپرست پس از کنترل ریاضی `Modulo-11` صرفاً به‌صورت پوشیده (`***-******-X`) و هش یک‌طرفه `SHA-256` با نمک سرور در ممیزی ثبت می‌شود. در لایه WebAuthn سرپرست هیچ تصویر اثر انگشت یا چهره‌ای از دستگاه خارج نمی‌شود.
- **دست‌نخورده ماندن پل رادیوگرافی و `.env`:** مسیر `/var/www/vetclinic/data/radiography/incoming/`، فایل `.env` و فایل حساب‌های پرسنل (`config/auth_users.json`) کاملاً دست‌نخورده باقی می‌مانند.

## ۲. محتویات بسته

| فایل | شرح |
|---|---|
| `dependencies.json` | فهرست پکیج‌های مورد نیاز (`@simplewebauthn/server`, `@simplewebauthn/browser`, `@google/genai`) |
| `env.example` | متغیرهای محیطی اختیاری سرور (`WEBAUTHN_RP_ID`, `WEBAUTHN_ORIGIN`, `BIOMETRIC_AUDIT_SALT`) |
| `server_endpoints.diff` | مستند مسیرهای افزودنی `/api/auth/dual-verify/*` و مجوزهای جدید `config/roles.json` |
| `source/biometricOcrReconciler.ts` | موتور خالص اعتبارسنجی کد ملی `Modulo-11`، میکروچیپ ۱۵ رقمی `ISO 11784/11785`، شباهت کسینوسی و ماتریس تصمیم ۴ حالته |
| `source/DualLayerBiometricOcrModal.tsx` | کامپوننت رابط کاربری دوربین زنده با گارد کیفیت کلاینت (`Laplacian` + `Luminance`)، WebAuthn و اسکنر OCR |
| `tests/acceptance_test.ts` | آزمون خودکار واحد و یکپارچه HTTP (RBAC، ثبت الگو، WebAuthn کلید عمومی P-256 و هر ۴ خروجی تطبیق) |

## ۳. مراحل نصب و راه‌اندازی روی سرور کلینیک

۱. نصب کتابخانه‌های WebAuthn در ریشهٔ پروژه:
```bash
npm install @simplewebauthn/server @simplewebauthn/browser
```
۲. افزودن ۴ مجوز جدید به `config/roles.json`:
   - `settings.biometric_ocr.manage` (نقش‌های `admin` و `it_developer`)
   - `patients.biometric_enroll` و `patients.biometric_verify` (نقش‌های درمانی و پذیرش)
   - `portal.webauthn_manage` (نقش‌های سرپرست/پرتال پت و مدیران)
۳. افزودن متغیرهای اختیاری `WEBAUTHN_RP_ID=mehreganpetclinic.ir` و `WEBAUTHN_ORIGIN=https://mehreganpetclinic.ir` به `/var/www/vetclinic/.env`.
۴. اجرای بیلد پروداکشن و آزمون سلامت:
```bash
VITE_API_BASE_URL=https://mehreganpetclinic.ir VITE_AUTH_BOOTSTRAP_TOKEN=disabled-for-security-2026 npm run build
npx tsx patches/N5-biometric-ocr-dual-auth/tests/acceptance_test.ts
npm run production:smoke
```

مستند کامل معماری، مدل‌های پیشنهادی هوش مصنوعی تشخیص الگوی بینی سگ (`Canine Rhinarium`) و چهره گربه (`Periocular`) و فرمول‌های ریاضی تطبیق در مسیر `/docs/BIOMETRIC_OCR_DUAL_AUTH_ARCHITECTURE.md` قرار دارد.
