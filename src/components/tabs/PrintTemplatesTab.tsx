import React, { useState, useEffect } from 'react';
import {
  Printer,
  FileText,
  Sparkles,
  Eye,
  CheckCircle2,
  Code,
  Save,
  Plus,
  RefreshCw,
  Sliders,
  Copy,
  Receipt,
  Heart,
  Shield,
  FileCheck,
} from 'lucide-react';
import { PrintTemplate, Pet } from '../../types';
import { CollapsibleCard } from '../common/CollapsibleCard';

interface PrintTemplatesTabProps {
  templates?: PrintTemplate[];
  pets?: Pet[];
  onUpdateTemplate?: (template: PrintTemplate) => void;
}

const DEFAULT_BUILTIN_TEMPLATES: PrintTemplate[] = [
  {
    id: 'tmpl-passport',
    code: 'pet_passport',
    title: 'شناسنامه بهداشتی و هویتی حیوان خانگی',
    description: 'قالب رسمی و استاندارد شناسنامه پت با اطلاعات هویتی، میکروچیپ و مشخصات سرپرست',
    variables: ['{{pet_name}}', '{{species}}', '{{breed}}', '{{color}}', '{{birth_date}}', '{{microchip}}', '{{owner_name}}', '{{owner_phone}}', '{{clinic_name}}', '{{vet_name}}', '{{issue_date}}'],
    contentHtml: `<div style="border: 2px solid #0f766e; border-radius: 12px; padding: 24px; font-family: 'Vazirmatn', sans-serif; background: #ffffff; color: #1e293b; max-width: 750px; margin: auto;">
  <div style="text-align: center; border-bottom: 2px dashed #0f766e; padding-bottom: 16px; margin-bottom: 20px;">
    <div style="font-size: 13px; color: #64748b; font-weight: bold;">جمهوری اسلامی ایران - سازمان نظام دامپزشکی</div>
    <h2 style="color: #0f766e; margin: 6px 0; font-size: 22px;">شناسنامه و کارت سلامت بهداشتی حیوان خانگی</h2>
    <div style="font-size: 14px; font-weight: bold; color: #0284c7;">{{clinic_name}}</div>
  </div>
  
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
    <tr>
      <td style="padding: 10px; border: 1px solid #e2e8f0; background: #f8fafc; width: 25%; font-weight: bold;">نام بیمار:</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0; width: 25%; color: #0f766e; font-weight: bold;">{{pet_name}}</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0; background: #f8fafc; width: 25%; font-weight: bold;">گونه و نژاد:</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0; width: 25%;">{{species}} - {{breed}}</td>
    </tr>
    <tr>
      <td style="padding: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">رنگ و نشانه‌ها:</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0;">{{color}}</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">تاریخ تولد / سن:</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0;">{{birth_date}}</td>
    </tr>
    <tr>
      <td style="padding: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">کد میکروچیپ:</td>
      <td colspan="3" style="padding: 10px; border: 1px solid #e2e8f0; font-family: monospace; font-size: 16px; font-weight: bold; letter-spacing: 2px; color: #b45309;">{{microchip}}</td>
    </tr>
    <tr>
      <td style="padding: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">نام سرپرست:</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0;">{{owner_name}}</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">شماره تماس:</td>
      <td style="padding: 10px; border: 1px solid #e2e8f0; font-family: monospace;">{{owner_phone}}</td>
    </tr>
  </table>

  <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 14px; margin-bottom: 24px; font-size: 13px; line-height: 1.8;">
    <strong style="color: #166534;">گواهی معاینه بالینی:</strong> بدین‌وسیله گواهی می‌شود که حیوان فوق در تاریخ صدور مورد معاینه بالینی دقیق قرار گرفت و عاری از هرگونه علائم بیماری‌های واگیردار و زئونوز بوده و شماره میکروچیپ فوق بر اساس استانداردهای ISO با اسکنر دیجیتال تأیید گردید.
  </div>

  <div style="display: flex; justify-content: space-between; margin-top: 30px; padding-top: 15px; border-top: 1px solid #cbd5e1; font-size: 13px;">
    <div><strong>تاریخ صدور:</strong> {{issue_date}}</div>
    <div><strong>مهر و امضای دامپزشک معالج:</strong> {{vet_name}}</div>
  </div>
</div>`,
  },
  {
    id: 'tmpl-invoice',
    code: 'official_invoice',
    title: 'فاکتور رسمی درمانی و دارویی (A4)',
    description: 'فاکتور رسمی دوبرگی A4 با جدول خدمات، داروها، کسورات بیعانه و مهر مالیاتی',
    variables: ['{{invoice_number}}', '{{pet_name}}', '{{owner_name}}', '{{owner_phone}}', '{{date}}', '{{services_table}}', '{{total_amount}}', '{{deposit_deducted}}', '{{final_payable}}', '{{clinic_name}}', '{{cashier_name}}'],
    contentHtml: `<div style="border: 2px solid #334155; border-radius: 8px; padding: 24px; font-family: 'Vazirmatn', sans-serif; background: #ffffff; color: #0f172a; max-width: 800px; margin: auto;">
  <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #334155; padding-bottom: 12px; margin-bottom: 20px;">
    <div>
      <h2 style="margin: 0; color: #0f172a; font-size: 20px;">صورت‌حساب رسمی خدمات درمانی و دارویی</h2>
      <div style="font-size: 13px; color: #475569; margin-top: 4px;">{{clinic_name}} • کد اقتصادی و شناسه رسمی کلینیک</div>
    </div>
    <div style="text-align: left; font-size: 13px; line-height: 1.6;">
      <div><strong>شماره فاکتور:</strong> <span style="font-family: monospace;">{{invoice_number}}</span></div>
      <div><strong>تاریخ:</strong> {{date}}</div>
    </div>
  </div>

  <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 20px; font-size: 13px; display: flex; justify-content: space-between;">
    <div><strong>بیمار:</strong> {{pet_name}}</div>
    <div><strong>سرپرست:</strong> {{owner_name}}</div>
    <div><strong>شماره تماس:</strong> {{owner_phone}}</div>
  </div>

  <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; text-align: right;">
    <thead>
      <tr style="background: #e2e8f0; font-weight: bold;">
        <th style="padding: 10px; border: 1px solid #cbd5e1; width: 8%;">ردیف</th>
        <th style="padding: 10px; border: 1px solid #cbd5e1;">شرح خدمت / داروی بالینی</th>
        <th style="padding: 10px; border: 1px solid #cbd5e1; width: 12%;">تعداد</th>
        <th style="padding: 10px; border: 1px solid #cbd5e1; width: 22%;">مبلغ واحد (تومان)</th>
        <th style="padding: 10px; border: 1px solid #cbd5e1; width: 22%;">مبلغ کل (تومان)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding: 8px; border: 1px solid #e2e8f0; text-align: center;">۱</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">ویزیت و معاینه تخصصی داخلی</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0; text-align: center;">۱</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">۳۵۰,۰۰۰</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">۳۵۰,۰۰۰</td>
      </tr>
      <tr>
        <td style="padding: 8px; border: 1px solid #e2e8f0; text-align: center;">۲</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">رادیوگرافی دیجیتال قفسه سینه (Thorax)</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0; text-align: center;">۱</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">۶۵۰,۰۰۰</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">۶۵۰,۰۰۰</td>
      </tr>
      <tr>
        <td style="padding: 8px; border: 1px solid #e2e8f0; text-align: center;">۳</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">داروهای تزریقی و سرم‌تراپی</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0; text-align: center;">۱</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">۲۸۰,۰۰۰</td>
        <td style="padding: 8px; border: 1px solid #e2e8f0;">۲۸۰,۰۰۰</td>
      </tr>
    </tbody>
  </table>

  <div style="display: flex; justify-content: flex-end; margin-bottom: 24px;">
    <div style="width: 320px; font-size: 13px; line-height: 2;">
      <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #e2e8f0;">
        <span>جمع کل خدمات:</span>
        <strong>۱,۲۸۰,۰۰۰ تومان</strong>
      </div>
      <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #e2e8f0; color: #0f766e;">
        <span>کسر بیعانه پرداختی:</span>
        <strong>- ۲۰۰,۰۰۰ تومان</strong>
      </div>
      <div style="display: flex; justify-content: space-between; border-top: 2px solid #334155; font-size: 15px; font-weight: bold; color: #0284c7; padding-top: 4px;">
        <span>مبلغ قابل پرداخت نهایی:</span>
        <span>۱,۰۸۰,۰۰۰ تومان</span>
      </div>
    </div>
  </div>

  <div style="display: flex; justify-content: space-between; border-top: 1px solid #cbd5e1; padding-top: 15px; font-size: 12px; color: #64748b;">
    <div>صندوقدار: {{cashier_name}}</div>
    <div>مهر و امضای حسابداری کلینیک</div>
  </div>
</div>`,
  },
  {
    id: 'tmpl-thermal-receipt',
    code: 'pos_receipt',
    title: 'فیش پرینتر حرارتی صندوق (عرض ۸۰mm)',
    description: 'قالب فیش سریع صندوق جهت پرینترهای حرارتی رول ۸۰ میلی‌متری',
    variables: ['{{invoice_number}}', '{{pet_name}}', '{{owner_name}}', '{{date}}', '{{time}}', '{{total_amount}}', '{{final_payable}}', '{{clinic_name}}'],
    contentHtml: `<div style="width: 300px; margin: auto; padding: 14px; font-family: 'Vazirmatn', monospace, sans-serif; font-size: 12px; line-height: 1.6; background: #fff; color: #000; border: 1px dashed #999;">
  <div style="text-align: center; border-bottom: 1px dashed #000; padding-bottom: 8px; margin-bottom: 10px;">
    <div style="font-size: 14px; font-weight: bold;">{{clinic_name}}</div>
    <div style="font-size: 11px;">تلفن: ۰۳۱-۳۶۲۹۲۲۷۸</div>
    <div style="font-size: 11px;">رسید پرداخت وجه صندوق</div>
  </div>

  <div style="margin-bottom: 8px;">
    <div><strong>شماره قبض:</strong> {{invoice_number}}</div>
    <div><strong>تاریخ/ساعت:</strong> {{date}} - {{time}}</div>
    <div><strong>بیمار:</strong> {{pet_name}}</div>
    <div><strong>سرپرست:</strong> {{owner_name}}</div>
  </div>

  <div style="border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 6px 0; margin-bottom: 8px;">
    <div style="display: flex; justify-content: space-between;">
      <span>ویزیت بالینی:</span>
      <span>۳۵۰,۰۰۰</span>
    </div>
    <div style="display: flex; justify-content: space-between;">
      <span>دارو و ملزومات:</span>
      <span>۲۸۰,۰۰۰</span>
    </div>
    <div style="display: flex; justify-content: space-between; font-weight: bold; margin-top: 4px; border-top: 1px dotted #ccc; padding-top: 4px;">
      <span>مبلغ پرداختی نهایی:</span>
      <span>{{final_payable}} تومان</span>
    </div>
  </div>

  <div style="text-align: center; font-size: 10px; margin-top: 10px;">
    <div>پرداخت با کارتخوان POS بانکی تایید گردید.</div>
    <div>با تشکر از اعتماد شما به کلینیک مهرگان 🐾</div>
  </div>
</div>`,
  },
  {
    id: 'tmpl-vaccine-cert',
    code: 'vaccination_certificate',
    title: 'گواهی و کارت واکسیناسیون دوره‌ای',
    description: 'گواهی رسمی واکسن‌های هاری، چندگانه و انگل‌تراپی دوره‌ای',
    variables: ['{{pet_name}}', '{{species}}', '{{breed}}', '{{microchip}}', '{{owner_name}}', '{{date}}', '{{next_due_date}}', '{{clinic_name}}', '{{vet_name}}'],
    contentHtml: `<div style="border: 2px solid #15803d; border-radius: 12px; padding: 24px; font-family: 'Vazirmatn', sans-serif; background: #ffffff; color: #14532d; max-width: 750px; margin: auto;">
  <div style="text-align: center; border-bottom: 2px solid #15803d; padding-bottom: 14px; margin-bottom: 20px;">
    <h2 style="color: #15803d; margin: 0; font-size: 20px;">گواهی رسمی واکسیناسیون و ایمن‌سازی حیوانات خانگی</h2>
    <div style="font-size: 13px; color: #166534; margin-top: 4px;">{{clinic_name}} • بخش پیشگیری و بهداشت</div>
  </div>

  <div style="font-size: 13px; line-height: 1.8; margin-bottom: 18px;">
    بدین‌وسیله تایید می‌گردد بیمار با مشخصات ذیل، پروتکل واکسیناسیون و انگل‌تراپی را مطابق استانداردهای بالینی دریافت نموده است:
  </div>

  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
    <tr style="background: #f0fdf4;">
      <td style="padding: 8px; border: 1px solid #bbf7d0; font-weight: bold; width: 25%;">نام حیوان:</td>
      <td style="padding: 8px; border: 1px solid #bbf7d0; width: 25%;">{{pet_name}}</td>
      <td style="padding: 8px; border: 1px solid #bbf7d0; font-weight: bold; width: 25%;">گونه و نژاد:</td>
      <td style="padding: 8px; border: 1px solid #bbf7d0; width: 25%;">{{species}} - {{breed}}</td>
    </tr>
    <tr>
      <td style="padding: 8px; border: 1px solid #bbf7d0; font-weight: bold;">کد میکروچیپ:</td>
      <td style="padding: 8px; border: 1px solid #bbf7d0; font-family: monospace;">{{microchip}}</td>
      <td style="padding: 8px; border: 1px solid #bbf7d0; font-weight: bold;">سرپرست قانونی:</td>
      <td style="padding: 8px; border: 1px solid #bbf7d0;">{{owner_name}}</td>
    </tr>
  </table>

  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; text-align: center;">
    <thead>
      <tr style="background: #dcfce7; font-weight: bold;">
        <th style="padding: 8px; border: 1px solid #86efac;">عنوان واکسن</th>
        <th style="padding: 8px; border: 1px solid #86efac;">شماره سری ساخت (Lot)</th>
        <th style="padding: 8px; border: 1px solid #86efac;">تاریخ تزریق</th>
        <th style="padding: 8px; border: 1px solid #86efac;">تاریخ موعد بعدی (Next Due)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding: 8px; border: 1px solid #bbf7d0;">واکسن هاری (Rabies)</td>
        <td style="padding: 8px; border: 1px solid #bbf7d0; font-family: monospace;">RB-88902</td>
        <td style="padding: 8px; border: 1px solid #bbf7d0;">{{date}}</td>
        <td style="padding: 8px; border: 1px solid #bbf7d0; font-weight: bold; color: #15803d;">{{next_due_date}}</td>
      </tr>
      <tr>
        <td style="padding: 8px; border: 1px solid #bbf7d0;">واکسن چندگانه (DHPPi/L)</td>
        <td style="padding: 8px; border: 1px solid #bbf7d0; font-family: monospace;">DH-20241</td>
        <td style="padding: 8px; border: 1px solid #bbf7d0;">{{date}}</td>
        <td style="padding: 8px; border: 1px solid #bbf7d0; font-weight: bold; color: #15803d;">{{next_due_date}}</td>
      </tr>
    </tbody>
  </table>

  <div style="display: flex; justify-content: space-between; border-top: 1px solid #86efac; padding-top: 15px; font-size: 13px;">
    <div>تاریخ صدور گواهی: {{date}}</div>
    <div>مهر و امضای پزشک معالج: {{vet_name}}</div>
  </div>
</div>`,
  },
  {
    id: 'tmpl-surgery-consent',
    code: 'surgery_consent',
    title: 'فرم رضایت‌نامه عمل جراحی و مراقبت‌های اتاق عمل',
    description: 'فرم رسمی آگاهی و مجوز قانونی عمل جراحی و پایش علائم حیاتی با امضای سرپرست',
    variables: ['{{pet_name}}', '{{surgery_name}}', '{{owner_name}}', '{{owner_phone}}', '{{national_id}}', '{{date}}', '{{vet_name}}'],
    contentHtml: `<div style="border: 2px solid #b91c1c; border-radius: 10px; padding: 24px; font-family: 'Vazirmatn', sans-serif; background: #ffffff; color: #1e293b; max-width: 750px; margin: auto;">
  <div style="text-align: center; border-bottom: 2px solid #b91c1c; padding-bottom: 12px; margin-bottom: 20px;">
    <h2 style="color: #b91c1c; margin: 0; font-size: 20px;">فرم رسمی رضایت‌نامه عمل جراحی و اقدامات اتاق عمل</h2>
    <div style="font-size: 13px; color: #64748b; margin-top: 4px;">بخش جراحی تخصصی و مراقبت‌های ویژه کلینیک مهرگان</div>
  </div>

  <div style="font-size: 13px; line-height: 1.9; text-align: justify; margin-bottom: 20px;">
    اینجانب <strong>{{owner_name}}</strong> به شماره ملی <strong>{{national_id}}</strong> و شماره تماس <strong>{{owner_phone}}</strong>، به عنوان سرپرست قانونی بیمار <strong>{{pet_name}}</strong>، رضایت کامل و آگاهانه خود را جهت انجام اقدامات تخصصی اتاق عمل و جراحی <strong>{{surgery_name}}</strong> توسط تیم جراحی به سرپرستی <strong>{{vet_name}}</strong> اعلام می‌دارم. توضیحات کامل در خصوص ریسک‌های بالینی، پایش علائم حیاتی و مراقبت‌های پس از عمل به اینجانب ارائه گردید.
  </div>

  <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px; margin-bottom: 24px; font-size: 12px; line-height: 1.8; color: #991b1b;">
    <strong>تذکر قانونی:</strong> کلینیک مجهز به مانیتورینگ قلبی-تنفسی، کاپنوگرافی و ونتیلاتور استاندارد جراحی است. رضایت فوق شامل اقدامات احیای اورژانسی و فورس‌ماژور حین عمل نیز می‌باشد.
  </div>

  <div style="display: flex; justify-content: space-between; border-top: 1px solid #cbd5e1; padding-top: 25px; font-size: 13px;">
    <div style="text-align: center; width: 45%;">
      <div>امضا و اثر انگشت سرپرست بیمار:</div>
      <div style="height: 60px;"></div>
      <div style="font-size: 11px; color: #64748b;">تاریخ: {{date}}</div>
    </div>
    <div style="text-align: center; width: 45%;">
      <div>مهر و امضای جراح و دامپزشک مسئول:</div>
      <div style="height: 60px;"></div>
      <div style="font-size: 11px; color: #64748b;">{{vet_name}}</div>
    </div>
  </div>
</div>`,
  },
];

export const PrintTemplatesTab: React.FC<PrintTemplatesTabProps> = ({
  templates = [],
  pets = [],
  onUpdateTemplate,
}) => {
  const mergedTemplates = templates.length >= 4 ? templates : DEFAULT_BUILTIN_TEMPLATES;
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(mergedTemplates[0].id);
  const [selectedPetForPreview, setSelectedPetForPreview] = useState<Pet | undefined>(
    pets && pets.length > 0 ? pets[0] : undefined
  );
  const [copiedVariableToast, setCopiedVariableToast] = useState<string | null>(null);

  const activeTemplate =
    mergedTemplates.find((t) => t.id === selectedTemplateId) || mergedTemplates[0];
  const [htmlEditorContent, setHtmlEditorContent] = useState(activeTemplate?.contentHtml || '');
  const [activeTabMode, setActiveTabMode] = useState<'preview' | 'code'>('preview');

  useEffect(() => {
    setHtmlEditorContent(activeTemplate.contentHtml);
  }, [activeTemplate.id]);

  const handleSelectTemplate = (tmpl: PrintTemplate) => {
    setSelectedTemplateId(tmpl.id);
    setHtmlEditorContent(tmpl.contentHtml);
  };

  const handleSaveTemplate = () => {
    if (onUpdateTemplate) {
      onUpdateTemplate({
        ...activeTemplate,
        contentHtml: htmlEditorContent,
      });
    }
    setCopiedVariableToast('قالب چاپی با موفقیت ذخیره شد.');
    setTimeout(() => setCopiedVariableToast(null), 2500);
  };

  const handleInsertVariable = (varKey: string) => {
    setHtmlEditorContent((prev) => `${prev} ${varKey}`);
    setCopiedVariableToast(`متغیر ${varKey} افزوده شد.`);
    setTimeout(() => setCopiedVariableToast(null), 2000);
  };

  // Render live preview by replacing variable tokens
  const getRenderedPreviewHtml = () => {
    const today = new Date().toLocaleDateString('fa-IR');
    const pet = selectedPetForPreview || {
      name: 'تدی',
      species: 'سگ',
      breed: 'شیتزو تریر',
      color: 'سفید و قهوه‌ای',
      birthDate: '۱۴۰۱/۰۴/۱۵',
      microchipNumber: '۹۸۱۰۰۰۰۱۱۲۳۴۵۶۷',
      ownerName: 'خانم شایسته',
      ownerPhone: '۰۹۱۳۱۲۳۴۵۶۷',
    };

    return (htmlEditorContent || '')
      .replace(/{{pet_name}}/g, pet.name || 'تدی')
      .replace(/{{species}}/g, pet.species || 'سگ')
      .replace(/{{breed}}/g, pet.breed || 'شیتزو')
      .replace(/{{color}}/g, (pet as any).color || 'سفید کاراملی')
      .replace(/{{birth_date}}/g, pet.birthDate || '۱۴۰۱/۰۴/۱۵')
      .replace(/{{microchip}}/g, pet.microchipNumber || '۹۸۱۰۰۰۰۱۱۲۳۴۵۶۷')
      .replace(/{{owner_name}}/g, pet.ownerName || 'خانم شایسته')
      .replace(/{{owner_phone}}/g, pet.ownerPhone || '۰۹۱۳۱۲۳۴۵۶۷')
      .replace(/{{clinic_name}}/g, 'کلینیک اختصاصی حیوانات خانگی مهرگان')
      .replace(/{{issue_date}}/g, today)
      .replace(/{{date}}/g, today)
      .replace(/{{time}}/g, '۱۱:۳۰')
      .replace(/{{next_due_date}}/g, '۱۴۰۴/۰۶/۱۵')
      .replace(/{{invoice_number}}/g, 'INV-1403-8891')
      .replace(/{{total_amount}}/g, '۱,۲۸۰,۰۰۰')
      .replace(/{{deposit_deducted}}/g, '۲۰۰,۰۰۰')
      .replace(/{{final_payable}}/g, '۱,۰۸۰,۰۰۰')
      .replace(/{{cashier_name}}/g, 'سارا بیات (صندوقدار)')
      .replace(/{{national_id}}/g, '۰۰۱۹۸۷۶۵۴۳')
      .replace(/{{surgery_name}}/g, 'جراحی بافت نرم و عقیم‌سازی')
      .replace(/{{vet_name}}/g, 'دکتر امین بیاتی (مدیر و جراح)');
  };

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div id="tab-print-templates" className="space-y-6 animate-fadeIn pb-12" dir="rtl">
      {/* Top Header */}
      <div className="bg-[#2D3A27] text-white p-5 rounded-3xl border border-[#4A6741] shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/15 text-[#D4E0CD] flex items-center justify-center shadow-xs">
            <Printer className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-white">طراحی و چاپ شناسنامه، فاکتور و اسناد کلینیک</h2>
            <p className="text-xs text-[#D4E0CD]">
              قالب‌های آماده استاندارد با قابلیت چاپ مستقیم و پیش‌نمایش آنی
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveTemplate}
            className="bg-[#4A6741] hover:bg-[#3D5535] text-white px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>ذخیره قالب</span>
          </button>

          <button
            onClick={handleTriggerPrint}
            className="bg-white hover:bg-[#D4E0CD] text-[#2D3A27] px-5 py-2.5 rounded-2xl font-black text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#4A6741]" />
            <span>چاپ مستقیم (Print)</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {copiedVariableToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold animate-fadeIn">
          {copiedVariableToast}
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Templates List & Variables */}
        <div className="lg:col-span-4 space-y-4">
          {/* Templates Switcher (Collapsible) */}
          <CollapsibleCard
            id="print-templates-selector"
            title="انتخاب سند چاپی"
            subtitle={`${mergedTemplates.length} قالب آماده`}
            icon={<FileText className="w-4 h-4 text-[#4A6741]" />}
            defaultExpanded={true}
          >
            <div className="space-y-1.5">
              {mergedTemplates.map((tmpl) => (
                <button
                  key={tmpl.id}
                  onClick={() => handleSelectTemplate(tmpl)}
                  className={`w-full text-right p-3 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                    tmpl.id === selectedTemplateId
                      ? 'bg-[#2D3A27] text-white shadow-xs'
                      : 'bg-[#F7F8F3] hover:bg-[#E6E9DF] text-[#2D3A27]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className={`w-4 h-4 ${tmpl.id === selectedTemplateId ? 'text-[#D4E0CD]' : 'text-[#5C7457]'}`} />
                    <span className="truncate">{tmpl.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </CollapsibleCard>

          {/* Patient Selector for Live Data (Collapsible) */}
          <CollapsibleCard
            id="print-patient-selector"
            title="داده‌های بیمار جهت پیش‌نمایش"
            subtitle="انتخاب پرونده بالینی"
            icon={<Sparkles className="w-4 h-4 text-amber-600" />}
            defaultExpanded={true}
          >
            <select
              value={selectedPetForPreview?.id || ''}
              onChange={(e) => {
                const found = pets.find((p) => p.id === e.target.value);
                setSelectedPetForPreview(found);
              }}
              className="w-full bg-[#F7F8F3] border border-[#E6E9DF] rounded-xl p-2.5 text-xs text-[#2D3A27] font-bold focus:outline-none focus:ring-2 focus:ring-[#4A6741] cursor-pointer"
            >
              {pets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.species}) - سرپرست: {p.ownerName}
                </option>
              ))}
            </select>
          </CollapsibleCard>

          {/* Dynamic Available Variables (Collapsible) */}
          <CollapsibleCard
            id="print-variables-inserter"
            title="متغیرهای پویا (کلیک جهت درج)"
            subtitle="تگ‌های خودکار دیتابیس"
            icon={<Code className="w-4 h-4 text-[#4A6741]" />}
            defaultExpanded={false}
          >
            <div className="flex flex-wrap gap-1.5">
              {activeTemplate.variables.map((v, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleInsertVariable(v)}
                  className="bg-[#F7F8F3] hover:bg-[#D4E0CD] text-[#2D3A27] font-mono text-[11px] px-2.5 py-1 rounded-lg border border-[#E6E9DF] transition-colors cursor-pointer"
                >
                  {v}
                </button>
              ))}
            </div>
          </CollapsibleCard>
        </div>

        {/* Right 8 Cols: Live Preview / Code Editor */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-3xl border border-[#E6E9DF] shadow-xs overflow-hidden">
            {/* View Mode Toggle */}
            <div className="p-3 bg-[#F7F8F3] border-b border-[#E6E9DF] flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 bg-[#E6E9DF] p-1 rounded-xl">
                <button
                  onClick={() => setActiveTabMode('preview')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    activeTabMode === 'preview'
                      ? 'bg-white text-[#2D3A27] shadow-xs font-black'
                      : 'text-[#5C7457] hover:text-[#2D3A27]'
                  }`}
                >
                  پیش‌نمایش زنده چاپی
                </button>
                <button
                  onClick={() => setActiveTabMode('code')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    activeTabMode === 'code'
                      ? 'bg-white text-[#2D3A27] shadow-xs font-black'
                      : 'text-[#5C7457] hover:text-[#2D3A27]'
                  }`}
                >
                  کد HTML قالب
                </button>
              </div>

              <span className="text-[11px] text-[#5C7457] font-medium truncate max-w-xs">
                {activeTemplate.description}
              </span>
            </div>

            {/* Content Viewport */}
            <div className="p-6 bg-[#FAFBF8] min-h-[500px]">
              {activeTabMode === 'preview' && (
                <div
                  id="print-sheet-area"
                  className="bg-white shadow-md rounded-2xl p-6 max-w-[850px] mx-auto overflow-x-auto border border-[#E6E9DF]"
                  dangerouslySetInnerHTML={{ __html: getRenderedPreviewHtml() }}
                />
              )}

              {activeTabMode === 'code' && (
                <textarea
                  value={htmlEditorContent}
                  onChange={(e) => setHtmlEditorContent(e.target.value)}
                  rows={20}
                  className="w-full bg-[#1F291C] text-emerald-200 font-mono text-xs p-4 rounded-2xl border border-[#3D5535] focus:outline-none focus:ring-2 focus:ring-[#4A6741] leading-relaxed dir-ltr"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
