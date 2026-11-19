import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  ShieldCheck,
  Smile,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  X,
  RefreshCw,
  Sparkles,
  User,
  Heart,
  KeyRound,
  Send,
  ArrowRight,
} from 'lucide-react';
import { apiClient } from '../services/apiClient';

export interface ActiveLivenessBiometricModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetRole: 'staff' | 'guardian' | 'pet';
  onLoginSuccess: (user: any, token: string) => void;
  onFallbackToPassword: (suggestedUsername?: string) => void;
}

export const ActiveLivenessBiometricModal: React.FC<ActiveLivenessBiometricModalProps> = ({
  isOpen,
  onClose,
  targetRole,
  onLoginSuccess,
  onFallbackToPassword,
}) => {
  // Session & Step state
  const [step, setStep] = useState<'idle' | 'recording' | 'verifying' | 'success' | 'failed' | 'reset_password'>('idle');
  const [sessionId, setSessionId] = useState<string>('');
  const [challengePrompt, setChallengePrompt] = useState<string>('');
  const [candidateUsername, setCandidateUsername] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(3);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Guardian recovery state (3-4 pet parameters + OTP)
  const [recoveryPhone, setRecoveryPhone] = useState<string>('');
  const [recoveryPetName, setRecoveryPetName] = useState<string>('');
  const [recoveryPetSpecies, setRecoveryPetSpecies] = useState<string>('سگ');
  const [recoveryChipOrRec, setRecoveryChipOrRec] = useState<string>('');
  const [recoveryOtpCode, setRecoveryOtpCode] = useState<string>('');
  const [recoveryNewPass, setRecoveryNewPass] = useState<string>('');
  const [recoveryStep, setRecoveryStep] = useState<'params' | 'otp_and_pass'>('params');
  const [recoverySuccessMsg, setRecoverySuccessMsg] = useState<string | null>(null);
  const [isRecovering, setIsRecovering] = useState<boolean>(false);

  // Video / Canvas Stream state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordedFramesRef = useRef<string[]>([]);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = async () => {
    setErrorMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: targetRole === 'pet' ? 'environment' : 'user',
          width: { ideal: 640 },
          height: { ideal: 640 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => undefined);
      }
    } catch {
      setErrorMessage('دسترسی مستقیم به وب‌کم مقدور نشد. لطفاً مجوز دوربین را فعال کنید یا از رمز عبور استفاده نمایید.');
    }
  };

  const initSession = useCallback(async () => {
    setErrorMessage(null);
    setStatusMessage('در حال دریافت چالش زنده بودن تصادفی از سرور...');
    try {
      const res = await apiClient.createLivenessSession(targetRole);
      if (res.success && res.sessionId) {
        setSessionId(res.sessionId);
        setChallengePrompt(res.challengePromptFa || 'پلک بزنید و سر را بچرخانید');
        setStatusMessage('آماده ثبت ویدئوی چالش؛ دکمه شروع تست را بزنید');
      } else {
        throw new Error(res.error || 'خطا در صدور نشست زنده بودن');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'خطا در برقراری ارتباط با سرور سنجش زنده بودن');
    }
  }, [targetRole]);

  useEffect(() => {
    if (isOpen) {
      setStep('idle');
      setRecoveryStep('params');
      setErrorMessage(null);
      setRecoverySuccessMsg(null);
      initSession();
      startCamera();
    } else {
      stopCamera();
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    }
    return () => {
      stopCamera();
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [isOpen, initSession, stopCamera]);

  if (!isOpen) return null;

  // Capture video frames on canvas during countdown
  const startRecordingChallenge = () => {
    if (!sessionId) {
      initSession();
      return;
    }
    setStep('recording');
    setCountdown(3);
    recordedFramesRef.current = [];
    setErrorMessage(null);

    let secRemaining = 3;
    const interval = setInterval(() => {
      secRemaining -= 1;
      setCountdown(secRemaining);

      // Grab current video frame
      if (videoRef.current && videoRef.current.videoWidth > 0) {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 400;
          canvas.height = 400;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0, 400, 400);
            const frameData = canvas.toDataURL('image/webp', 0.8);
            recordedFramesRef.current.push(frameData);
          }
        } catch {}
      }

      if (secRemaining <= 0) {
        clearInterval(interval);
        submitVerification();
      }
    }, 1000);

    countdownIntervalRef.current = interval;
  };

  const submitVerification = async () => {
    setStep('verifying');
    setStatusMessage('در حال اعتبارسنجی چالش زنده بودن و تطابق بیومتریک در سمت سرور...');
    try {
      const res = await apiClient.verifyLivenessSession({
        sessionId,
        framesBase64: recordedFramesRef.current,
        candidateUsername: candidateUsername.trim() || undefined,
      });

      if (res.success && res.token && res.user) {
        setStep('success');
        setStatusMessage(res.actionFa || 'احراز هویت و زنده‌بودن با موفقیت تأیید شد');
        setTimeout(() => {
          onLoginSuccess(res.user, res.token!);
          onClose();
        }, 1200);
      } else {
        throw new Error(res.error || 'تشخیص زنده بودن ناموفق بود.');
      }
    } catch (err: any) {
      setStep('failed');
      setErrorMessage(err.message || 'اعتبارسنجی بیومتریک یا آزمون زنده بودن شکست خورد.');
    }
  };

  // Guardian Reset Password Handler
  const handleGuardianResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRecovering(true);
    setErrorMessage(null);
    try {
      if (recoveryStep === 'params') {
        const res = await apiClient.resetGuardianPassword({
          guardianPhone: recoveryPhone,
          petName: recoveryPetName,
          petSpecies: recoveryPetSpecies,
          microchipLast4OrRecordNo: recoveryChipOrRec,
          step: 'validate_params',
        });
        if (res.success) {
          setRecoveryStep('otp_and_pass');
          setRecoverySuccessMsg(res.message || 'مشخصات پت تأیید شد و کد پیامک ارسال گردید.');
          if (res.simulatedOtp) {
            setRecoveryOtpCode(res.simulatedOtp);
          }
        } else {
          throw new Error(res.error || 'اطلاعات وارد شده با پرونده‌های کلینیک مطابقت ندارد.');
        }
      } else {
        const res = await apiClient.resetGuardianPassword({
          guardianPhone: recoveryPhone,
          newPassword: recoveryNewPass,
          otpCode: recoveryOtpCode,
          step: 'confirm_reset',
        });
        if (res.success) {
          setRecoverySuccessMsg('رمز عبور با موفقیت به‌روزرسانی شد. در حال انتقال به ورود با رمز عبور...');
          setTimeout(() => {
            onFallbackToPassword(recoveryPhone);
            onClose();
          }, 1500);
        } else {
          throw new Error(res.error || 'کد تأیید یا رمز جدید معتبر نیست.');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'خطا در اعتبارسنجی پارامترهای بازیابی.');
    } finally {
      setIsRecovering(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      dir="rtl"
    >
      <div className="w-full max-w-lg bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white relative animate-fadeIn my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              {targetRole === 'pet' ? <Heart className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black">
                {targetRole === 'staff'
                  ? 'احراز هویت چهره با تشخیص زنده بودن (پرسنل و کادر درمان)'
                  : targetRole === 'guardian'
                  ? 'احراز هویت چهره با تشخیص زنده بودن (سرپرست بیمار)'
                  : 'شناسایی و احراز هویت بیومتریک پت (نقش بینی و چهره)'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                مسیر اصلی: بیومتریک فعال سرور • مسیر جایگزین: رمز عبور
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="بستن"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success Alert */}
        {recoverySuccessMsg && (
          <div
            role="status"
            className="mb-4 p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{recoverySuccessMsg}</span>
          </div>
        )}

        {step !== 'reset_password' ? (
          <div className="space-y-4">
            {/* Optional Candidate Username input for faster 1:1 match */}
            {targetRole !== 'pet' && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  نام کاربری یا شماره موبایل (اختیاری جهت تطابق سریع‌تر):
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={candidateUsername}
                    onChange={(e) => setCandidateUsername(e.target.value)}
                    placeholder={targetRole === 'staff' ? 'مثال: dr.bayati یا نام کاربری' : 'مثال: 0913xxxxxxx'}
                    className="w-full h-10 px-3 pl-9 rounded-xl bg-slate-950/80 border border-white/20 text-white placeholder:text-slate-500 text-xs font-mono dir-ltr text-right focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            )}

            {/* Video Viewport with Active Challenge Overlay */}
            <div className="relative aspect-video max-h-56 w-full bg-slate-950 rounded-2xl overflow-hidden border border-emerald-500/30 flex items-center justify-center shadow-inner">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform scale-x-[-1]"
              />

              {/* Reticle / Face Guidance Oval */}
              <div className="absolute inset-4 border-2 border-dashed border-emerald-400/80 rounded-full pointer-events-none flex flex-col items-center justify-between p-2">
                <span className="bg-slate-950/80 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                  {targetRole === 'pet' ? 'کادر بینی سگ یا چهره گربه' : 'چهره را درون کادر نگه دارید'}
                </span>
                {step === 'recording' && (
                  <span className="w-10 h-10 rounded-full bg-rose-600/90 text-white font-black text-lg flex items-center justify-center animate-ping">
                    {countdown}
                  </span>
                )}
                <span className="bg-slate-950/80 text-slate-300 text-[10px] px-2 py-0.5 rounded-full">
                  ارزیابی زنده بودن واقعی در سرور
                </span>
              </div>
            </div>

            {/* Dynamic Active Challenge Banner */}
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                {targetRole === 'pet' ? <Camera className="w-4 h-4" /> : <Smile className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="text-[11px] font-bold text-teal-300">چالش فعال امنیتی سرور (ضدجعل):</div>
                <div className="text-xs font-black text-white mt-0.5">{challengePrompt}</div>
              </div>
            </div>

            {/* Status Feedback */}
            {statusMessage && (
              <p className="text-center text-xs text-slate-300 flex items-center justify-center gap-2">
                {step === 'verifying' && <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />}
                <span>{statusMessage}</span>
              </p>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={startRecordingChallenge}
                disabled={step === 'recording' || step === 'verifying'}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
              >
                {step === 'recording' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>در حال ضبط چالش ({countdown} ثانیه)...</span>
                  </>
                ) : step === 'verifying' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>در حال داوری زنده بودن در سرور...</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span>شروع ضبط چالش زنده بودن و ورود</span>
                  </>
                )}
              </button>

              {/* Fallback to Password Button */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    onFallbackToPassword(candidateUsername);
                    onClose();
                  }}
                  className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>مسیر جایگزین: ورود با رمز عبور</span>
                </button>

                {targetRole === 'guardian' && (
                  <button
                    type="button"
                    onClick={() => {
                      stopCamera();
                      setStep('reset_password');
                    }}
                    className="text-xs font-bold text-teal-400 hover:text-teal-300 underline underline-offset-4 cursor-pointer"
                  >
                    بازیابی رمز با مشخصات پت + پیامک
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Guardian Reset Password Sub-Flow */
          <form onSubmit={handleGuardianResetSubmit} className="space-y-3.5">
            <div className="p-3 rounded-2xl bg-teal-950/60 border border-teal-500/30 text-teal-200 text-xs leading-relaxed">
              جهت امنیت حداکثری، بازنشانی رمز سرپرست منوط به تطابق حداقل ۳ یا ۴ پارامتر از پرونده پت شما در پایگاه داده مهرگان و ارسال پیامک تأیید است.
            </div>

            {recoveryStep === 'params' ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">شماره تلفن همراه سرپرست (الزامی):</label>
                  <input
                    type="tel"
                    required
                    value={recoveryPhone}
                    onChange={(e) => setRecoveryPhone(e.target.value)}
                    placeholder="0913xxxxxxx"
                    className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-xs font-mono dir-ltr text-right"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">نام پت در پرونده:</label>
                    <input
                      type="text"
                      required
                      value={recoveryPetName}
                      onChange={(e) => setRecoveryPetName(e.target.value)}
                      placeholder="مثال: لوسی"
                      className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">گونه حیوان خانگی:</label>
                    <select
                      value={recoveryPetSpecies}
                      onChange={(e) => setRecoveryPetSpecies(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-xs font-bold"
                    >
                      <option value="سگ">سگ</option>
                      <option value="گربه">گربه</option>
                      <option value="پرنده">پرنده</option>
                      <option value="سایر">سایر</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    ۴ رقم آخر میکروچیپ یا شماره پرونده کلینیک:
                  </label>
                  <input
                    type="text"
                    required
                    value={recoveryChipOrRec}
                    onChange={(e) => setRecoveryChipOrRec(e.target.value)}
                    placeholder="مثال: 1234 یا pet-1"
                    className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-xs font-mono dir-ltr text-right"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('idle');
                      startCamera();
                    }}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    بازگشت به دوربین
                  </button>
                  <button
                    type="submit"
                    disabled={isRecovering}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isRecovering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>استعلام پرونده و ارسال پیامک OTP</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">کد تأیید پیامک‌شده (۶ رقمی):</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={recoveryOtpCode}
                    onChange={(e) => setRecoveryOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-center font-mono text-sm tracking-widest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">رمز عبور جدید سرپرست:</label>
                  <input
                    type="password"
                    required
                    value={recoveryNewPass}
                    onChange={(e) => setRecoveryNewPass(e.target.value)}
                    placeholder="حداقل ۶ نویسه"
                    className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-xs"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setRecoveryStep('params')}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    اصلاح اطلاعات
                  </button>
                  <button
                    type="submit"
                    disabled={isRecovering}
                    className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isRecovering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>تأیید و ثبت رمز جدید</span>
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
