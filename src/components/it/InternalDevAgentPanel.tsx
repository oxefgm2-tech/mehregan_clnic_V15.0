import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Code2,
  Play,
  Copy,
  Check,
  Cpu,
  Layers,
  ArrowRight,
  Database,
  FileCode,
  Wrench,
  CheckCheck,
} from 'lucide-react';
import { CollapsibleCard } from '../common/CollapsibleCard';
import { clinicFetch } from '../../services/apiClient';

interface DevAgentResponse {
  summary: string;
  diagnostic: string;
  proposedSolution: string;
  patchCode?: string;
  testCommand?: string;
  isSelfCheckPassing?: boolean;
  confidenceScore?: number;
  isError?: boolean;
}

interface InternalDevAgentPanelProps {
  onApplyCode?: (code: string) => void;
  activeFile?: string;
}

export const InternalDevAgentPanel: React.FC<InternalDevAgentPanelProps> = ({
  onApplyCode,
  activeFile,
}) => {
  const [prompt, setPrompt] = useState('');
  const [targetModule, setTargetModule] = useState('radiography');
  const [isLoading, setIsLoading] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [response, setResponse] = useState<DevAgentResponse | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [integrityStatus, setIntegrityStatus] = useState<any | null>(null);
  const [selfcheckResult, setSelfcheckResult] = useState<any | null>(null);

  const handleRunDevAgent = async (action: 'chat' | 'inspect_integrity' | 'run_selfcheck' | 'fix_incomplete_section' | 'generate_patch', customPrompt?: string) => {
    setIsLoading(true);
    setLastAction(action);

    try {
      const res = await clinicFetch('/api/it/dev-copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: customPrompt || prompt || 'بررسی وضعیت و ارائه راهکار فنی مهندسی',
          action,
          targetModule,
          activeFile,
        }),
      });

      const data = await res.json();
      setResponse({
        summary: data.summary || (res.ok ? 'تحلیل تکمیل شد.' : 'خطا در اجرای درخواست دستیار توسعه'),
        diagnostic: data.diagnostic || (!res.ok ? `کد وضعیت سرور: HTTP ${res.status}` : ''),
        proposedSolution: data.proposedSolution || (!res.ok ? 'لطفاً پیکربندی سرویس و کلیدهای سرور را بررسی کنید.' : ''),
        patchCode: data.patchCode,
        testCommand: data.testCommand,
        isSelfCheckPassing: data.isSelfCheckPassing,
        confidenceScore: data.confidenceScore,
        isError: !res.ok || !data.success,
      });

      if (data.integrityDetails) {
        setIntegrityStatus(data.integrityDetails);
      }
      if (data.selfcheckDetails) {
        setSelfcheckResult(data.selfcheckDetails);
      }
    } catch (err: any) {
      setResponse({
        summary: 'خطا در ارتباط با سرور توسعه',
        diagnostic: String(err?.message || err),
        proposedSolution: 'بررسی وضعیت سرور توسعه و شبکه',
        confidenceScore: 0,
        isError: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!response?.patchCode) return;
    navigator.clipboard.writeText(response.patchCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const quickPresets = [
    {
      title: 'تکمیل و ارتقای ماژول رادیوگرافی (ساده + تخصصی و فیلترها)',
      module: 'radiography',
      prompt: 'ماژول رادیوگرافی را بررسی کن؛ باید در دو حالت ساده (تصویر رستر سبک و سریع) و تخصصی (فیلترهای کنتراست، روشنایی، نگاتیو، اندازه واقعی و یادداشت بالینی) کار کند.',
    },
    {
      title: 'بهینه‌سازی لود و ایندکس ۹۱۸۲ پرونده بدون تصویر',
      module: 'records_indexing',
      prompt: 'روش بهینه‌سازی لود ۹۱۸۲ پرونده دیتابیس dam2000 با LIFO، پنجره‌بندی حافظه و ایندکسینگ سریع بدون مصرف رم اضافه.',
    },
    {
      title: 'بررسی و رفع نواقص قالب‌های چاپ شناسنامه و فاکتور رسمی',
      module: 'print_templates',
      prompt: 'طراحی شناسنامه، فیش حرارتی ۸۰ میلی‌متری POS و فاکتور رسمی A4 با جایگذاری داده‌های واقعی و بدون جای خالی.',
    },
    {
      title: 'تنظیم وضعیت سه‌گانه حریم خصوصی دوربین‌ها',
      module: 'cctv_privacy',
      prompt: 'بررسی کنترل سه‌حالته دوربین‌ها: روشن ابری / فقط شبکه محلی LAN / خاموش مطلق بر اساس نقش کارشناس IT و مدیر.',
    },
  ];

  return (
    <div className="space-y-4 text-[#2D3A27] animate-fadeIn" dir="rtl">
      {/* Top Banner Card: Clean, Botanical, High-Tech */}
      <div className="bg-[#2D3A27] text-white p-5 rounded-3xl border border-[#4A6741] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="text-base font-black text-white">عامل مهندسی و توسعه درونی هسته مهرگان</h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 font-bold">
              Gemini + هسته محلی
            </span>
          </div>
          <p className="text-xs text-[#D4E0CD]">
            دستیار مقیم متخصص تکنولوژی‌های کلینیک؛ مسلط به پایگاه‌داده dam2000، پارسیان، ساختار ماژولار و پروتکل‌های اجرایی
          </p>
        </div>

        <div className="flex items-center gap-2 bg-black/25 px-3 py-1.5 rounded-2xl border border-white/10 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-300 font-bold text-[11px]">موتور تحلیل آماده</span>
        </div>
      </div>

      {/* Quick Action Toolbar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => handleRunDevAgent('inspect_integrity')}
          disabled={isLoading}
          className="p-3 bg-white hover:bg-[#F7F8F3] border border-[#E6E9DF] rounded-2xl text-xs font-bold text-[#2D3A27] flex items-center gap-2 transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="truncate">ارزیابی یکپارچگی هسته</span>
        </button>

        <button
          type="button"
          onClick={() => handleRunDevAgent('run_selfcheck')}
          disabled={isLoading}
          className="p-3 bg-white hover:bg-[#F7F8F3] border border-[#E6E9DF] rounded-2xl text-xs font-bold text-[#2D3A27] flex items-center gap-2 transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
        >
          <Zap className="w-4 h-4 text-teal-700 shrink-0" />
          <span className="truncate">اجرای آزمون‌های پذیرش</span>
        </button>

        <button
          type="button"
          onClick={() => handleRunDevAgent('fix_incomplete_section')}
          disabled={isLoading}
          className="p-3 bg-white hover:bg-[#F7F8F3] border border-[#E6E9DF] rounded-2xl text-xs font-bold text-[#2D3A27] flex items-center gap-2 transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
        >
          <Wrench className="w-4 h-4 text-amber-700 shrink-0" />
          <span className="truncate">رفع نقص ماژول انتخابی</span>
        </button>

        <button
          type="button"
          onClick={() => handleRunDevAgent('generate_patch')}
          disabled={isLoading}
          className="p-3 bg-[#4A6741] hover:bg-[#3D5535] text-white rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
        >
          <Code2 className="w-4 h-4 text-white shrink-0" />
          <span className="truncate">تولید پچ ماژولار</span>
        </button>
      </div>

      {/* Main Interactive Workbench (Collapsible) */}
      <CollapsibleCard
        id="dev-agent-workbench"
        title="ارسال پرامپت مهندسی و هدایت دستیار فنی"
        subtitle="طرح پرسش فنی، شناسایی نقص‌های احتمالی در کد، یا دریافت پچ و راهنمایی هوش بالادستی"
        icon={<Terminal className="w-4 h-4" />}
        defaultExpanded={true}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-[#2D3A27]">دستور فنی یا تشریح نقص ماژول:</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="مثال: رادیوگرافی در حالت ساده و تخصصی را بازبینی کن و اگر نقصی در فیلترها و دکمه‌های کنترل بود راهکار بده..."
                rows={3}
                className="w-full bg-[#F7F8F3] border border-[#E6E9DF] rounded-2xl p-3 text-xs text-[#2D3A27] focus:outline-none focus:ring-2 focus:ring-[#4A6741] leading-relaxed resize-none"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#2D3A27] block mb-1">ماژول هدف جهت بازبینی:</label>
                <select
                  value={targetModule}
                  onChange={(e) => setTargetModule(e.target.value)}
                  className="w-full bg-[#F7F8F3] border border-[#E6E9DF] rounded-xl px-3 py-2 text-xs font-bold text-[#2D3A27] focus:outline-none focus:ring-2 focus:ring-[#4A6741] cursor-pointer"
                >
                  <option value="radiography">رادیولوژی و گرافی (ساده/تخصصی)</option>
                  <option value="print_templates">قالب‌های چاپ و شناسنامه</option>
                  <option value="records_indexing">بهینه‌سازی ۹۱۸۲ پرونده</option>
                  <option value="cctv_privacy">دوربین‌ها و حریم خصوصی</option>
                  <option value="auth_roles">ماتریس نقش‌ها و احراز هویت</option>
                  <option value="cashier_finance">صندوق و پایانه پرداخت POS</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => handleRunDevAgent('chat')}
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-[#4A6741] hover:bg-[#3D5535] text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>در حال استعلام و تحلیل...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>اجرای تحلیل و استعلام</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Presets Row */}
          <div className="pt-2 border-t border-[#E6E9DF] space-y-2">
            <span className="text-[11px] font-bold text-[#5C7457]">الگوهای پرکاربرد هدایت عامل:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickPresets.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTargetModule(item.module);
                    setPrompt(item.prompt);
                    handleRunDevAgent('fix_incomplete_section', item.prompt);
                  }}
                  className="p-2.5 bg-[#F7F8F3] hover:bg-[#E6E9DF]/70 border border-[#E6E9DF] rounded-xl text-right transition-all flex items-center justify-between text-xs text-[#2D3A27] group cursor-pointer"
                >
                  <span className="truncate font-medium">{item.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#4A6741] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CollapsibleCard>

      {/* Response and Diagnostic Result (Collapsible) */}
      {response && (
        <CollapsibleCard
          id="dev-agent-results"
          title={response.isError ? 'گزارش خطا / عدم پیکربندی دستیار توسعه' : 'گزارش تحلیل و راهکار عامل توسعه هسته'}
          subtitle={response.summary}
          icon={response.isError ? <AlertTriangle className="w-4 h-4 text-rose-600" /> : <Sparkles className="w-4 h-4 text-amber-600" />}
          badge={
            response.isError ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                ناموفق / نیازمند تنظیم
              </span>
            ) : typeof response.confidenceScore === 'number' ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                اطمینان: {response.confidenceScore}٪
              </span>
            ) : undefined
          }
          defaultExpanded={true}
        >
          <div className="space-y-4 text-xs">
            {/* Diagnostic Box */}
            <div className="p-3.5 bg-[#F7F8F3] rounded-2xl border border-[#E6E9DF] space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#2D3A27]">
                <Cpu className="w-4 h-4 text-[#4A6741]" />
                <span>ارزیابی و عارضه‌یابی فنی:</span>
              </div>
              <p className="text-[#2D3A27] leading-relaxed font-medium whitespace-pre-line">
                {response.diagnostic}
              </p>
            </div>

            {/* Proposed Solution */}
            <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-200/60 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>راهکار اجرایی و اصلاحی:</span>
              </div>
              <p className="text-emerald-950 leading-relaxed font-medium whitespace-pre-line">
                {response.proposedSolution}
              </p>
            </div>

            {/* Patch Code Box */}
            {response.patchCode && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2D3A27] flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-[#4A6741]" />
                    <span>کد پیشنهادی جهت اعمال در ماژول:</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="px-2.5 py-1 bg-white hover:bg-[#F7F8F3] border border-[#E6E9DF] rounded-xl text-xs font-bold text-[#2D3A27] flex items-center gap-1 cursor-pointer transition-all"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCode ? 'کپی شد' : 'کپی کد'}</span>
                    </button>
                    {onApplyCode && (
                      <button
                        type="button"
                        onClick={() => onApplyCode(response.patchCode!)}
                        className="px-2.5 py-1 bg-[#4A6741] hover:bg-[#3D5535] text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>اعمال روی فایل فعال</span>
                      </button>
                    )}
                  </div>
                </div>
                <pre className="p-3.5 bg-[#1F291C] text-emerald-200 rounded-2xl font-mono text-[11px] overflow-x-auto leading-relaxed border border-[#3D5535] dir-ltr text-left">
                  <code>{response.patchCode}</code>
                </pre>
              </div>
            )}

            {/* Validation & Test Info */}
            {response.testCommand && (
              <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono">
                <span className="text-slate-600 font-sans font-bold">دستور اعتبارسنجی:</span>
                <code className="text-slate-900 font-black">{response.testCommand}</code>
              </div>
            )}
          </div>
        </CollapsibleCard>
      )}

      {/* Integrity & Diagnostics Breakdown Card */}
      {integrityStatus && (
        <CollapsibleCard
          id="dev-agent-integrity"
          title="گزارش اعتبارسنجی یکپارچگی فایل‌ها و منابع داده"
          subtitle="بررسی وضعیت دیتابیس محلی، پشتیبان‌ها، ماتریس نقش‌ها و فایل‌های پیکربندی"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-700" />}
          defaultExpanded={true}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-[#F7F8F3] rounded-2xl border border-[#E6E9DF]">
              <span className="text-[10px] text-[#5C7457] font-bold block">کاربران احراز هویت:</span>
              <span className="text-sm font-black text-[#2D3A27]">{integrityStatus.userCount ?? 0} کاربر</span>
            </div>
            <div className="p-3 bg-[#F7F8F3] rounded-2xl border border-[#E6E9DF]">
              <span className="text-[10px] text-[#5C7457] font-bold block">سوابق بیماران واقعی:</span>
              <span className="text-sm font-black text-[#2D3A27]">{integrityStatus.patientCount ?? 0} پرونده</span>
            </div>
            <div className="p-3 bg-[#F7F8F3] rounded-2xl border border-[#E6E9DF]">
              <span className="text-[10px] text-[#5C7457] font-bold block">نسخه‌های پشتیبان:</span>
              <span className="text-sm font-black text-[#2D3A27]">{integrityStatus.backupsCount ?? 0} فایل</span>
            </div>
            <div className="p-3 bg-[#F7F8F3] rounded-2xl border border-[#E6E9DF]">
              <span className="text-[10px] text-[#5C7457] font-bold block">موتور پایگاه‌داده:</span>
              <span className={`text-sm font-black ${integrityStatus.postgresOnline ? 'text-emerald-700' : 'text-amber-700'}`}>
                {integrityStatus.postgresOnline ? 'PostgreSQL متصل' : 'فایل JSON محلی'}
              </span>
            </div>
          </div>
        </CollapsibleCard>
      )}
    </div>
  );
};
