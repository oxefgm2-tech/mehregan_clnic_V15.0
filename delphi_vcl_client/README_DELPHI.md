# کلاینت ویندوزی دلفی VCL کلینیک دامپزشکی مهرگان

این پوشه شامل سورس‌کد کامل **فرانت‌اند دسکتاپ ویندوز با کتابخانه‌های استاندارد VCL دلفی** است که دقیقاً با الگوی **مادر و فرزند (Mother/Child Inheritance)** طراحی شده و بدون وابستگی به کامپوننت‌های تجاری شخص‌ثالث (فقط RTL و VCL استاندارد Embarcadero Delphi 10.4 / 11 / 12) کامپایل می‌شود.

## ساختار پوشه‌ها

- `Core/` (**کتابخانه مادر مشترک بین‌پروژه‌ای**):
  - `UCoreBaseTypes.pas`: انواع داده پایه و تبدیل ارقام فارسی/عربی به لاتین
  - `UCoreHttpClient.pas`: کلاس مادر `TBaseBackendClient` با پشتیبانی از REST و DataSnap (`System.Net.HttpClient`)
  - `UCoreAuthEngine.pas`: کلاس مادر `TBaseAuthService` (ورود، چالش Active Liveness، نشست و خروج)
  - `UCoreTicketingEngine.pas`: کلاس مادر `TBaseTicketingService` (مدیریت تیکت‌ها و ارجاع وظایف)
  - `UCoreAccountingEngine.pas`: کلاس مادر `TBaseAccountingService` (فاکتور، تسویه و سند دوبل حسابداری)
  - `UCoreBaleEngine.pas`: کلاس مادر `TBaseBaleService` (بازوی پیام‌رسان بله و ارسال پیامک IPPanel)
- `Clinic/` (**فرزند تخصصی کلینیک مهرگان**):
  - `UMehreganConfig.pas`: مدیریت فایل `mehregan_client.ini` و نگاشت آدرس‌های بک‌اند دلفی
  - `UMehreganBackendAdapter.pas`: کلاس فرزند `TMehreganBackendClient` (متصل به بک‌اند دلفی یا REST)
  - `UMehreganServices.pas`: زیرکلاس‌های تخصصی `TMehreganAuthService`, `TMehreganTicketingService`, `TMehreganAccountingService`, `TMehreganBaleService`, `TMehreganPatientService`
- `UI/` (**فرم‌های راست‌به‌چپ VCL**):
  - `ULoginForm.pas` / `ULoginForm.dfm`: صفحه ورود، انتخاب مسیر بیومتریک/رمز و تست سلامت بک‌اند دلفی
  - `UMainForm.pas` / `UMainForm.dfm`: پنجره اصلی ۵ تب (بیماران و پذیرش، تیکت‌گذاری، حسابداری/سند دوبل و خروجی پارسیان، بله و پیامک، تنظیمات بک‌اند دلفی)

## راهنمای اتصال به بک‌اند دلفی موجود

1. پروژه `MehreganClinicVCL.dpr` را در **RAD Studio / Delphi IDE** باز کنید (پلتفرم `Win32` یا `Win64`).
2. فایل `Config/mehregan_client.ini.example` را با نام `mehregan_client.ini` کنار فایل اجرایی خروجی (`bin\Win32\Debug\`) کپی کنید.
3. در بخش `[Backend]` و `[Endpoints]` فایل INI، آدرس بک‌اند دلفی موجود خود را (`delphi_rest` برای Horse/DMVC/WebBroker یا `delphi_datasnap` برای DataSnap + `BaseUrl`) تنظیم نمایید.
4. پروژه را Build و Run (`F9`) کنید؛ دکمه «تست اتصال به بک‌اند دلفی» در فرم ورود وضعیت اتصال را فوراً بررسی می‌کند.
