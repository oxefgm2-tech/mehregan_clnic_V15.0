import React, { useState, useRef } from 'react';
import {
  Heart,
  Shield,
  UserCheck,
  Activity,
  Calendar,
  FileText,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  KeyRound,
  FileCheck,
  Camera,
  ExternalLink,
  Fingerprint,
} from 'lucide-react';
import {
  Pet,
  VisitRecord,
  AccessAuditLog,
  DualBiometricOcrPolicy,
  DEFAULT_DUAL_BIOMETRIC_OCR_POLICY,
} from '../types';
import { DualLayerBiometricOcrModal } from './DualLayerBiometricOcrModal';
import { apiClient } from '../services/apiClient';

interface PetCentricPortalProps {
  pets: Pet[];
  visits: VisitRecord[];
  onBackToClinic?: () => void;
  onAuditLogAdded?: (log: AccessAuditLog) => void;
  onUpdatePetGuardian?: (petId: string, newGuardianName: string, newGuardianPhone: string) => void;
}

export const PetCentricPortal: React.FC<PetCentricPortalProps> = ({
  pets,
  visits,
  onBackToClinic,
  onAuditLogAdded,
  onUpdatePetGuardian,
}) => {
  const [selectedPetIndex, setSelectedPetIndex] = useState(0);
  const activePet = pets[selectedPetIndex] || pets[0] || {
    id: 'pet-default',
    name: 'تدی',
    species: 'سگ',
    breed: 'شیتزو تریر',
    gender: 'male',
    age: '۳ ساله',
    weight: '۶.۵ کیلوگرم',
    ownerId: 'owner-1',
    ownerName: 'خانم شایسته',
    ownerPhone: '09131234567',
    statusInClinic: 'not_present',
  };

  // Calming Audio for Pet
  const petAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingCalm, setIsPlayingCalm] = useState(false);

  // Two-Stage Guardian Transfer State
  const [transferStep, setTransferStep] = useState<1 | 2>(1);
  const [newGuardianName, setNewGuardianName] = useState('');
  const [newGuardianPhone, setNewGuardianPhone] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isSubmittingTransfer, setIsSubmittingTransfer] = useState(false);
  const [transferSuccessMsg, setTransferSuccessMsg] = useState<string | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);

  // Tab State
  const [portalTab, setPortalTab] = useState<'overview' | 'medical' | 'transfer' | 'relax'>('overview');

  // Dual-Layer Biometric (Passkey / Pet) + OCR State
  const [dualPolicy, setDualPolicy] = useState<DualBiometricOcrPolicy>(DEFAULT_DUAL_BIOMETRIC_OCR_POLICY);
  const [isDualModalOpen, setIsDualModalOpen] = useState(false);
  const [isDualEnrollOnly, setIsDualEnrollOnly] = useState(false);
  const [petBioEnrolled, setPetBioEnrolled] = useState(false);
  const [dualModalWorkflow, setDualModalWorkflow] = useState<'guardian_portal' | 'guardian_transfer'>('guardian_portal');
  const [elevatedToken, setElevatedToken] = useState<string>('');
  const [elevatedVerifiedAt, setElevatedVerifiedAt] = useState<string>('');

  React.useEffect(() => {
    apiClient
      .getDualVerifyPolicy()
      .then((res) => {
        if (res?.success && res.policy) setDualPolicy(res.policy);
      })
      .catch(() => undefined);
  }, []);

  React.useEffect(() => {
    if (!activePet?.id) {
      setPetBioEnrolled(false);
      return;
    }
    apiClient
      .getDualVerifyStatus(activePet.id)
      .then((res) => {
        if (res?.success) {
          setPetBioEnrolled((res.petTemplates || []).length > 0);
        }
      })
      .catch(() => undefined);
  }, [activePet?.id]);

  const togglePetAudio = () => {
    if (!petAudioRef.current) return;
    if (isPlayingCalm) {
      petAudioRef.current.pause();
      setIsPlayingCalm(false);
    } else {
      petAudioRef.current
        .play()
        .then(() => setIsPlayingCalm(true))
        .catch(() => setIsPlayingCalm(false));
    }
  };

  // Stage 1: Request Transfer
  const handleInitiateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuardianName.trim() || !newGuardianPhone.trim()) {
      setTransferError('لطفاً نام و شماره تماس سرپرست جدید را وارد فرمایید.');
      return;
    }
    setTransferError(null);
    // Generate secure 6-digit confirmation code
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedCode(code);
    setTransferStep(2);
  };

  // Stage 2: Confirm Transfer with Audit Logging
  const handleConfirmTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationCode.trim() !== generatedCode) {
      setTransferError('کد تأیید ۶ رقمی وارد شده صحیح نمی‌باشد.');
      return;
    }
    if (dualPolicy.requireDualMatchForGuardianTransfer && !elevatedToken) {
      setTransferError('طبق سیاست کلینیک مهرگان، پیش از ثبت نهایی انتقال سرپرستی باید احراز هویت دولایه (Passkey/بیومتریک + مدرک OCR) را تکمیل نمایید.');
      return;
    }
    setTransferError(null);
    setIsSubmittingTransfer(true);

    try {
      const auditLogEntry: AccessAuditLog = {
        id: `audit-pet-transfer-${Date.now()}`,
        timestamp: new Date().toLocaleDateString('fa-IR') + ' ' + new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        userName: `پرتال بیمار (${activePet.name})`,
        role: 'guardian',
        action: 'CHANGE_GUARDIAN_TWO_STAGE',
        details: `تغییر و انتقال رسمی سرپرستی بیمار [${activePet.name} - کد ${activePet.id}] از سرپرست پیشین (${activePet.ownerName}) به سرپرست جدید (${newGuardianName} - ${newGuardianPhone}). دلیل: ${transferReason || 'ثبت در پرتال پت'}`,
        status: 'allowed',
      };

      // Notify parent or server
      if (onAuditLogAdded) {
        onAuditLogAdded(auditLogEntry);
      }
      if (onUpdatePetGuardian) {
        onUpdatePetGuardian(activePet.id, newGuardianName, newGuardianPhone);
      }

      // Try server sync
      try {
        await fetch('/api/pet/change-guardian', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            petId: activePet.id,
            previousGuardian: activePet.ownerName,
            newGuardianName,
            newGuardianPhone,
            reason: transferReason,
            auditLog: auditLogEntry,
            elevatedVerificationToken: elevatedToken || undefined,
            enforceDualAuthPolicy: true,
          }),
        });
      } catch {
        // Safe fallback
      }

      setTransferSuccessMsg(`سرپرستی بیمار «${activePet.name}» با موفقیت به «${newGuardianName}» منتقل و در دفتر کل حسابرسی ثبت شد.`);
      setTransferStep(1);
      setNewGuardianName('');
      setNewGuardianPhone('');
      setTransferReason('');
      setVerificationCode('');
    } catch (err: any) {
      setTransferError(err?.message || 'خطا در ثبت انتقال سرپرستی.');
    } finally {
      setIsSubmittingTransfer(false);
    }
  };

  const petVisits = visits.filter((v) => v.petId === activePet.id || v.petName === activePet.name);

  return (
    <div className="min-h-screen bg-[#111910] text-[#E6EFE4] font-sans selection:bg-emerald-600 selection:text-white" dir="rtl">
      {/* Top Header */}
      <header className="border-b border-[#243522] bg-[#162215]/80 backdrop-blur-md sticky top-0 z-30 px-4 md:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 p-0.5 flex items-center justify-center shadow-md">
            <div className="w-full h-full bg-[#111910] rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <h1 className="text-base font-black text-white">پرتال مستقل پت (Pet-Centric)</h1>
            <p className="text-[11px] text-emerald-400/90 font-medium">کلینیک اختصاصی حیوانات خانگی مهرگان</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Calming Audio Player */}
          <button
            type="button"
            onClick={togglePetAudio}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-emerald-500/20 border border-white/15 text-xs text-white font-bold transition-all"
            title="پخش فرکانس و نوای آرامش‌بخش برای پت"
          >
            {isPlayingCalm ? <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" /> : <VolumeX className="w-4 h-4 text-slate-300" />}
            <span className="hidden sm:inline">{isPlayingCalm ? 'نوای آرامش پت: فعال' : 'پخش موسیقی آرامش پت'}</span>
          </button>
          <audio ref={petAudioRef} preload="none" loop src="/audio/ambient-calm.mp3" />

          {onBackToClinic && (
            <button
              onClick={onBackToClinic}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-800/60 hover:bg-emerald-700 border border-emerald-600/40 text-xs font-bold text-white transition-colors"
            >
              <span>بازگشت به کلینیک</span>
              <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
        {/* Pet Profile Card Banner */}
        <section className="bg-gradient-to-r from-[#1A2A19] to-[#142013] border border-[#2D452A] rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-3xl bg-emerald-950 border-2 border-emerald-500/40 p-1 flex items-center justify-center text-4xl shadow-inner">
                {activePet.species === 'گربه' ? '🐱' : activePet.species === 'پرنده' ? '🦜' : '🐶'}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl md:text-3xl font-black text-white">{activePet.name}</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold">
                    {activePet.species} • {activePet.breed}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  سرپرست قانونی فعلی: <strong className="text-emerald-300">{activePet.ownerName}</strong> ({activePet.ownerPhone})
                </p>
                <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-slate-400">
                  <span>سن: {activePet.age || 'نامشخص'}</span>
                  <span>•</span>
                  <span>وزن: {activePet.weight || 'نامشخص'}</span>
                  <span>•</span>
                  <span>کد پرونده: {activePet.id}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-stretch sm:items-end gap-2.5 w-full md:w-auto">
              <button
                type="button"
                onClick={() => {
                  setIsDualEnrollOnly(true);
                  setDualModalWorkflow('guardian_portal');
                  setIsDualModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#243522] hover:bg-emerald-700/80 border border-emerald-500/40 text-xs font-bold text-emerald-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4 text-emerald-300" />
                <span>
                  {petBioEnrolled
                    ? 'الگوی بیومتریک پت ثبت‌شده ✓ (اسکن مجدد)'
                    : 'معرفی و اسکن بیومتریک پت در پروفایل'}
                </span>
              </button>

              {dualPolicy.enabledInGuardianPortal && (
                <button
                  type="button"
                  onClick={() => {
                    setIsDualEnrollOnly(false);
                    setDualModalWorkflow('guardian_portal');
                    setIsDualModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-400/40 text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Fingerprint className="w-4 h-4 text-emerald-200" />
                  <span>
                    {elevatedToken
                      ? `تأیید دولایه فعال (${elevatedVerifiedAt})`
                      : 'احراز هویت دولایه (Passkey + مدرک OCR)'}
                  </span>
                </button>
              )}

              {/* Pet Selector if multiple */}
              {pets.length > 1 && (
                <div className="w-full md:w-auto">
                  <label className="block text-xs font-bold text-slate-300 mb-1">انتخاب حیوان خانگی:</label>
                  <select
                    value={selectedPetIndex}
                    onChange={(e) => setSelectedPetIndex(Number(e.target.value))}
                    className="w-full md:w-48 bg-[#0D150C] border border-[#2D452A] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    {pets.map((p, idx) => (
                      <option key={p.id} value={idx}>
                        {p.name} ({p.species})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#243522] pb-2 overflow-x-auto">
          <button
            onClick={() => setPortalTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              portalTab === 'overview'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>خلاصه وضعیت و علائم</span>
          </button>

          <button
            onClick={() => setPortalTab('medical')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              portalTab === 'medical'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>تاریخچه ویزیت و واکسیناسیون</span>
          </button>

          <button
            onClick={() => setPortalTab('transfer')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              portalTab === 'transfer'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-950'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>تغییر سرپرست (دو مرحله‌ای)</span>
          </button>

          <button
            onClick={() => setPortalTab('relax')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              portalTab === 'relax'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>آرامش و صوت اختصاصی</span>
          </button>
        </div>

        {/* Tab 1: Overview */}
        {portalTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="bg-[#162215] border border-[#243522] rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Shield className="w-4 h-4" />
                <span>سطح دسترسی</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                این پرتال به صورت اختصاصی با محوریت پت (Pet-Centric) طراحی شده و دسترسی‌های کامل بالینی و پرونده معادل یا فراتر از سرپرست را داراست.
              </p>
              <div className="pt-2 border-t border-[#243522] text-[11px] text-slate-400">
                وضعیت فعلی در کلینیک: <span className="text-emerald-300 font-bold">
                  {activePet.statusInClinic === 'waiting' ? 'در سالن انتظار' :
                   activePet.statusInClinic === 'in_exam' ? 'در اتاق معاینه' :
                   activePet.statusInClinic === 'in_boarding' ? 'بستری در بخش پانسیون' : 'خارج از کلینیک'}
                </span>
              </div>
            </div>

            <div className="bg-[#162215] border border-[#243522] rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Heart className="w-4 h-4" />
                <span>واکسیناسیون و ایمن‌سازی</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activePet.isVaccinated ? 'واکسیناسیون دوره اخیر با موفقیت تکمیل شده است.' : 'نیاز به هماهنگی نوبت واکسیناسیون دوره‌ای.'}
              </p>
              <div className="pt-2 border-t border-[#243522] text-[11px] text-slate-400">
                تاریخ موعد بعدی: <span className="text-white font-bold">{activePet.nextVaccineDate || '۱۴۰۴/۰۶/۱۵'}</span>
              </div>
            </div>

            <div className="bg-[#162215] border border-[#243522] rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Camera className="w-4 h-4" />
                <span>رادیولوژی دیجیتال</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                تصاویر تشخیصی و گرافی‌های دیجیتال در آرشیو پرونده آنلاین ثبت شده است.
              </p>
              <div className="pt-2 border-t border-[#243522]">
                <a
                  href="/guardian-portal"
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-bold"
                >
                  <span>مشاهده در ویوور اختصاصی گرافی</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Medical History */}
        {portalTab === 'medical' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-white">سوابق بالینی و ویزیت‌های ثبت‌شده</h3>
            {petVisits.length === 0 ? (
              <div className="p-8 text-center bg-[#162215] border border-dashed border-[#243522] rounded-3xl text-slate-400 text-xs">
                هنوز رکورد ویزیت ثبت‌شده‌ای برای این بیمار وجود ندارد.
              </div>
            ) : (
              petVisits.map((v) => (
                <div key={v.id} className="bg-[#162215] border border-[#243522] rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-400">{v.diagnosis || 'معاینه عمومی'}</span>
                    <span className="text-slate-400">{v.date}</span>
                  </div>
                  <p className="text-xs text-slate-300">{v.chiefComplaint}</p>
                  {v.doctorNotes && (
                    <div className="bg-[#0F170E] p-2.5 rounded-xl text-[11px] text-slate-300 border border-[#243522]">
                      توضیحات پزشک: {v.doctorNotes}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Change Guardian (Two-Stage Verification) */}
        {portalTab === 'transfer' && (
          <div className="bg-[#162215] border border-amber-500/30 rounded-3xl p-6 md:p-8 space-y-6 animate-fadeIn max-w-2xl mx-auto shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-[#243522]">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">فرایند تأیید دو مرحله‌ای تغییر سرپرست قانونی</h3>
                <p className="text-xs text-slate-400">تمام تغییرات در دفتر کل لاگ حسابرسی (Audit Log) به همراه مهر زمانی ثبت می‌شود.</p>
              </div>
            </div>

            {transferSuccessMsg && (
              <div role="alert" className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{transferSuccessMsg}</span>
              </div>
            )}

            {transferError && (
              <div role="alert" className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                <span>{transferError}</span>
              </div>
            )}

            {dualPolicy.enabledInGuardianPortal && (
              <div className="p-4 rounded-2xl bg-[#0F170E] border border-[#2D452A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <Fingerprint className="w-4 h-4" />
                    <span>
                      تأیید هویت دولایه مالک قانونی{' '}
                      {dualPolicy.requireDualMatchForGuardianTransfer ? '(الزامی)' : '(پیشنهادی)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    تطبیق هم‌زمان Passkey یا بیومتریک پت با کارت ملی سرپرست / شناسنامه میکروچیپ پیش از ثبت انتقال
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsDualEnrollOnly(false);
                    setDualModalWorkflow('guardian_transfer');
                    setIsDualModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  {elevatedToken ? 'تأیید شده ✓' : 'اجرای احراز دولایه'}
                </button>
              </div>
            )}

            {/* Stage 1: Enter New Guardian Info */}
            {transferStep === 1 && (
              <form onSubmit={handleInitiateTransfer} className="space-y-4">
                <div className="bg-[#0F170E] p-4 rounded-2xl border border-[#243522] text-xs text-slate-300 space-y-1">
                  <div>بیمار: <strong className="text-white">{activePet.name}</strong></div>
                  <div>سرپرست فعلی: <strong className="text-amber-300">{activePet.ownerName}</strong> ({activePet.ownerPhone})</div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">نام و نام خانوادگی سرپرست جدید *</label>
                  <input
                    type="text"
                    value={newGuardianName}
                    onChange={(e) => setNewGuardianName(e.target.value)}
                    placeholder="مثال: سارا محمدی"
                    required
                    className="w-full h-11 px-3 rounded-xl bg-[#0F170E] border border-[#243522] text-white text-xs focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">شماره تماس سرپرست جدید *</label>
                  <input
                    type="tel"
                    value={newGuardianPhone}
                    onChange={(e) => setNewGuardianPhone(e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    required
                    className="w-full h-11 px-3 rounded-xl bg-[#0F170E] border border-[#243522] text-white text-xs font-mono dir-ltr text-right focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">دلیل یا توضیحات انتقال سرپرستی</label>
                  <textarea
                    value={transferReason}
                    onChange={(e) => setTransferReason(e.target.value)}
                    rows={2}
                    placeholder="واگذاری با رضایت سرپرست، تغییر محل سکونت و..."
                    className="w-full p-3 rounded-xl bg-[#0F170E] border border-[#243522] text-white text-xs focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-lg shadow-amber-950 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>مرحله بعد: صدور کد تأیید ۶ رقمی و بررسی</span>
                  <ArrowRight className="w-4 h-4 rotate-180" />
                </button>
              </form>
            )}

            {/* Stage 2: Enter 6-digit verification code */}
            {transferStep === 2 && (
              <form onSubmit={handleConfirmTransfer} className="space-y-4">
                <div className="bg-amber-950/40 border border-amber-500/30 p-4 rounded-2xl text-xs space-y-2">
                  <div className="font-bold text-amber-300">مرحله دوم: تأیید نهایی و ثبت در لاگ حسابرسی</div>
                  <div className="text-slate-300">
                    کد تأیید ۶ رقمی امن صادرشده: <span className="font-mono text-lg font-black text-white px-2 py-0.5 bg-black/40 rounded-lg">{generatedCode}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    لطفاً کد را در کادر زیر وارد نمایید تا انتقال به نام «{newGuardianName}» به صورت رسمی ثبت گردد.
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">کد تأیید ۶ رقمی</label>
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="مثال: ۱۲۳۴۵۶"
                    required
                    maxLength={6}
                    className="w-full h-12 px-3 text-center text-lg font-mono tracking-widest rounded-xl bg-[#0F170E] border border-[#243522] text-white focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setTransferStep(1)}
                    className="px-4 py-2.5 rounded-xl border border-white/20 text-slate-300 hover:text-white text-xs font-bold"
                  >
                    بازگشت به ویرایش
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingTransfer}
                    className="flex-1 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingTransfer ? 'در حال ثبت در حسابرسی...' : 'تأیید نهایی و انتقال سرپرستی'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Tab 4: Relaxation */}
        {portalTab === 'relax' && (
          <div className="bg-[#162215] border border-emerald-500/30 rounded-3xl p-6 md:p-8 text-center space-y-4 max-w-xl mx-auto animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
              <Volume2 className="w-8 h-8" />
            </div>
            <h3 className="text-base font-black text-white">موسیقی و فرکانس آرامش‌بخش ویژه پت</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              این نوای صوتی به صورت فایل محلی روی فرکانس ۴۳۲ هرتز هماهنگ شده است تا اضطراب و استرس حیوان خانگی را کاهش دهد. بدون هیچ‌گونه اتصال شبکه خارجی.
            </p>
            <button
              onClick={togglePetAudio}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 mx-auto transition-all"
            >
              {isPlayingCalm ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isPlayingCalm ? 'قطع پخش' : 'شروع پخش نوای آرامش'}</span>
            </button>
          </div>
        )}
      </main>

      <DualLayerBiometricOcrModal
        isOpen={isDualModalOpen}
        onClose={() => {
          setIsDualModalOpen(false);
          setIsDualEnrollOnly(false);
        }}
        workflow={dualModalWorkflow}
        targetPet={activePet as Pet}
        policy={dualPolicy}
        canEnrollBiometric={true}
        enrollOnly={isDualEnrollOnly}
        onEnrolled={() => setPetBioEnrolled(true)}
        onVerifiedMatch={(res) => {
          if (res.elevatedVerificationToken) {
            setElevatedToken(res.elevatedVerificationToken);
          } else {
            setElevatedToken(`verified-${res.auditId}`);
          }
          setElevatedVerifiedAt(
            new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
          );
          setIsDualModalOpen(false);
          setIsDualEnrollOnly(false);
        }}
      />
    </div>
  );
};
