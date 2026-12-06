import React, { useState, useEffect, useCallback } from 'react';
import {
  CloudUpload,
  RefreshCw,
  CheckCircle2,
  Database,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Settings,
  Save,
  XCircle,
  Clock,
} from 'lucide-react';
import { CloudSyncQueueItem, Pet, VisitRecord } from '../../types';
import { DeploymentTopologySwitcher } from '../it/DeploymentTopologySwitcher';
import { apiClient, clinicFetch } from '../../services/apiClient';

interface CloudSyncMigrationTabProps {
  syncQueue: CloudSyncQueueItem[];
  pets: Pet[];
  visits: VisitRecord[];
  onTriggerSyncNow: () => void;
  onMigrationCommitted?: () => void;
  externalJsonPayload?: string;
  initialTab?: 'sync' | 'portal_preview' | 'migration' | 'deployment_topology';
}

interface CloudSyncRemoteBatch {
  batch_id?: string;
  device_id?: string;
  received_at?: string;
  count?: number;
  checksum?: string;
}

interface CloudSyncRemoteStatus {
  ok?: boolean;
  device_id?: string | null;
  batches?: number;
  records?: number;
  last_batch?: CloudSyncRemoteBatch | null;
  server_time?: string;
}

interface CloudSyncStatusResponse {
  enabled: boolean;
  isConfigured: boolean;
  isOnline: boolean;
  targetUrl: string | null;
  statusEndpointUrl?: string | null;
  deviceId?: string;
  hasApiKey: boolean;
  autoSyncEnabled: boolean;
  lastSyncTime: string | null;
  lastSyncStatus: 'never' | 'success' | 'error';
  lastError: string | null;
  remoteErrorCode?: string | null;
  remoteHttpStatus?: number | null;
  remoteStatus?: CloudSyncRemoteStatus | null;
  lastSyncedCount: number;
  consecutiveFailures?: number;
  nextRetryAt?: string | null;
  pendingRecordsCount: number;
  queue: CloudSyncQueueItem[];
}

interface SyncDiagnostics {
  stage?: string;
  errorCode?: string;
  httpStatus?: number | null;
  statusText?: string;
  targetUrl?: string | null;
  batchId?: string;
  deviceId?: string;
  attempts?: number;
  backoffAppliedMs?: number[];
  consecutiveFailures?: number;
  nextRetryDelayMs?: number;
  nextRetryAt?: string;
  statusProbeHttpStatus?: number | null;
  statusProbeError?: string;
  reason?: string;
  responseSnippet?: string;
  durationMs?: number;
  pendingCount?: number;
  hint?: string;
}

export const CloudSyncMigrationTab: React.FC<CloudSyncMigrationTabProps> = ({
  syncQueue,
  pets,
  visits,
  onTriggerSyncNow,
  onMigrationCommitted,
  externalJsonPayload,
  initialTab = 'sync',
}) => {
  const [activeTab, setActiveTab] = useState<'sync' | 'portal_preview' | 'migration' | 'deployment_topology'>(initialTab);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResultBanner, setSyncResultBanner] = useState<{
    type: 'success' | 'error';
    message: string;
    diagnostics?: SyncDiagnostics;
  } | null>(null);

  const [syncStatus, setSyncStatus] = useState<CloudSyncStatusResponse | null>(null);
  const [targetUrlInput, setTargetUrlInput] = useState('');
  const [autoSyncInput, setAutoSyncInput] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [configToast, setConfigToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isCommitting, setIsCommitting] = useState(false);
  const [commitSuccessToast, setCommitSuccessToast] = useState<string | null>(null);
  const [commitErrorToast, setCommitErrorToast] = useState<string | null>(null);

  // Migration State (empty by default - never prefill demo records)
  const [rawJsonInput, setRawJsonInput] = useState(externalJsonPayload || '');
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationError, setMigrationError] = useState<string | null>(null);
  const [migrationResult, setMigrationResult] = useState<any>(null);

  const loadSyncStatus = useCallback(async () => {
    setIsLoadingStatus(true);
    try {
      const res = await clinicFetch('/api/sync/status');
      const data = await res.json();
      if (res.ok && data) {
        setSyncStatus(data);
        setTargetUrlInput(data.targetUrl || '');
        setAutoSyncInput(Boolean(data.autoSyncEnabled));
      }
    } catch {
      // Non-fatal
    } finally {
      setIsLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    loadSyncStatus();
  }, [loadSyncStatus]);

  useEffect(() => {
    if (externalJsonPayload) {
      setRawJsonInput(externalJsonPayload);
      setActiveTab('migration');
    }
  }, [externalJsonPayload]);

  const handleSaveSyncConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    setConfigToast(null);
    try {
      const res = await clinicFetch('/api/sync/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl: targetUrlInput.trim(),
          autoSyncEnabled: autoSyncInput,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setConfigToast({
          type: 'error',
          text: data.error || `ذخیره تنظیمات ناموفق بود (کد ${res.status}).`,
        });
      } else {
        setConfigToast({
          type: 'success',
          text: data.message || 'تنظیمات همگام‌سازی ابری ذخیره شد.',
        });
        await loadSyncStatus();
      }
    } catch (err: any) {
      setConfigToast({
        type: 'error',
        text: `خطای شبکه در ذخیره تنظیمات: ${err?.message || 'نامشخص'}`,
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleRunSync = async () => {
    setIsSyncing(true);
    setSyncResultBanner(null);
    try {
      const res = await clinicFetch('/api/sync/trigger', { method: 'POST' });
      const data = await res.json();
      await loadSyncStatus();

      if (res.status !== 200 || !data.success) {
        setSyncResultBanner({
          type: 'error',
          message: data.error || `همگام‌سازی ابری ناموفق بود (HTTP ${res.status}).`,
          diagnostics: data.diagnostics || { httpStatus: res.status },
        });
        return;
      }

      onTriggerSyncNow();
      setSyncResultBanner({
        type: 'success',
        message: `${data.message || 'همگام‌سازی واقعی با پورتال مقصد انجام شد.'}${
          data.batchId ? ` (شناسه دسته: ${data.batchId})` : ''
        }`,
      });
    } catch (err: any) {
      setSyncResultBanner({
        type: 'error',
        message: `خطا در برقراری ارتباط با سرور برای اجرای همگام‌سازی: ${err?.message || 'Network Error'}`,
        diagnostics: {
          stage: 'client_request',
          errorCode: err?.name || 'FETCH_ERROR',
          reason: err?.message || 'ارتباط با API داخلی سرور برقرار نشد.',
        },
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleProcessMigration = async () => {
    setMigrationError(null);
    setMigrationResult(null);

    if (!rawJsonInput.trim()) {
      setMigrationError('لطفاً ابتدا داده‌های JSON واقعی استخراج‌شده را در کادر بالا وارد نمایید.');
      return;
    }

    let parsed: any = [];
    try {
      parsed = JSON.parse(rawJsonInput);
    } catch {
      setMigrationError('فرمت JSON وارد شده معتبر نمی‌باشد.');
      return;
    }

    setIsMigrating(true);
    try {
      const res = await clinicFetch('/api/migration/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawData: parsed }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMigrationError(data.error || `خطا در پردازش پالایش داده‌ها (HTTP ${res.status}).`);
      } else {
        setMigrationResult(data);
      }
    } catch (err: any) {
      setMigrationError(`خطا در ارتباط با سرویس پالایش داده‌ها: ${err?.message || 'Network Error'}`);
    } finally {
      setIsMigrating(false);
    }
  };

  const handleCommitToDatabase = async () => {
    setCommitErrorToast(null);
    setCommitSuccessToast(null);
    if (!migrationResult || !migrationResult.cleansedSample || migrationResult.cleansedSample.length === 0) {
      setCommitErrorToast('هیچ رکوردی برای انتقال نهایی یافت نشد.');
      return;
    }
    setIsCommitting(true);
    try {
      const res = await apiClient.commitMigrationData(migrationResult.cleansedSample);
      if (res.success) {
        setCommitSuccessToast(res.message);
        if (onMigrationCommitted) {
          onMigrationCommitted();
        }
      } else {
        setCommitErrorToast('خطا در ثبت داده‌ها: ' + (res.message || 'نامشخص'));
      }
    } catch (e: any) {
      setCommitErrorToast(`خطا در اتصال به سرور جهت ذخیره پایگاه‌داده: ${e?.message || 'نامشخص'}`);
    } finally {
      setIsCommitting(false);
    }
  };

  const effectiveQueue = syncStatus?.queue && syncStatus.queue.length >= 0 ? syncStatus.queue : syncQueue;
  const previewPet = pets[0];
  const latestVisit = previewPet
    ? visits.find((v) => v.petId === previewPet.id) || visits[0]
    : visits[0];

  return (
    <div id="tab-cloud-migration" className="space-y-6 animate-fadeIn pb-12">
      {/* Top Controls & Sub-tabs */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
            <CloudUpload className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">همگام‌سازی ابری، پورتال سرپرستان و پالایش داده</h2>
            <p className="text-xs text-slate-500">ارسال واقعی داده‌ها به پورتال مقصد و انتقال سوابق قدیمی بدون داده‌های نمایشی</p>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs flex-wrap">
          <button
            onClick={() => setActiveTab('sync')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'sync' ? 'bg-white text-sky-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            همگام‌سازی ابری LAN ↔ Cloud
          </button>
          <button
            onClick={() => setActiveTab('portal_preview')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'portal_preview' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            نمای پورتال سرپرستان
          </button>
          <button
            onClick={() => setActiveTab('migration')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'migration' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            پالایش و مهاجرت داده قدیمی
          </button>
          <button
            onClick={() => setActiveTab('deployment_topology')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'deployment_topology' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            سوئیچ استقرار ۳ گانه (LAN / VPS / Cloud)
          </button>
        </div>
      </div>

      {/* Sync Result Banner (Success OR Detailed Error Diagnostics) */}
      {syncResultBanner && (
        <div
          role={syncResultBanner.type === 'error' ? 'alert' : 'status'}
          className={`p-4 rounded-2xl border text-xs space-y-2 animate-fadeIn shadow-xs ${
            syncResultBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-start gap-2.5 font-bold">
            {syncResultBanner.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 space-y-1">
              <div>{syncResultBanner.message}</div>
              {syncResultBanner.diagnostics && (
                <div className="mt-2 bg-white/80 border border-rose-200 rounded-xl p-3 font-normal text-[11px] space-y-1">
                  <div className="font-bold text-rose-900 mb-1">جزئیات فنی و عارضه‌یابی خطا:</div>
                  {syncResultBanner.diagnostics.stage && (
                    <div>
                      <span className="text-slate-500">مرحله: </span>
                      <span className="font-mono font-bold">{syncResultBanner.diagnostics.stage}</span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.errorCode && (
                    <div>
                      <span className="text-slate-500">کد خطا: </span>
                      <span className="font-mono font-bold text-rose-700">{syncResultBanner.diagnostics.errorCode}</span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.httpStatus !== undefined && syncResultBanner.diagnostics.httpStatus !== null && (
                    <div>
                      <span className="text-slate-500">کد وضعیت HTTP: </span>
                      <span className="font-mono font-bold">{syncResultBanner.diagnostics.httpStatus}</span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.batchId && (
                    <div>
                      <span className="text-slate-500">شناسه یکتای دسته (batch_id): </span>
                      <span className="font-mono font-bold">{syncResultBanner.diagnostics.batchId}</span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.attempts !== undefined && (
                    <div>
                      <span className="text-slate-500">تعداد تلاش‌ها و Backoff نمایی: </span>
                      <span className="font-mono font-bold">
                        {syncResultBanner.diagnostics.attempts} تلاش
                        {syncResultBanner.diagnostics.backoffAppliedMs?.length
                          ? ` (${syncResultBanner.diagnostics.backoffAppliedMs.join('ms -> ')}ms)`
                          : ''}
                      </span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.nextRetryAt && (
                    <div>
                      <span className="text-slate-500">زمان تلاش مجدد (Backoff): </span>
                      <span className="font-mono">
                        {new Date(syncResultBanner.diagnostics.nextRetryAt).toLocaleString('fa-IR')}
                      </span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.statusProbeHttpStatus !== undefined && (
                    <div>
                      <span className="text-slate-500">کد وضعیت تست GET /v1/status: </span>
                      <span className="font-mono font-bold">
                        {syncResultBanner.diagnostics.statusProbeHttpStatus ?? 'خطای شبکه'}
                      </span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.targetUrl && (
                    <div dir="ltr" className="text-right">
                      <span className="text-slate-500">Target URL: </span>
                      <span className="font-mono">{syncResultBanner.diagnostics.targetUrl}</span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.reason && (
                    <div>
                      <span className="text-slate-500">علت دقیق: </span>
                      <span>{syncResultBanner.diagnostics.reason}</span>
                    </div>
                  )}
                  {syncResultBanner.diagnostics.hint && (
                    <div className="text-amber-800 font-bold pt-1">
                      راهنما: {syncResultBanner.diagnostics.hint}
                    </div>
                  )}
                  {syncResultBanner.diagnostics.responseSnippet && (
                    <pre className="bg-slate-900 text-rose-200 p-2 rounded-lg font-mono text-[10px] overflow-x-auto" dir="ltr">
                      {syncResultBanner.diagnostics.responseSnippet}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: Cloud Sync & Queue */}
      {activeTab === 'sync' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-sky-900 to-indigo-950 text-white rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 bg-sky-500/20 text-sky-300 border border-sky-400/30 px-3 py-1 rounded-full text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>همگام‌سازی واقعی (GET /v1/status & POST /v1/push)</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    syncStatus?.isOnline
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : syncStatus?.isConfigured
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      syncStatus?.isOnline
                        ? 'bg-emerald-400'
                        : syncStatus?.isConfigured
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                    }`}
                  />
                  {syncStatus?.isOnline
                    ? 'متصل و تایید شده (HTTP 200)'
                    : syncStatus?.isConfigured
                    ? 'تنظیم شده (تایید نشده / خطا)'
                    : 'پیکربندی نشده (آفلاین)'}
                </span>
              </div>
              <h3 className="text-xl font-black text-white">ارسال واقعی داده‌های کلینیک به سرور ابری</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                هر بار همگام‌سازی یک بسته یکتا و پایدار با شناسه دستگاه و داده‌های واقعی به مسیر /v1/push ارسال می‌کند و وضعیت کل از /v1/status خوانده می‌شود.
              </p>
              {syncStatus?.lastSyncTime && (
                <div className="text-[11px] text-slate-300 flex items-center gap-1.5 font-mono">
                  <Clock className="w-3.5 h-3.5 text-sky-300" />
                  <span>آخرین همگام‌سازی موفق: {new Date(syncStatus.lastSyncTime).toLocaleString('fa-IR')}</span>
                </div>
              )}
              {!syncStatus?.isOnline && syncStatus?.lastError && (
                <div className="text-[11px] text-rose-200 bg-rose-950/50 border border-rose-500/30 rounded-xl px-3 py-1.5">
                  آخرین خطا: {syncStatus.lastError}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={loadSyncStatus}
                disabled={isLoadingStatus}
                className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white px-4 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 border border-slate-600 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStatus ? 'animate-spin' : ''}`} />
                <span>بررسی /v1/status</span>
              </button>
              <button
                onClick={handleRunSync}
                disabled={isSyncing}
                className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 px-6 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'در حال ارسال به /v1/push...' : 'همگام‌سازی دستی فوری'}</span>
              </button>
            </div>
          </div>

          {/* Live Remote Status Summary from GET /v1/status */}
          {syncStatus?.remoteStatus && (
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[11px] text-slate-500 block">تعداد دسته‌های ثبت‌شده ابری</span>
                <span className="text-base font-black text-slate-900 font-mono">
                  {syncStatus.remoteStatus.batches ?? 0}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[11px] text-slate-500 block">مجموع رکوردهای دریافتی سرور</span>
                <span className="text-base font-black text-emerald-700 font-mono">
                  {syncStatus.remoteStatus.records ?? 0}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[11px] text-slate-500 block">شناسه دستگاه (device_id)</span>
                <span className="text-xs font-bold text-slate-800 font-mono" dir="ltr">
                  {syncStatus.deviceId || syncStatus.remoteStatus.device_id || 'نامشخص'}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[11px] text-slate-500 block">آخرین batch_id تاییدشده</span>
                <span className="text-[11px] font-bold text-sky-800 font-mono break-all" dir="ltr">
                  {syncStatus.remoteStatus.last_batch?.batch_id || 'ثبت نشده'}
                </span>
              </div>
            </div>
          )}

          {/* Endpoint Configuration Card (No client-side API key input; server env enforced) */}
          <form onSubmit={handleSaveSyncConfig} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-sky-700" />
                <h4 className="text-xs font-black text-slate-900">تنظیمات نشانی سرور مقصد همگام‌سازی ابری</h4>
              </div>
              <span className="text-[11px] text-slate-600 font-mono">
                {syncStatus?.hasApiKey
                  ? 'CLOUD_SYNC_API_KEY: تنظیم شده در متغیر محیطی سرور'
                  : 'CLOUD_SYNC_API_KEY: در متغیر محیطی سرور تنظیم نشده'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">نشانی پایه سرویس همگام‌سازی (CLOUD_SYNC_ENDPOINT):</label>
                <input
                  type="url"
                  dir="ltr"
                  value={targetUrlInput}
                  onChange={(e) => setTargetUrlInput(e.target.value)}
                  placeholder="https://mehreganpetclinic.ir/cloud-sync"
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-mono text-xs outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-center gap-1">
                <div className="font-bold text-slate-700">وضعیت کلید امنیتی و شناسه سرور:</div>
                <div className="text-[11px] text-slate-500">
                  کلید احراز هویت منحصراً از متغیر محیطی سمت سرور خوانده می‌شود و هرگز در مرورگر نگهداری یا ویرایش نمی‌شود.
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncInput}
                  onChange={(e) => setAutoSyncInput(e.target.checked)}
                  className="rounded text-sky-600"
                />
                <span>تلاش دوره‌ای خودکار در صورت پیکربندی نشانی معتبر</span>
              </label>

              <button
                type="submit"
                disabled={isSavingConfig}
                className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-black px-5 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer self-end sm:self-auto"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingConfig ? 'در حال ذخیره...' : 'ذخیره تنظیمات همگام‌سازی'}</span>
              </button>
            </div>

            {configToast && (
              <div
                className={`p-3 rounded-xl text-xs font-bold border ${
                  configToast.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {configToast.text}
              </div>
            )}
          </form>

          {/* Sync Queue Table */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-slate-900">صف داده‌های محلی جهت ارسال به سرور ابری:</h4>
              <span className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-xl font-mono">
                {effectiveQueue.length} رکورد در صف
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">نوع رکورد</th>
                    <th className="p-3">شناسه رکورد</th>
                    <th className="p-3">زمان ثبت</th>
                    <th className="p-3">وضعیت همگام‌سازی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {effectiveQueue.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-slate-400">
                        هیچ رکورد معلقی در صف ارسال ابری قرار ندارد.
                      </td>
                    </tr>
                  ) : (
                    effectiveQueue.map((item) => (
                      <tr key={item.id}>
                        <td className="p-3 font-bold text-slate-800">{item.recordType}</td>
                        <td className="p-3 font-mono text-slate-600">{item.recordId}</td>
                        <td className="p-3 font-mono text-slate-500">{item.createdAt}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              item.status === 'synced'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {item.status === 'synced' ? 'ارسال و تایید شده' : 'در انتظار ارسال'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Owner Cloud Portal View (Real data + honest connection state) */}
      {activeTab === 'portal_preview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="text-sm font-black text-slate-900">نمای پورتال سرپرست حیوان (داده‌های واقعی ثبت‌شده):</h4>
                <p className="text-xs text-slate-500">نمایش دقیق آخرین رکورد واقعی پرونده و ویزیت بدون مقادیر پیش‌فرض ساختگی</p>
              </div>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-xl ${
                  syncStatus?.isOnline
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {syncStatus?.isOnline ? 'پورتال ابری متصل است' : 'پورتال ابری متصل نیست (آفلاین)'}
              </span>
            </div>

            {!previewPet ? (
              <div className="p-8 text-center rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                هنوز هیچ پرونده واقعی بیماری در پایگاه‌داده ثبت نشده است تا در پورتال نمایش داده شود.
              </div>
            ) : (
              <div className="max-w-md mx-auto bg-slate-900 text-white rounded-3xl p-6 shadow-2xl border-4 border-slate-800 space-y-4 font-sans">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                      🐾
                    </div>
                    <span className="font-bold text-xs">پورتال کلینیک مهرگان</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {syncStatus?.isOnline ? 'همگام شده' : 'ذخیره محلی'}
                  </span>
                </div>

                {/* Pet Card */}
                <div className="bg-slate-800/80 rounded-2xl p-4 space-y-3 border border-slate-700">
                  <div className="flex items-center gap-3">
                    {previewPet.photoUrl ? (
                      <img
                        src={previewPet.photoUrl}
                        alt={previewPet.name}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-600"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-slate-700 flex items-center justify-center text-lg font-black text-slate-300 border border-slate-600">
                        {previewPet.name?.slice(0, 1) || 'پ'}
                      </div>
                    )}
                    <div>
                      <h5 className="font-black text-base text-white">{previewPet.name}</h5>
                      <div className="text-xs text-slate-400">
                        {previewPet.species} • {previewPet.breed || 'نژاد نامشخص'}
                      </div>
                      <div className="text-[11px] text-emerald-400 font-mono mt-0.5">
                        میکروچیپ: {previewPet.microchipNumber || 'ثبت نشده'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-700">
                    <div className="bg-slate-900 p-2.5 rounded-xl">
                      <span className="text-[10px] text-slate-400">واکسن بعدی:</span>
                      <div className="font-bold text-amber-400 mt-0.5">{previewPet.nextVaccineDate || 'ثبت نشده'}</div>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-xl">
                      <span className="text-[10px] text-slate-400">انگل‌تراپی:</span>
                      <div className="font-bold text-emerald-400 mt-0.5">{previewPet.nextParasiteDate || 'ثبت نشده'}</div>
                    </div>
                  </div>
                </div>

                {/* Recent Visit from real visits array */}
                <div className="bg-slate-800/50 rounded-2xl p-3 text-xs space-y-1">
                  <div className="text-slate-400 text-[10px]">آخرین ویزیت ثبت‌شده در پرونده:</div>
                  {latestVisit ? (
                    <>
                      <div className="font-bold text-slate-200">{latestVisit.diagnosis || latestVisit.chiefComplaint}</div>
                      <div className="text-[10px] text-slate-400">
                        پزشک معالج: {latestVisit.vetName || 'ثبت نشده'} • تاریخ: {latestVisit.date || 'ثبت نشده'}
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] text-slate-400">هنوز ویزیتی برای این بیمار ثبت نشده است.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Data Migration & Cleansing */}
      {activeTab === 'migration' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="space-y-1">
            <h4 className="text-base font-black text-slate-900">
              ماژول پالایش و انتقال داده‌ها از خروجی نرم‌افزارهای قدیمی (Legacy Migration)
            </h4>
            <p className="text-xs text-slate-500">
              محتوای JSON واقعی استخراج‌شده از دیتابیس قدیمی را در کادر زیر وارد کنید تا یکسان‌سازی شماره تماس و حذف تکرارها انجام شود.
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700">
              اطلاعات خروجی واقعی نرم‌افزار قبلی (آرایه JSON):
            </label>
            <textarea
              rows={8}
              dir="ltr"
              value={rawJsonInput}
              onChange={(e) => setRawJsonInput(e.target.value)}
              placeholder='[{"petName": "...", "species": "سگ", "breed": "...", "owner": "...", "phone": "09..."}]'
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 font-mono text-xs text-emerald-300 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {migrationError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl flex items-center gap-2 text-xs font-bold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{migrationError}</span>
            </div>
          )}

          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-xs text-slate-500">
              الگوریتم پالایش: یکسان‌سازی پیش‌شماره‌های ۹۸+ به ۰۹، بررسی تشابه نام پت و سرپرست.
            </span>

            <button
              onClick={handleProcessMigration}
              disabled={isMigrating}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black text-xs px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {isMigrating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>شروع پالایش و تطبیق داده‌ها</span>
            </button>
          </div>

          {/* Migration Output Summary */}
          {migrationResult && (
            <div className="p-5 bg-purple-50 border border-purple-200 rounded-2xl space-y-3 animate-fadeIn text-xs">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-purple-950 font-black">
                  <CheckCircle2 className="w-5 h-5 text-purple-600" />
                  <span>{migrationResult.message}</span>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  <span className="bg-purple-200 text-purple-900 px-2.5 py-1 rounded-lg">
                    تعداد رکوردهای معتبر: {migrationResult.cleansedCount}
                  </span>
                  <span className="bg-rose-100 text-rose-800 px-2.5 py-1 rounded-lg">
                    رکوردهای تکراری حذف شده: {migrationResult.duplicatesRemoved}
                  </span>
                </div>
              </div>

              {/* Preview Table */}
              <div className="bg-white rounded-xl border border-purple-100 overflow-hidden mt-2">
                <table className="w-full text-right text-xs">
                  <thead className="bg-purple-100/60 text-purple-900 font-bold">
                    <tr>
                      <th className="p-2.5">نام پت</th>
                      <th className="p-2.5">گونه و نژاد</th>
                      <th className="p-2.5">سرپرست</th>
                      <th className="p-2.5">شماره موبایل استاندارد</th>
                      <th className="p-2.5">میکروچیپ اختصاصی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-100 font-medium text-slate-800">
                    {(migrationResult.cleansedSample || []).map((item: any) => (
                      <tr key={item.id}>
                        <td className="p-2.5 font-bold text-purple-900">{item.petName}</td>
                        <td className="p-2.5">{item.species} - {item.breed}</td>
                        <td className="p-2.5">{item.ownerName}</td>
                        <td className="p-2.5 font-mono">{item.ownerPhone}</td>
                        <td className="p-2.5 font-mono text-slate-500">{item.microchip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Commit Action Button */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-purple-200/60">
                <div className="text-[11px] text-purple-900 font-medium">
                  پس از بررسی و تایید ساختار، پرونده‌های استخراج شده را مستقیماً در پایگاه داده ثبت کنید.
                </div>
                <button
                  onClick={handleCommitToDatabase}
                  disabled={isCommitting}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  {isCommitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                  <span>تأیید نهایی و وارد کردن به دیتابیس کلینیک</span>
                </button>
              </div>

              {commitSuccessToast && (
                <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold rounded-xl flex items-center gap-2 animate-fadeIn text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{commitSuccessToast}</span>
                </div>
              )}
              {commitErrorToast && (
                <div className="p-3 bg-rose-100 border border-rose-300 text-rose-900 font-bold rounded-xl flex items-center gap-2 animate-fadeIn text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{commitErrorToast}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: 3-Mode Deployment Topology Switcher */}
      {activeTab === 'deployment_topology' && (
        <DeploymentTopologySwitcher />
      )}
    </div>
  );
};
