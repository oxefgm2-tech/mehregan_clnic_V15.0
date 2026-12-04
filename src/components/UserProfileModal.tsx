import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  User as UserIcon,
  Phone,
  Mail,
  Award,
  CheckCircle2,
  Camera,
  Upload,
  Fingerprint,
  ShieldCheck,
  Trash2,
  Loader2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { startRegistration, browserSupportsWebAuthn } from '@simplewebauthn/browser';
import { User, UserBiometricProfileStatus } from '../types';
import { apiClient } from '../services/apiClient';

interface UserProfileModalProps {
  user: User;
  onClose: () => void;
  onSaved: (user: User) => void;
}

function cropPortraitToWebp(
  source: HTMLVideoElement | HTMLImageElement,
  width: number,
  height: number
): string {
  const canvas = document.createElement('canvas');
  const size = 480;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('مرورگر از پردازش تصویر پشتیبانی نمی‌کند.');
  const side = Math.min(width, height);
  const sx = Math.max(0, (width - side) / 2);
  const sy = Math.max(0, (height - side) / 2);
  ctx.drawImage(source, sx, sy, side, side, 0, 0, size, size);
  return canvas.toDataURL('image/webp', 0.85);
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ user, onClose, onSaved }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'biometric'>('info');

  // Basic profile fields
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [email, setEmail] = useState(user.email || '');
  const [specialty, setSpecialty] = useState(user.specialty || '');
  const [password, setPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Biometric profile enrollment state
  const [bioStatus, setBioStatus] = useState<UserBiometricProfileStatus | null>(null);
  const [isLoadingBio, setIsLoadingBio] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [capturedFaceDataUrl, setCapturedFaceDataUrl] = useState<string>('');
  const [isEnrollingFace, setIsEnrollingFace] = useState(false);
  const [isRegisteringPasskey, setIsRegisteringPasskey] = useState(false);
  const [bioFeedback, setBioFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  }, []);

  const loadBiometricStatus = useCallback(async () => {
    setIsLoadingBio(true);
    try {
      const res = await apiClient.getMyBiometricProfile();
      if (res?.success) {
        setBioStatus({
          biometricLoginEnabled: Boolean(res.biometricLoginEnabled),
          enrolled: Boolean(res.enrolled),
          template: res.template || null,
          webauthnCredentials: res.webauthnCredentials || [],
        });
      }
    } catch {
      // ignore if offline
    } finally {
      setIsLoadingBio(false);
    }
  }, []);

  useEffect(() => {
    loadBiometricStatus();
    return () => {
      stopCamera();
    };
  }, [loadBiometricStatus, stopCamera]);

  useEffect(() => {
    if (activeTab !== 'biometric') {
      stopCamera();
    }
  }, [activeTab, stopCamera]);

  const startFaceCamera = async () => {
    setBioFeedback(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setBioFeedback({
        ok: false,
        text: 'دسترسی به وب‌کم امکان‌پذیر نشد؛ می‌توانید عکس واضح چهره را از فایل انتخاب کنید.',
      });
    }
  };

  const captureFaceSnapshot = () => {
    if (!videoRef.current || !videoRef.current.videoWidth) return;
    try {
      const dataUrl = cropPortraitToWebp(
        videoRef.current,
        videoRef.current.videoWidth,
        videoRef.current.videoHeight
      );
      setCapturedFaceDataUrl(dataUrl);
      stopCamera();
      setBioFeedback(null);
    } catch (err: any) {
      setBioFeedback({ ok: false, text: err?.message || 'خطا در ثبت تصویر از دوربین' });
    }
  };

  const handleFaceFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const dataUrl = cropPortraitToWebp(img, img.width, img.height);
          setCapturedFaceDataUrl(dataUrl);
          stopCamera();
          setBioFeedback(null);
        } catch (err: any) {
          setBioFeedback({ ok: false, text: err?.message || 'خطا در پردازش تصویر' });
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleEnrollFace = async () => {
    if (!capturedFaceDataUrl) return;
    setIsEnrollingFace(true);
    setBioFeedback(null);
    try {
      const res = await apiClient.enrollMyBiometricProfile({
        imageBase64: capturedFaceDataUrl,
      });
      if (!res.success) {
        throw new Error(res.error || 'خطا در ثبت الگوی چهره');
      }
      setCapturedFaceDataUrl('');
      await loadBiometricStatus();
      setBioFeedback({
        ok: true,
        text: res.message || 'پارامترهای بیومتریک چهره با موفقیت در پروفایل ثبت شد.',
      });
    } catch (err: any) {
      setBioFeedback({ ok: false, text: err?.message || 'خطا در ثبت الگوی بیومتریک' });
    } finally {
      setIsEnrollingFace(false);
    }
  };

  const handleDeleteFaceTemplate = async () => {
    setBioFeedback(null);
    try {
      const res = await apiClient.deleteMyBiometricProfile();
      if (res.success) {
        await loadBiometricStatus();
        setBioFeedback({ ok: true, text: res.message || 'الگوی چهره از پروفایل حذف شد.' });
      }
    } catch (err: any) {
      setBioFeedback({ ok: false, text: err?.message || 'خطا در حذف الگو' });
    }
  };

  const handleRegisterPasskey = async () => {
    if (!browserSupportsWebAuthn()) {
      setBioFeedback({ ok: false, text: 'مرورگر یا دستگاه فعلی از کلید امنیتی WebAuthn پشتیبانی نمی‌کند.' });
      return;
    }
    setIsRegisteringPasskey(true);
    setBioFeedback(null);
    try {
      const optRes = await apiClient.getMyWebAuthnRegisterOptions();
      if (!optRes.success || !optRes.challengeId || !optRes.options) {
        throw new Error(optRes.error || 'خطا در دریافت چالش کلید امنیتی');
      }
      const attResp = await startRegistration({ optionsJSON: optRes.options });
      const verRes = await apiClient.verifyMyWebAuthnRegistration({
        challengeId: optRes.challengeId,
        response: attResp,
        deviceLabel: `${navigator.platform || 'Device'} • حسگر بیومتریک پروفایل`,
      });
      if (!verRes.success) {
        throw new Error(verRes.error || 'ثبت کلید امنیتی ناموفق بود');
      }
      await loadBiometricStatus();
      setBioFeedback({ ok: true, text: 'کلید امنیتی سخت‌افزاری (Passkey) با موفقیت به پروفایل اضافه شد.' });
    } catch (err: any) {
      setBioFeedback({ ok: false, text: err?.message || 'ثبت Passkey لغو یا ناموفق شد.' });
    } finally {
      setIsRegisteringPasskey(false);
    }
  };

  const handleDeletePasskey = async (credId: string) => {
    try {
      const res = await apiClient.deleteMyWebAuthnCredential(credId);
      if (res.success) {
        await loadBiometricStatus();
        setBioFeedback({ ok: true, text: 'کلید امنیتی انتخاب‌شده حذف شد.' });
      }
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const updates: Record<string, string> = {
        name,
        phone,
        email,
        specialty,
      };
      if (password.trim()) {
        updates.password = password.trim();
      }
      const updatedUser = await apiClient.updateCurrentUser(updates);
      setSuccess(true);
      setTimeout(() => {
        onSaved({
          ...user,
          name,
          phone,
          email,
          specialty,
          ...(updatedUser || {}),
        });
        onClose();
      }, 500);
    } catch (err: any) {
      setError(err?.message || 'خطا در ذخیره مشخصات پروفایل');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn" dir="rtl">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E6E9DF] relative max-h-[92vh] flex flex-col">
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute left-5 top-5 p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
          type="button"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-[#4A6741]/10 text-[#4A6741] flex items-center justify-center shrink-0">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#2D3A27]">پروفایل کاربری و تنظیمات هویت</h2>
            <p className="text-xs text-[#5C7457]">
              نام کاربری: <span className="font-mono font-bold" dir="ltr">{user.username}</span>
            </p>
          </div>
        </div>

        {/* Modal Sub-Tabs */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#F7F8F3] p-1 rounded-2xl border border-[#E6E9DF] mb-4 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'info'
                ? 'bg-[#4A6741] text-white shadow-xs'
                : 'text-[#5C7457] hover:text-[#2D3A27]'
            }`}
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>مشخصات و رمز عبور</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('biometric')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'biometric'
                ? 'bg-[#4A6741] text-white shadow-xs'
                : 'text-[#5C7457] hover:text-[#2D3A27]'
            }`}
          >
            <Fingerprint className="w-3.5 h-3.5" />
            <span>اسکن و معرفی بیومتریک</span>
            {bioStatus?.enrolled && (
              <span className="w-2 h-2 rounded-full bg-emerald-400" title="ثبت‌شده" />
            )}
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pr-0.5">
          {activeTab === 'info' && (
            <>
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>اطلاعات پروفایل با موفقیت به‌روزرسانی شد.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#4A6741] focus:ring-1 focus:ring-[#4A6741]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">شماره تماس همراه</label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      dir="ltr"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#4A6741] focus:ring-1 focus:ring-[#4A6741] font-mono text-left"
                    />
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">آدرس ایمیل</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      dir="ltr"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#4A6741] focus:ring-1 focus:ring-[#4A6741] text-left"
                    />
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">تخصص یا عنوان شغلی</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="مثلاً متخصص جراحی دام کوچک"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#4A6741] focus:ring-1 focus:ring-[#4A6741]"
                    />
                    <Award className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">تغییر رمز عبور (اختیاری)</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="در صورت عدم تغییر، خالی بگذارید"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#4A6741] focus:ring-1 focus:ring-[#4A6741]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 text-xs font-bold text-white bg-[#4A6741] hover:bg-[#3d5535] rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isSaving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                  </button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'biometric' && (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#F7F8F3] border border-[#D5DDD0] text-[#2D3A27] leading-relaxed space-y-1">
                <div className="font-extrabold flex items-center gap-1.5 text-[#4A6741]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>آماده‌سازی پروفایل برای ورود بیومتریک آتی</span>
                </div>
                <p className="text-[11px] text-[#5C7457]">
                  {bioStatus?.biometricLoginEnabled
                    ? 'ورود بیومتریک در صفحه ورود کلینیک فعال است. با ثبت چهره یا Passkey در اینجا می‌توانید بدون رمز وارد شوید.'
                    : 'ورود بیومتریک فعلاً در صفحه ورود مخفی است تا کاربران و پت‌ها ابتدا پارامترهای خود را ثبت کنند. اطلاعات شما اینجا ذخیره و برای فعال‌سازی بعدی آماده می‌شود.'}
                </p>
              </div>

              {bioFeedback && (
                <div
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    bioFeedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {bioFeedback.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{bioFeedback.text}</span>
                </div>
              )}

              {/* Facial Template Status & Capture */}
              <div className="p-4 rounded-2xl border border-[#E6E9DF] bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-[#2D3A27]">۱. اسکن و ثبت الگوی بیومتریک چهره</span>
                  {isLoadingBio ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#4A6741]" />
                  ) : bioStatus?.enrolled ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                      ثبت‌شده در پروفایل ✓
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      هنوز ثبت نشده
                    </span>
                  )}
                </div>

                {bioStatus?.enrolled && bioStatus.template && !capturedFaceDataUrl && !isCameraOpen && (
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-emerald-950 space-y-0.5">
                      <div className="font-bold">{bioStatus.template.faceSummaryFa}</div>
                      <div className="text-[10px] text-emerald-700 font-mono">
                        به‌روزرسانی: {new Date(bioStatus.template.updatedAt).toLocaleDateString('fa-IR')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDeleteFaceTemplate}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                      title="حذف الگوی چهره"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Camera / Preview Box */}
                {(isCameraOpen || capturedFaceDataUrl) && (
                  <div className="relative aspect-square max-h-56 mx-auto w-full max-w-[240px] rounded-2xl overflow-hidden bg-slate-950 border border-[#D5DDD0] flex items-center justify-center">
                    {isCameraOpen ? (
                      <>
                        <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
                        <div className="absolute inset-5 rounded-full border-2 border-dashed border-emerald-400/80 pointer-events-none" />
                      </>
                    ) : (
                      <img src={capturedFaceDataUrl} alt="تصویر اسکن چهره" className="w-full h-full object-cover" />
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {!isCameraOpen ? (
                    <button
                      type="button"
                      onClick={startFaceCamera}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#4A6741] hover:bg-[#3A5332] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{bioStatus?.enrolled ? 'اسکن مجدد با دوربین' : 'روشن کردن دوربین و اسکن'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={captureFaceSnapshot}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>ثبت فریم چهره</span>
                    </button>
                  )}

                  <label className="flex-1 py-2.5 px-3 rounded-xl bg-[#F7F8F3] hover:bg-[#E6E9DF] text-[#2D3A27] border border-[#D5DDD0] font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>انتخاب عکس چهره</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="user"
                      onChange={handleFaceFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {capturedFaceDataUrl && (
                  <button
                    type="button"
                    disabled={isEnrollingFace}
                    onClick={handleEnrollFace}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#2D3A27] hover:bg-[#1E281A] text-white font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isEnrollingFace ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>ذخیره پارامترهای چهره در پروفایل</span>
                  </button>
                )}
              </div>

              {/* Hardware Passkey Section */}
              <div className="p-4 rounded-2xl border border-[#E6E9DF] bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-[#2D3A27]">۲. کلید سخت‌افزاری / اثر انگشت (Passkey)</span>
                  <span className="text-[10px] font-mono text-[#5C7457]">
                    {(bioStatus?.webauthnCredentials || []).length} کلید ثبت‌شده
                  </span>
                </div>
                <p className="text-[11px] text-[#5C7457] leading-relaxed">
                  می‌توانید اثر انگشت یا قفل بیومتریک گوشی/لپ‌تاپ خود را برای احراز هویت رمزنگاری‌شده در پروفایل ثبت کنید.
                </p>

                {(bioStatus?.webauthnCredentials || []).length > 0 && (
                  <div className="space-y-1.5">
                    {(bioStatus?.webauthnCredentials || []).map((cred) => (
                      <div
                        key={cred.credentialId}
                        className="p-2.5 rounded-xl bg-[#F7F8F3] border border-[#E6E9DF] flex items-center justify-between text-[11px]"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Fingerprint className="w-3.5 h-3.5 text-[#4A6741] shrink-0" />
                          <span className="font-bold text-[#2D3A27] truncate">{cred.deviceLabel}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePasskey(cred.credentialId)}
                          className="p-1 text-rose-600 hover:bg-rose-100 rounded-md cursor-pointer"
                          title="حذف کلید"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled={isRegisteringPasskey}
                  onClick={handleRegisterPasskey}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#F7F8F3] hover:bg-[#E6E9DF] text-[#2D3A27] border border-[#D5DDD0] font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isRegisteringPasskey ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Fingerprint className="w-4 h-4 text-[#4A6741]" />
                  )}
                  <span>افزودن اثر انگشت / Passkey این دستگاه</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
