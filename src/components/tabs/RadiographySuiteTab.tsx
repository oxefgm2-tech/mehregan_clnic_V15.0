import React, { useState, useRef } from 'react';
import {
  Film,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Share2,
  Sliders,
  Eye,
  CheckCircle2,
  Copy,
  Ruler,
  Maximize2,
  Sparkles,
  Layers,
  FileCheck,
  RefreshCw,
  ChevronRight,
  Sun,
  Contrast,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { Pet } from '../../types';
import { CollapsibleCard } from '../common/CollapsibleCard';

interface RadiographySuiteTabProps {
  pets?: Pet[];
  onOpenViewer?: (caseId: string) => void;
}

interface RadiographyCase {
  id: string;
  petName: string;
  petSpecies: string;
  petBreed: string;
  ownerName: string;
  date: string;
  bodyPart: string;
  projection: string;
  findings: string;
  status: 'normal' | 'fracture' | 'inconclusive' | 'cardiac_enlargement';
  imageUrl: string;
  dcmFileName: string;
}

const SAMPLE_CASES: RadiographyCase[] = [
  {
    id: 'rad-case-01',
    petName: 'تدی',
    petSpecies: 'سگ',
    petBreed: 'شیتزو تریر',
    ownerName: 'خانم شایسته',
    date: '۱۴۰۴/۰۶/۱۸',
    bodyPart: 'قفسه سینه و ریه (Thorax)',
    projection: 'Lateral (نمای جانبی)',
    findings: 'الگوی برونکوواسکولار ملایم در لوب‌های دیافراگماتیک ریه، اندازه قلب و سایه کاردیاک در محدوده VHS طبیعی (۹.۴)',
    status: 'normal',
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=1200&auto=format&fit=crop&q=80',
    dcmFileName: 'teddy_thorax_lat_01.dcm',
  },
  {
    id: 'rad-case-02',
    petName: 'مکس',
    petSpecies: 'سگ',
    petBreed: 'ژرمن شپرد',
    ownerName: 'آقای داوودی',
    date: '۱۴۰۴/۰۶/۱۷',
    bodyPart: 'لگن و مفاصل ران (Pelvis VD)',
    projection: 'Ventrodorsal (خلفی-شکمی)',
    findings: 'بررسی دیسپلازی مفاصل لگنی هیپ، زاویه نوربرگ در محدوده ۱۰۵ درجه و سازگار با استانداردهای ارتوپدی نژادی',
    status: 'normal',
    imageUrl: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=1200&auto=format&fit=crop&q=80',
    dcmFileName: 'max_pelvis_vd_02.dcm',
  },
  {
    id: 'rad-case-03',
    petName: 'لوسی',
    petSpecies: 'گربه',
    petBreed: 'بریتیش',
    ownerName: 'آقای رضوانی',
    date: '۱۴۰۴/۰۶/۱۵',
    bodyPart: 'دست راست و رادیوس (Forelimb)',
    projection: 'AP / Lateral',
    findings: 'شکستگی خط مویی غیرجابجا در یک‌سوم میانی استخوان رادیوس، فاقد عارضه مفصلی، نیازمند آتل‌بندی سبک',
    status: 'fracture',
    imageUrl: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=1200&auto=format&fit=crop&q=80',
    dcmFileName: 'lucy_forelimb_fx_03.dcm',
  },
  {
    id: 'rad-case-04',
    petName: 'بلفی',
    petSpecies: 'سگ',
    petBreed: 'پامرانین',
    ownerName: 'خانم بهرامی',
    date: '۱۴۰۴/۰۶/۱۲',
    bodyPart: 'ستون مهره‌ها (Thoracolumbar Spine)',
    projection: 'Lateral Extended',
    findings: 'تحدب خفیف در مهره‌های T11-T13 بدون کاهش ارتفاع دیسک بین‌مهره‌ای یا کلسیفیکاسیون قابل توجه',
    status: 'normal',
    imageUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=1200&auto=format&fit=crop&q=80',
    dcmFileName: 'belfy_spine_t12_04.dcm',
  },
];

export const RadiographySuiteTab: React.FC<RadiographySuiteTabProps> = ({ pets = [] }) => {
  // Mode: 'simple' (رستر و مرور سریع) vs 'specialized' (پردازش تعاملی DICOM)
  const [activeMode, setActiveMode] = useState<'simple' | 'specialized'>('simple');
  const [selectedCaseId, setSelectedCaseId] = useState<string>(SAMPLE_CASES[0].id);

  // Simple View state
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Specialized View Interactive Parameters
  const [brightness, setBrightness] = useState(100); // 0% to 200%
  const [contrast, setContrast] = useState(100); // 0% to 200%
  const [gamma, setGamma] = useState(1.0); // 0.4 to 2.2
  const [isInverted, setIsInverted] = useState(false);
  const [isEdgeSharpen, setIsEdgeSharpen] = useState(false);
  const [windowPreset, setWindowPreset] = useState<'default' | 'bone' | 'soft_tissue' | 'lung'>('default');

  // Interactive Ruler
  const [isRulerActive, setIsRulerActive] = useState(false);
  const [measuredLengthMm, setMeasuredLengthMm] = useState<number | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const activeCase = SAMPLE_CASES.find((c) => c.id === selectedCaseId) || SAMPLE_CASES[0];

  // Presets
  const applyPreset = (preset: 'default' | 'bone' | 'soft_tissue' | 'lung') => {
    setWindowPreset(preset);
    if (preset === 'default') {
      setBrightness(100);
      setContrast(100);
      setGamma(1.0);
      setIsInverted(false);
      setIsEdgeSharpen(false);
    } else if (preset === 'bone') {
      setBrightness(115);
      setContrast(145);
      setGamma(0.85);
      setIsEdgeSharpen(true);
    } else if (preset === 'soft_tissue') {
      setBrightness(90);
      setContrast(120);
      setGamma(1.25);
      setIsEdgeSharpen(false);
    } else if (preset === 'lung') {
      setBrightness(130);
      setContrast(160);
      setGamma(0.75);
      setIsEdgeSharpen(false);
    }
  };

  const handleShareLink = () => {
    const link = `${window.location.origin}/guardian-portal?case=${activeCase.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleDownloadRaster = () => {
    const a = document.createElement('a');
    a.href = activeCase.imageUrl;
    a.download = `xray-${activeCase.petName}-${activeCase.id}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div id="tab-radiography-suite" className="space-y-6 animate-fadeIn pb-12" dir="rtl">
      {/* Header & Mode Switcher */}
      <div className="bg-[#2D3A27] text-white p-5 rounded-3xl border border-[#4A6741] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/15 text-[#D4E0CD] flex items-center justify-center shadow-xs">
            <Film className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-white">رادیولوژی و گرافی دیجیتال کلینیک مهرگان</h2>
            <p className="text-xs text-[#D4E0CD]">مشاهده و تحلیل گرافی‌های تشخیصی متصل به ایستگاه NCase3</p>
          </div>
        </div>

        {/* Dual Mode Switcher (Simple vs Specialized) */}
        <div className="flex items-center gap-1.5 p-1 bg-black/25 rounded-2xl border border-white/10 self-stretch sm:self-auto">
          <button
            onClick={() => setActiveMode('simple')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeMode === 'simple'
                ? 'bg-[#4A6741] text-white shadow-xs'
                : 'text-[#D4E0CD] hover:text-white hover:bg-white/10'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>مسیر ساده (نمایش رستر سریع)</span>
          </button>

          <button
            onClick={() => setActiveMode('specialized')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeMode === 'specialized'
                ? 'bg-white text-[#2D3A27] shadow-xs'
                : 'text-[#D4E0CD] hover:text-white hover:bg-white/10'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>مسیر تخصصی (پردازش تعاملی)</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Grid: Case Selector (Right/Top) + Viewer (Center) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Cases Sidebar (Collapsible) */}
        <div className="lg:col-span-1">
          <CollapsibleCard
            id="rad-cases-selector"
            title="گرافی‌های اخیر کلینیک"
            subtitle={`${SAMPLE_CASES.length} پرونده تصویربرداری`}
            icon={<Film className="w-4 h-4 text-[#4A6741]" />}
            defaultExpanded={true}
          >
            <div className="space-y-2.5">
              {SAMPLE_CASES.map((c) => {
                const isSelected = c.id === selectedCaseId;
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCaseId(c.id);
                      setZoom(1);
                      setRotation(0);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-[#2D3A27] text-white border-[#2D3A27] shadow-sm'
                        : 'bg-[#F7F8F3] text-[#2D3A27] border-[#E6E9DF] hover:border-[#8CA685]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black">
                        {c.petName} ({c.petSpecies})
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : c.status === 'fracture'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {c.status === 'fracture' ? 'شکستگی' : 'طبیعی'}
                      </span>
                    </div>

                    <div className={`text-[11px] truncate ${isSelected ? 'text-[#D4E0CD]' : 'text-[#5C7457]'}`}>
                      {c.bodyPart}
                    </div>

                    <div className={`text-[10px] flex items-center justify-between pt-1 border-t ${isSelected ? 'border-white/15 text-[#D4E0CD]/80' : 'border-[#E6E9DF] text-[#5C7457]'}`}>
                      <span>سرپرست: {c.ownerName}</span>
                      <span className="font-mono">{c.date}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CollapsibleCard>
        </div>

        {/* Viewer Area (3 Columns on Large) */}
        <div className="lg:col-span-3 space-y-4">
          {/* ============================================================== */}
          {/* SIMPLE MODE WORKSPACE (مسیر ساده) */}
          {/* ============================================================== */}
          {activeMode === 'simple' && (
            <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-xl flex flex-col min-h-[580px]">
              {/* Simple Toolbar */}
              <div className="p-3.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-white">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold">فایل رستر ساده: {activeCase.petName} - {activeCase.bodyPart}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setZoom((z) => Math.min(z + 0.25, 3))}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                    title="بزرگنمایی (+)"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                    title="کوچک‌نمایی (-)"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                    title="چرخش ۹۰ درجه"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setZoom(1);
                      setRotation(0);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-white transition-colors"
                    title="بازنشانی بزرگنمایی"
                  >
                    ۱۰۰٪
                  </button>
                  <button
                    onClick={handleDownloadRaster}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
                    title="دانلود فایل تصویری"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>دانلود تصویر</span>
                  </button>
                  <button
                    onClick={handleShareLink}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition-colors"
                    title="اشتراک با سرپرست"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{copiedLink ? 'لینک کپی شد!' : 'لینک سرپرست'}</span>
                  </button>
                </div>
              </div>

              {/* Simple Viewport */}
              <div className="flex-1 flex items-center justify-center p-6 bg-[#070B12] overflow-hidden relative select-none">
                <div
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transition: 'transform 0.15s ease-out',
                  }}
                  className="max-w-full max-h-[460px] flex items-center justify-center"
                >
                  <img
                    src={activeCase.imageUrl}
                    alt={`گرافی ${activeCase.petName}`}
                    className="max-w-full max-h-[440px] rounded-xl object-contain shadow-2xl border border-white/10"
                  />
                </div>
              </div>

              {/* Simple Info Footer */}
              <div className="p-4 bg-slate-900 border-t border-slate-800 text-xs text-slate-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <strong className="text-white">یافته بالینی: </strong>
                  <span>{activeCase.findings}</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono shrink-0">
                  {activeCase.projection} • فرمت رستر باکیفیت
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SPECIALIZED MODE WORKSPACE (مسیر تخصصی تعاملی) */}
          {/* ============================================================== */}
          {activeMode === 'specialized' && (
            <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-xl flex flex-col space-y-0">
              {/* Specialized Diagnostic Toolbar */}
              <div className="p-4 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-white">
                {/* Presets */}
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-bold">پریست پنجره:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => applyPreset('default')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        windowPreset === 'default' ? 'bg-teal-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      پیش‌فرض
                    </button>
                    <button
                      onClick={() => applyPreset('bone')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        windowPreset === 'bone' ? 'bg-teal-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      استخوان و مفاصل
                    </button>
                    <button
                      onClick={() => applyPreset('soft_tissue')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        windowPreset === 'soft_tissue' ? 'bg-teal-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      بافت نرم
                    </button>
                    <button
                      onClick={() => applyPreset('lung')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        windowPreset === 'lung' ? 'bg-teal-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      قفسه سینه
                    </button>
                  </div>
                </div>

                {/* Filters & Ruler Toggle */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsInverted((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                      isInverted ? 'bg-amber-400 text-slate-950 font-black' : 'bg-slate-800 text-white hover:bg-slate-700'
                    }`}
                  >
                    <span>معکوس‌سازی (Invert)</span>
                  </button>

                  <button
                    onClick={() => setIsEdgeSharpen((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                      isEdgeSharpen ? 'bg-amber-400 text-slate-950 font-black' : 'bg-slate-800 text-white hover:bg-slate-700'
                    }`}
                  >
                    <span>تفکیک لبه (Sharpen)</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsRulerActive((v) => !v);
                      if (!isRulerActive) setMeasuredLengthMm(34.8);
                      else setMeasuredLengthMm(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                      isRulerActive ? 'bg-emerald-500 text-white font-black' : 'bg-slate-800 text-white hover:bg-slate-700'
                    }`}
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>خط‌کش کالیبره</span>
                  </button>
                </div>
              </div>

              {/* Interactive Sliders Bar */}
              <div className="p-3 bg-slate-900/60 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="whitespace-nowrap">روشنایی ({brightness}%):</span>
                  <input
                    type="range"
                    min="30"
                    max="180"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Contrast className="w-4 h-4 text-teal-400 shrink-0" />
                  <span className="whitespace-nowrap">کنتراست ({contrast}%):</span>
                  <input
                    type="range"
                    min="40"
                    max="220"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="whitespace-nowrap">گاما ({gamma.toFixed(2)}):</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    value={gamma}
                    onChange={(e) => setGamma(Number(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Interactive Viewport with Real-time CSS Filter Pipeline */}
              <div className="relative flex items-center justify-center p-8 bg-[#04070D] min-h-[460px] overflow-hidden select-none">
                <div
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transition: 'transform 0.15s ease-out',
                  }}
                  className="relative flex items-center justify-center max-w-full"
                >
                  <img
                    src={activeCase.imageUrl}
                    alt={`گرافی تخصصی ${activeCase.petName}`}
                    style={{
                      filter: `
                        brightness(${brightness}%)
                        contrast(${contrast}%)
                        ${isInverted ? 'invert(1)' : ''}
                        ${isEdgeSharpen ? 'drop-shadow(0 0 1px #38bdf8)' : ''}
                      `,
                    }}
                    className="max-w-full max-h-[440px] rounded-xl object-contain shadow-2xl border border-teal-500/30"
                  />

                  {/* Calibrated Ruler Overlay */}
                  {isRulerActive && (
                    <div className="absolute top-1/2 left-1/3 -translate-y-1/2 flex items-center gap-2 bg-emerald-950/80 border border-emerald-400/60 rounded-xl px-3 py-1.5 text-emerald-300 text-xs font-mono font-black shadow-lg backdrop-blur-md">
                      <Ruler className="w-4 h-4 text-emerald-400" />
                      <span>طول کالیبره: {measuredLengthMm} mm</span>
                    </div>
                  )}
                </div>

                {/* Patient Watermark On Viewport */}
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-3 text-[11px] text-white space-y-0.5">
                  <div className="font-bold text-teal-300">{activeCase.petName} ({activeCase.petSpecies})</div>
                  <div>کد فایل: {activeCase.dcmFileName}</div>
                  <div className="text-slate-400 font-mono">{activeCase.date} • {activeCase.bodyPart}</div>
                </div>
              </div>

              {/* Action Bar for Specialized Mode */}
              <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <FileCheck className="w-4 h-4 text-emerald-400" />
                  <span>آماده خروجی با فیلترهای اعمال‌شده جهت الصاق به پرونده بیمار</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => applyPreset('default')}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors"
                  >
                    بازنشانی فیلترها
                  </button>
                  <button
                    onClick={() => {
                      setStatusToast(`فایل پردازش‌شده با پارامترهای روشنایی ${brightness}% و کنتراست ${contrast}% با موفقیت استخراج و به پرونده «${activeCase.petName}» الصاق شد.`);
                      setTimeout(() => setStatusToast(null), 4000);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#4A6741] hover:bg-[#3D5635] text-white font-black transition-colors shadow-md shadow-[#2D3A27]/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>استخراج و ذخیره در پرونده</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {statusToast && (
            <div className="fixed bottom-6 left-6 z-50 bg-[#2D3A27] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-[#D4E0CD]/30 flex items-center gap-3 animate-slide-up text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{statusToast}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
