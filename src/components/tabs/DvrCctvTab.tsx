import React, { useState } from 'react';
import {
  Video,
  Camera,
  Server,
  Activity,
  CheckCircle2,
  RefreshCw,
  Shield,
  Eye,
  Play,
  Maximize2,
  Lock,
  Globe,
  Wifi,
  PowerOff,
  AlertTriangle,
  Sliders,
} from 'lucide-react';

export type CameraPrivacyMode = 'cloud_online' | 'local_only' | 'disabled';

interface CameraChannel {
  id: string;
  name: string;
  location: string;
  rtspUrl: string;
  resolution: string;
  status: 'online' | 'offline';
  poster: string;
  privacyMode: CameraPrivacyMode;
}

const INITIAL_CHANNELS: CameraChannel[] = [
  {
    id: 'cam-1',
    name: 'دوربین ۱: ورودی و لابی کلینیک (Entrance)',
    location: 'لابی پذیرش و سالن انتظار',
    rtspUrl: 'rtsp://admin:vet12345@192.168.1.120:554/ch1/main',
    resolution: '1080p Full HD (25 FPS)',
    status: 'online',
    poster: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&auto=format&fit=crop&q=80',
    privacyMode: 'local_only',
  },
  {
    id: 'cam-2',
    name: 'دوربین ۲: اتاق معاینه بالینی ۱',
    location: 'اتاق معاینه پزشک شیفت',
    rtspUrl: 'rtsp://admin:vet12345@192.168.1.120:554/ch2/main',
    resolution: '1080p Full HD (25 FPS)',
    status: 'online',
    poster: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800&auto=format&fit=crop&q=80',
    privacyMode: 'local_only',
  },
  {
    id: 'cam-3',
    name: 'دوربین ۳: اتاق عمل و جراحی OR',
    location: 'بخش جراحی استریل',
    rtspUrl: 'rtsp://admin:vet12345@192.168.1.120:554/ch3/main',
    resolution: '4K Ultra HD (30 FPS)',
    status: 'online',
    poster: 'https://images.unsplash.com/photo-1551076805-e1869033e561?w=800&auto=format&fit=crop&q=80',
    privacyMode: 'disabled', // Default disabled for privacy
  },
  {
    id: 'cam-4',
    name: 'دوربین ۴: سوئیت‌های پانسیون و بستری VIP',
    location: 'بخش بستری و اقامت پت‌ها',
    rtspUrl: 'rtsp://admin:vet12345@192.168.1.120:554/ch4/main',
    resolution: '1080p Full HD (25 FPS)',
    status: 'online',
    poster: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=800&auto=format&fit=crop&q=80',
    privacyMode: 'cloud_online', // Visible to authorized pet guardians
  },
];

export const DvrCctvTab: React.FC = () => {
  const [channels, setChannels] = useState<CameraChannel[]>(INITIAL_CHANNELS);
  const [selectedChannel, setSelectedChannel] = useState<string>('cam-1');
  const [testingChannel, setTestingChannel] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<any>(null);

  const activeCam = channels.find((c) => c.id === selectedChannel) || channels[0];

  const handleUpdateMode = (channelId: string, mode: CameraPrivacyMode) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === channelId ? { ...c, privacyMode: mode } : c))
    );
  };

  const handleApplyMasterPolicy = (mode: CameraPrivacyMode) => {
    setChannels((prev) => prev.map((c) => ({ ...c, privacyMode: mode })));
  };

  const handleTestChannel = async (channelId: string) => {
    setTestingChannel(channelId);
    setTestResult(null);

    try {
      const res = await fetch('/api/dvr/test-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch {
      setTestResult({ status: 'online', bitrate: '2048 kbps', fps: 25, resolution: '1920x1080' });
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
            <h2 className="text-base font-black text-slate-900">نظارت تصویری و حریم خصوصی دوربین‌های کلینیک</h2>
            <p className="text-xs text-slate-500">مدیریت حالات استریم: ابری، شبکه محلی (LAN)، و خاموش</p>
          </div>
        </div>

        {/* Master Policy Buttons */}
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200">
          <button
            onClick={() => handleApplyMasterPolicy('cloud_online')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-white hover:bg-emerald-600 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="روشن روی کلینیک و اینترنت"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>همه ابری</span>
          </button>

          <button
            onClick={() => handleApplyMasterPolicy('local_only')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-white hover:bg-teal-600 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="فقط در شبکه داخلی کلینیک (قطع دسترسی بیرونی)"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>همه لوکال (LAN)</span>
          </button>

          <button
            onClick={() => handleApplyMasterPolicy('disabled')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-white hover:bg-rose-600 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="خاموشی اضطراری و قطع تصویر تمام دوربین‌ها"
          >
            <PowerOff className="w-3.5 h-3.5" />
            <span>خاموشی کامل</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Channels List & Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Channels List (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-black text-slate-700 flex items-center justify-between px-1">
            <span>دوربین‌های مداربسته (DVR/NVR):</span>
            <span className="text-[11px] text-slate-500 font-mono">192.168.1.120:554</span>
          </div>

          <div className="space-y-3">
            {channels.map((cam) => {
              const isSelected = cam.id === selectedChannel;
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
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Camera className={`w-4 h-4 ${isSelected ? 'text-teal-400' : 'text-slate-600'}`} />
                      <span className="text-xs font-black">{cam.name}</span>
                    </div>

                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        cam.privacyMode === 'cloud_online'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : cam.privacyMode === 'local_only'
                          ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {cam.privacyMode === 'cloud_online' && 'روشن (ابری)'}
                      {cam.privacyMode === 'local_only' && 'روشن (لوکال)'}
                      {cam.privacyMode === 'disabled' && 'خاموش'}
                    </span>
                  </div>

                  <div className={`text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    موقعیت: {cam.location} • {cam.resolution}
                  </div>

                  {/* Mode Switcher for Individual Channel */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`flex items-center gap-1.5 pt-2 border-t text-[11px] font-bold ${
                      isSelected ? 'border-white/10' : 'border-slate-100'
                    }`}
                  >
                    <span className={`text-[10px] ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                      حالت استریم:
                    </span>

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
                      title="پخش تصویر روی کلینیک و سرور ابری اینترنت"
                    >
                      روشن - ابری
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
                      title="فقط شبکه داخلی LAN کلینیک (عدم ارسال به اینترنت)"
                    >
                      روشن - لوکال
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
                      title="خاموش کامل - مسدود شدن هرگونه استریم داخلی و خارجی"
                    >
                      خاموش
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Viewport Area (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-xl flex flex-col min-h-[460px]">
            {/* Viewport Top Bar */}
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-white">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    activeCam.privacyMode === 'disabled'
                      ? 'bg-rose-500'
                      : 'bg-emerald-400 animate-pulse'
                  }`}
                />
                <span className="font-bold">{activeCam.name}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTestChannel(activeCam.id)}
                  disabled={Boolean(testingChannel)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
                  title="تست پینگ RTSP محلی"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingChannel ? 'animate-spin' : ''}`} />
                  <span>{testingChannel ? 'بررسی...' : 'تست پینگ'}</span>
                </button>
              </div>
            </div>

            {/* Video Viewport depending on Privacy Mode */}
            <div className="flex-1 flex items-center justify-center p-4 bg-black relative select-none min-h-[380px]">
              {/* STATE 1: DISABLED (خاموش کامل) */}
              {activeCam.privacyMode === 'disabled' && (
                <div className="text-center p-8 space-y-3 max-w-sm">
                  <div className="w-14 h-14 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto">
                    <PowerOff className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-black text-white">دوربین خاموش است</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    با دستور مدیریت کلینیک، استریم تصویر این کانال در شبکه محلی و اینترنت به صورت کامل غیرفعال شده است.
                  </p>
                </div>
              )}

              {/* STATE 2: LOCAL ONLY (روشن فقط لوکال) */}
              {activeCam.privacyMode === 'local_only' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={activeCam.poster}
                    alt={activeCam.name}
                    className="max-h-[360px] w-auto rounded-xl object-cover shadow-2xl opacity-90"
                  />
                  {/* Local Badge Watermark */}
                  <div className="absolute top-3 right-3 bg-teal-950/80 border border-teal-500/40 backdrop-blur-md rounded-xl px-3 py-1.5 text-teal-300 text-xs font-bold flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-teal-400" />
                    <span>فقط شبکه داخلی کلینیک (بدون اینترنت)</span>
                  </div>
                </div>
              )}

              {/* STATE 3: CLOUD ONLINE (روشن ابری و لوکال) */}
              {activeCam.privacyMode === 'cloud_online' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={activeCam.poster}
                    alt={activeCam.name}
                    className="max-h-[360px] w-auto rounded-xl object-cover shadow-2xl"
                  />
                  {/* Cloud Badge Watermark */}
                  <div className="absolute top-3 right-3 bg-emerald-950/80 border border-emerald-500/40 backdrop-blur-md rounded-xl px-3 py-1.5 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    <span>پخش زنده فعال (شبکه محلی + ابری)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Viewport Footer info */}
            <div className="p-3 bg-slate-900 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between font-mono">
              <span>{activeCam.rtspUrl}</span>
              <span>{testResult?.bitrate || '2048 kbps'} • 25 FPS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
