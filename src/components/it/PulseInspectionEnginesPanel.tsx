import React, { useState } from 'react';
import {
  Activity,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  Sparkles,
  Send,
} from 'lucide-react';
import { clinicFetch } from '../../services/apiClient';

interface PulseCheckResult {
  id: string;
  title: string;
  passed: boolean;
  durationMs: number;
  detail: string;
}

interface PulseInspectionEnginesPanelProps {
  onSendDebugPromptToAgent?: (prompt: string) => void;
  onExecuteAutoFixScript?: (scriptSnippet: string) => void;
}

const REAL_PULSE_CHECKS = [
  {
    id: 'auth-check',
    title: 'بررسی فایل‌های احراز هویت و ماتریس RBAC',
    description: 'بررسی وجود config/auth_users.json، config/roles.json و نشست امنیتی در سرور',
  },
  {
    id: 'db-check',
    title: 'پایش ذخیره‌ساز و اتصال PostgreSQL',
    description: 'اجرای واقعی کوئری SELECT 1 (در صورت اتصال PG) و شمارش رکوردهای واقعی clinic_store.json',
  },
  {
    id: 'integrations-check',
    title: 'وضعیت واقعی اتصالات خارجی (همگام‌سازی ابری، پیامک، بله)',
    description: 'بررسی تنظیم‌شدن و وضعیت تایید‌شده ربات بله، درگاه پیامک و آدرس همگام‌سازی ابری',
  },
  {
    id: 'selfcheck-script',
    title: 'اجرای اسکریپت پایداری سامانه (selfcheck.mjs)',
    description: 'اجرای واقعی آزمون‌های ساختاری و امنیتی سامانه روی کد فعلی سرور',
  },
];

export const PulseInspectionEnginesPanel: React.FC<PulseInspectionEnginesPanelProps> = ({
  onSendDebugPromptToAgent,
}) => {
  const [results, setResults] = useState<PulseCheckResult[]>([]);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunPulseCheck = async (checkId: string) => {
    setRunningId(checkId);
    setErrorMsg(null);
    try {
      const res = await clinicFetch('/api/it/pulse-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || `اجرای بررسی سیستمی ناموفق بود (HTTP ${res.status}).`);
        return;
      }
      setLastCheckedAt(data.checkedAt || new Date().toISOString());
      if (checkId === 'all') {
        setResults(data.results || []);
      } else {
        setResults((prev) => {
          const nextMap = new Map(prev.map((r) => [r.id, r]));
          for (const item of data.results || []) {
            nextMap.set(item.id, item);
          }
          return Array.from(nextMap.values());
        });
      }
    } catch (err: any) {
      setErrorMsg(`خطا در برقراری ارتباط با سرور بررسی سلامت: ${err?.message || 'Network Error'}`);
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
      {/* Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="p-2 bg-rose-50 text-rose-600 rounded-lg">
            <Activity className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              موتورهای بازرسی و سنجش سلامت واقعی سرور (System Pulse Checks)
            </h2>
            <p className="text-xs text-slate-500">
              اجرای بررسی‌های واقعی پایگاه‌داده، دسترسی‌ها، سرویس‌های خارجی و آزمون پایداری بدون گزارش‌های ساختگی
            </p>
          </div>
        </div>

        <button
          onClick={() => handleRunPulseCheck('all')}
          disabled={Boolean(runningId)}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${runningId === 'all' ? 'animate-spin' : ''}`} />
          <span>{runningId === 'all' ? 'در حال اجرای تمام بررسی‌ها...' : 'اجرای کامل همه بررسی‌ها'}</span>
        </button>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl text-xs font-bold flex items-center gap-2">
          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {lastCheckedAt && (
        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 px-1 font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>آخرین پایش واقعی سرور: {new Date(lastCheckedAt).toLocaleString('fa-IR')}</span>
        </div>
      )}

      {/* Check Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {REAL_PULSE_CHECKS.map((chk) => {
          const resItem = results.find((r) => r.id === chk.id);
          const isRunning = runningId === chk.id || runningId === 'all';
          return (
            <div key={chk.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                    <Shield className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{chk.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{chk.description}</p>
                </div>

                <button
                  onClick={() => handleRunPulseCheck(chk.id)}
                  disabled={Boolean(runningId)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${isRunning ? 'animate-spin' : ''}`} />
                  <span>اجرا</span>
                </button>
              </div>

              {resItem ? (
                <div
                  className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                    resItem.passed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5">
                      {resItem.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600" />
                      )}
                      <span>{resItem.passed ? 'تایید شد' : 'خطا / نیازمند بررسی'}</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{resItem.durationMs}ms</span>
                  </div>
                  <div className="text-[11px] leading-relaxed">{resItem.detail}</div>
                  {!resItem.passed && onSendDebugPromptToAgent && (
                    <button
                      onClick={() =>
                        onSendDebugPromptToAgent(`نتیجه بررسی ${chk.title}: ${resItem.detail}. علت و راه‌حل را بررسی کن.`)
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 hover:underline mt-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>ارسال به دستیار مهندسی AI</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-400">
                  هنوز در این نشست اجرا نشده است. برای دریافت وضعیت واقعی روی «اجرا» کلیک کنید.
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
