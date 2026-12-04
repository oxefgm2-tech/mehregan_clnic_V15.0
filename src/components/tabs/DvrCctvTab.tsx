import React, { useState, useEffect, useCallback } from 'react';
import {
  Video,
  Camera,
  RefreshCw,
  Shield,
  Globe,
  Wifi,
  PowerOff,
  AlertTriangle,
  Save,
  Settings,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { clinicFetch } from '../../services/apiClient';

export type CameraPrivacyMode = 'cloud_online' | 'local_only' | 'disabled';

interface CameraChannel {
  id: string;
  name: string;
  location: string;
  rtspUrl: string;
  resolution?: string;
  status: 'tcp_reachable' | 'offline' | 'online';
  privacyMode: CameraPrivacyMode;
}

export const DvrCctvTab: React.FC = () => {
  const [channels, setChannels] = useState<CameraChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [serverIp, setServerIp] = useState<string>('');
  const [port, setPort] = useState<string>('554');
  const [protocol, setProtocol] = useState<string>('RTSP');
  const [dvrEnabled, setDvrEnabled] = useState<boolean>(false);
  const [testingChannel, setTestingChannel] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [configNotice, setConfigNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadDvrStatus = useCallback(async () => {
    try {
      const res = await clinicFetch('/api/dvr/status');
      const data = await res.json();
      if (res.ok && data) {
        setDvrEnabled(Boolean(data.enabled));
        setProtocol(data.protocol || 'RTSP');
        setServerIp(data.serverIp || '');
        setPort(String(data.port || 554));
        const loadedChannels: CameraChannel[] = Array.isArray(data.channels) ? data.channels : [];
        setChannels(loadedChannels);
        if (loadedChannels.length > 0) {
          setSelectedChannel((prev) => prev || loadedChannels[0].id);
        }
      }
    } catch {
      // Ignore transient load errors
    }
  }, []);

  useEffect(() => {
    loadDvrStatus();
  }, [loadDvrStatus]);

  const activeCam = channels.find((c) => c.id === selectedChannel) || channels[0] || null;

  const persistDvrConfig = async (nextChannels?: CameraChannel[], nextEnabled?: boolean) => {
    setIsSavingConfig(true);
    setConfigNotice(null);
    try {
      const res = await clinicFetch('/api/dvr/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: typeof nextEnabled === 'boolean' ? nextEnabled : dvrEnabled,
          protocol,
          serverIp: serverIp.trim(),
          port: Number(port) || 554,
          channels: nextChannels || channels,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setConfigNotice({ type: 'error', text: data.error || 'خطا در ذخیره تنظیمات DVR.' });
      } else {
        setConfigNotice({ type: 'success', text: data.message || 'تنظیمات DVR با موفقیت ذخیره شد.' });
        await loadDvrStatus();
      }
    } catch (err: any) {
      setConfigNotice({ type: 'error', text: `خطای شبکه در ذخیره تنظیمات DVR: ${err?.message || 'نامشخص'}` });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleUpdateMode = (channelId: string, mode: CameraPrivacyMode) => {
    const updated = channels.map((c) => (c.id === channelId ? { ...c, privacyMode: mode } : c));
    setChannels(updated);
    persistDvrConfig(updated);
  };

  const handleApplyMasterPolicy = (mode: CameraPrivacyMode) => {
    const updated = channels.map((c) => ({ ...c, privacyMode: mode }));
    setChannels(updated);
    persistDvrConfig(updated);
  };

  const handleUpdateChannelRtsp = (channelId: string, rtspUrl: string) => {
    setChannels((prev) => prev.map((c) => (c.id === channelId ? { ...c, rtspUrl } : c)));
  };

  const handleTestChannel = async (channelId: string) => {
    setTestingChannel(channelId);
    setTestResult(null);

    try {
      const res = await clinicFetch('/api/dvr/test-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId }),
      });
      const data = await res.json();
      setTestResult({ ...data, httpStatus: res.status });
      await loadDvrStatus();
    } catch (err: any) {
      setTestResult({
        success: false,
        status: 'offline',
        error: `خطا در ارتباط با سرور داخلی برای بررسی کانال DVR: ${err?.message || 'Network Error'}`,
      });
    } finally {
      setTestingChannel(null);
    }
  };

  return (
    <div id="tab-dvr-cctv" className="space-y-6 animate-fadeIn pb-12" dir="rtl">
      {/* Header & Global Master Policy */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 text-teal-400 flex items-center justify-center shadow-xs">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">نظارت تصویری و حریم خصوصی دوربین‌های کلینیک (DVR/NVR)</h2>
            <p className="text-xs text-slate-500">پیکربندی واقعی IP دستگاه، پورت RTSP و آزمون دسترس‌پذیری شبکه محلی</p>
          </div>
        </div>

        {/* Master Policy Buttons */}
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200">
          <button
            onClick={() => handleApplyMasterPolicy('cloud_online')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-white hover:bg-emerald-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>همه ابری</span>
          </button>

          <button
            onClick={() => handleApplyMasterPolicy('local_only')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-white hover:bg-teal-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>همه لوکال (LAN)</span>
          </button>

          <button
            onClick={() => handleApplyMasterPolicy('disabled')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-white hover:bg-rose-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <PowerOff className="w-3.5 h-3.5" />
            <span>خاموشی کامل</span>
          </button>
        </div>
      </div>

      {/* DVR Server Config Panel */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-xs font-black text-slate-900">
            <Settings className="w-4 h-4 text-teal-700" />
            <span>تنظیمات اتصال دستگاه DVR / NVR شبکه محلی</span>
          </div>
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              serverIp ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {serverIp ? `میزبان: ${serverIp}:${port}` : 'آدرس IP دستگاه DVR تنظیم نشده است'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">آدرس IP دستگاه DVR / NVR:</label>
            <input
              type="text"
              dir="ltr"
              value={serverIp}
              onChange={(e) => setServerIp(e.target.value)}
              placeholder="مثال: 192.168.1.120"
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-mono text-xs outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">پورت RTSP:</label>
            <input
              type="number"
              dir="ltr"
              value={port}
              onChange={(e) => setPort(e.target.value)}
              placeholder="554"
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-mono text-xs outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">پروتکل انتقال:</label>
            <select
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold outline-none"
            >
              <option value="RTSP">RTSP (Standard)</option>
              <option value="ONVIF">ONVIF</option>
              <option value="HLS_RELAY">HLS Relay</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => persistDvrConfig()}
              disabled={isSavingConfig}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavingConfig ? 'در حال ذخیره...' : 'ذخیره تنظیمات DVR'}</span>
            </button>
          </div>
        </div>

        {configNotice && (
          <div
            className={`p-3 rounded-xl text-xs font-bold border ${
              configNotice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {configNotice.text}
          </div>
        )}
      </div>

      {/* Main Grid: Channels List & Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Channels List (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-black text-slate-700 flex items-center justify-between px-1">
            <span>کانال‌های دوربین ثبت‌شده ({channels.length}):</span>
            <span className="text-[11px] text-slate-500 font-mono">
              {serverIp ? `${serverIp}:${port}` : 'بدون IP'}
            </span>
          </div>

          {channels.length === 0 ? (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 text-center text-xs text-slate-500">
              هیچ کانال دوربینی در تنظیمات سرور تعریف نشده است.
            </div>
          ) : (
            <div className="space-y-3">
              {channels.map((cam) => {
                const isSelected = cam.id === activeCam?.id;
                const isReachable = cam.status === 'tcp_reachable' || cam.status === 'online';
                return (
                  <div
                    key={cam.id}
                    onClick={() => setSelectedChannel(cam.id)}
                    className={`p-4 rounded-3xl border transition-all cursor-pointer space-y-3 ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Camera className={`w-4 h-4 ${isSelected ? 'text-teal-400' : 'text-slate-600'}`} />
                        <span className="text-xs font-black">{cam.name}</span>
                      </div>

                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          isReachable
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {isReachable ? 'پورت TCP در دسترس' : 'آفلاین / متصل نیست'}
                      </span>
                    </div>

                    <div className={`text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      موقعیت: {cam.location} • سیاست دسترسی:{' '}
                      {cam.privacyMode === 'cloud_online'
                        ? 'ابری و لوکال'
                        : cam.privacyMode === 'local_only'
                        ? 'فقط LAN'
                        : 'خاموش'}
                    </div>

                    {/* Mode Switcher for Individual Channel */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={`flex items-center gap-1.5 pt-2 border-t text-[11px] font-bold flex-wrap ${
                        isSelected ? 'border-white/10' : 'border-slate-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleUpdateMode(cam.id, 'cloud_online')}
                        className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                          cam.privacyMode === 'cloud_online'
                            ? 'bg-emerald-600 text-white font-black'
                            : isSelected
                            ? 'bg-white/10 text-slate-300 hover:bg-white/20'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        ابری
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateMode(cam.id, 'local_only')}
                        className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                          cam.privacyMode === 'local_only'
                            ? 'bg-teal-600 text-white font-black'
                            : isSelected
                            ? 'bg-white/10 text-slate-300 hover:bg-white/20'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        فقط لوکال
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateMode(cam.id, 'disabled')}
                        className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                          cam.privacyMode === 'disabled'
                            ? 'bg-rose-600 text-white font-black'
                            : isSelected
                            ? 'bg-white/10 text-slate-300 hover:bg-white/20'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        خاموش
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Viewport Area (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {activeCam && (
            <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-xl flex flex-col min-h-[420px]">
              {/* Viewport Top Bar */}
              <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-white">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      activeCam.status === 'tcp_reachable' ? 'bg-emerald-400' : 'bg-rose-500'
                    }`}
                  />
                  <span className="font-bold">{activeCam.name}</span>
                </div>

                <button
                  onClick={() => handleTestChannel(activeCam.id)}
                  disabled={Boolean(testingChannel)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingChannel ? 'animate-spin' : ''}`} />
                  <span>{testingChannel ? 'در حال بررسی TCP...' : 'آزمون واقعی اتصال کانال'}</span>
                </button>
              </div>

              {/* Honest Stream / Connectivity State */}
              <div className="flex-1 flex flex-col items-center justify-center p-6 bg-black text-center space-y-4 min-h-[300px]">
                {activeCam.privacyMode === 'disabled' ? (
                  <div className="space-y-3 max-w-sm">
                    <div className="w-14 h-14 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto">
                      <PowerOff className="w-7 h-7" />
                    </div>
                    <h3 className="text-sm font-black text-white">دوربین خاموش است</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      دسترسی استریم این کانال مطابق سیاست حریم خصوصی غیرفعال شده است.
                    </p>
                  </div>
                ) : activeCam.status === 'tcp_reachable' ? (
                  <div className="space-y-3 max-w-md">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-sm font-black text-white">پورت دستگاه DVR در دسترس است</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      پاسخ TCP از دستگاه DVR تایید شد. برای نمایش تصویر زنده درون مرورگر، اتصال سرویس رله RTSP-به-WebRTC/HLS در شبکه محلی مورد نیاز است (تصویر نمایشی بارگذاری نمی‌شود).
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-w-md">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 text-amber-400 flex items-center justify-center mx-auto">
                      <AlertTriangle className="w-7 h-7" />
                    </div>
                    <h3 className="text-sm font-black text-white">استریم زنده متصل نیست (آفلاین)</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      آدرس IP دستگاه DVR یا لینک RTSP این کانال تنظیم نشده یا دستگاه در شبکه محلی کلینیک در دسترس نیست. پس از ثبت آدرس معتبر، دکمه «آزمون واقعی اتصال کانال» را بزنید.
                    </p>
                  </div>
                )}

                <div className="w-full max-w-md pt-2">
                  <label className="block text-[11px] text-slate-400 mb-1 text-right">آدرس RTSP کانال:</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={activeCam.rtspUrl || ''}
                      onChange={(e) => handleUpdateChannelRtsp(activeCam.id, e.target.value)}
                      placeholder="rtsp://user:pass@192.168.1.120:554/ch1/main"
                      className="flex-1 p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-mono text-[11px] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => persistDvrConfig()}
                      className="px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      ذخیره
                    </button>
                  </div>
                </div>
              </div>

              {/* Real Probe Result Panel */}
              {testResult && (
                <div
                  className={`p-3.5 border-t text-xs space-y-1 ${
                    testResult.success
                      ? 'bg-emerald-950/60 border-emerald-800 text-emerald-200'
                      : 'bg-rose-950/60 border-rose-800 text-rose-200'
                  }`}
                >
                  <div className="font-bold flex items-center gap-2">
                    {testResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <span>{testResult.message || testResult.error}</span>
                  </div>
                  {testResult.diagnostics && (
                    <div className="font-mono text-[11px] text-slate-300 pr-6">
                      stage={testResult.diagnostics.stage} | code={testResult.diagnostics.errorCode || 'OK'}
                      {testResult.diagnostics.host ? ` | ${testResult.diagnostics.host}:${testResult.diagnostics.port}` : ''}
                    </div>
                  )}
                </div>
              )}

              {/* Viewport Footer info */}
              <div className="p-3 bg-slate-900 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between font-mono">
                <span>{activeCam.rtspUrl || 'نشانی RTSP ثبت نشده'}</span>
                <span>
                  {testResult?.latencyMs ? `${testResult.latencyMs}ms TCP` : activeCam.status === 'tcp_reachable' ? 'TCP Reachable' : 'Offline'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
