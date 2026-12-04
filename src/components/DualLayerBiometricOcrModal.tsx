import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  Upload,
  ShieldCheck,
  Fingerprint,
  ScanText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  X,
  RefreshCw,
  UserCheck,
  Sparkles,
  Eye,
} from 'lucide-react';
import {
  startRegistration,
  startAuthentication,
  browserSupportsWebAuthn,
} from '@simplewebauthn/browser';
import {
  Pet,
  DualBiometricOcrPolicy,
  DEFAULT_DUAL_BIOMETRIC_OCR_POLICY,
  DualVerifyReconcileResult,
  OcrDocumentType,
} from '../types';
import { apiClient } from '../services/apiClient';

export interface DualLayerBiometricOcrModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: 'reception_checkin' | 'guardian_portal' | 'guardian_transfer';
  targetPet?: Pet | null;
  policy?: DualBiometricOcrPolicy;
  canEnrollBiometric?: boolean;
  enrollOnly?: boolean;
  onEnrolled?: () => void;
  onVerifiedMatch?: (result: DualVerifyReconcileResult) => void;
}

interface ImageQualityMetrics {
  sharpnessVariance: number;
  meanLuminance: number;
  glareRatio: number;
  sizeKb: number;
  passedGate: boolean;
  gateMessage: string;
}

/**
 * Crops the image center ROI to 512x512, evaluates discrete Laplacian variance (blur)
 * and ITU-R BT.709 luminance (darkness / wet-nose glare), and encodes to WebP.
 */
function preprocessFrameOnCanvas(
  source: HTMLVideoElement | HTMLImageElement,
  sourceWidth: number,
  sourceHeight: number,
  cropSquareRoi: boolean
): { dataUrl: string; metrics: ImageQualityMetrics } {
  const canvas = document.createElement('canvas');
  const targetSize = 512;
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('مرورگر از پردازش دوبعدی Canvas پشتیبانی نمی‌کند.');
  }

  if (cropSquareRoi) {
    const side = Math.min(sourceWidth, sourceHeight) * 0.78;
    const sx = Math.max(0, (sourceWidth - side) / 2);
    const sy = Math.max(0, (sourceHeight - side) / 2);
    ctx.drawImage(source, sx, sy, side, side, 0, 0, targetSize, targetSize);
  } else {
    ctx.drawImage(source, 0, 0, sourceWidth, sourceHeight, 0, 0, targetSize, targetSize);
  }

  const imgData = ctx.getImageData(0, 0, targetSize, targetSize);
  const data = imgData.data;
  const gray = new Float32Array(targetSize * targetSize);

  let lumSum = 0;
  let glarePixels = 0;
  const totalPixels = targetSize * targetSize;

  for (let i = 0; i < totalPixels; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    gray[i] = y;
    lumSum += y;
    if (y > 246) glarePixels += 1;
  }

  const meanLuminance = Math.round((lumSum / totalPixels) * 10) / 10;
  const glareRatio = Math.round((glarePixels / totalPixels) * 1000) / 10;

  // Discrete 3x3 Laplacian variance on stride-2 grid for fast blur detection
  let lapSum = 0;
  let lapSqSum = 0;
  let count = 0;
  for (let y = 2; y < targetSize - 2; y += 2) {
    for (let x = 2; x < targetSize - 2; x += 2) {
      const idx = y * targetSize + x;
      const lap =
        gray[idx - targetSize] +
        gray[idx + targetSize] +
        gray[idx - 1] +
        gray[idx + 1] -
        4 * gray[idx];
      lapSum += lap;
      lapSqSum += lap * lap;
      count += 1;
    }
  }
  const lapMean = count > 0 ? lapSum / count : 0;
  const sharpnessVariance =
    count > 0 ? Math.round(Math.max(0, lapSqSum / count - lapMean * lapMean) * 10) / 10 : 0;

  const dataUrl = canvas.toDataURL('image/webp', 0.82);
  const base64Part = dataUrl.split(',')[1] || '';
  const sizeKb = Math.max(1, Math.round((base64Part.length * 3) / 4 / 1024));

  let passedGate = true;
  let gateMessage = 'کیفیت وضوح و نور ناحیهٔ هدف مطلوب است.';

  if (meanLuminance < 26) {
    passedGate = false;
    gateMessage = 'تصویر بیش از حد تاریک است؛ نور محیط را بیشتر کنید.';
  } else if (glareRatio > 28) {
    passedGate = false;
    gateMessage = 'بازتاب شدید نور روی سطح مرطوب بینی تشخیص داده شد؛ زاویه را کمی تغییر دهید.';
  } else if (sharpnessVariance < 16) {
    passedGate = false;
    gateMessage = 'تصویر تار است (لرزش دست یا حرکت حیوان)؛ لطفاً کادر را ثابت نگه دارید.';
  }

  return {
    dataUrl,
    metrics: {
      sharpnessVariance,
      meanLuminance,
      glareRatio,
      sizeKb,
      passedGate,
      gateMessage,
    },
  };
}

export const DualLayerBiometricOcrModal: React.FC<DualLayerBiometricOcrModalProps> = ({
  isOpen,
  onClose,
  workflow,
  targetPet,
  policy = DEFAULT_DUAL_BIOMETRIC_OCR_POLICY,
  canEnrollBiometric = false,
  enrollOnly = false,
  onEnrolled,
  onVerifiedMatch,
}) => {
  const [biometricChannel, setBiometricChannel] = useState<'pet_camera' | 'guardian_webauthn'>(
    enrollOnly || workflow === 'reception_checkin' ? 'pet_camera' : 'guardian_webauthn'
  );
  const [speciesHint, setSpeciesHint] = useState<'سگ' | 'گربه'>(
    targetPet?.species === 'گربه' ? 'گربه' : 'سگ'
  );

  // Layer 1 state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [petRoiDataUrl, setPetRoiDataUrl] = useState<string>('');
  const [petMetrics, setPetMetrics] = useState<ImageQualityMetrics | null>(null);
  const [bypassQualityGate, setBypassQualityGate] = useState(false);
  const [biometricProofToken, setBiometricProofToken] = useState<string>('');
  const [webauthnStatusText, setWebauthnStatusText] = useState<string>('');
  const [isWebauthnBusy, setIsWebauthnBusy] = useState(false);
  const [hasEnrolledTemplate, setHasEnrolledTemplate] = useState<boolean>(false);

  // Layer 2 (OCR) state
  const [selectedDocType, setSelectedDocType] = useState<Exclude<OcrDocumentType, 'UNKNOWN'>>(
    policy.allowedOcrDocumentTypes[0] || 'PET_PASSPORT_MICROCHIP'
  );
  const [ocrImageDataUrl, setOcrImageDataUrl] = useState<string>('');
  const [ocrImageSizeKb, setOcrImageSizeKb] = useState<number>(0);
  const [manualMicrochip, setManualMicrochip] = useState<string>('');
  const [manualRecordNo, setManualRecordNo] = useState<string>('');
  const [manualNationalId, setManualNationalId] = useState<string>('');
  const [manualGuardianPhone, setManualGuardianPhone] = useState<string>('');

  // Execution & Verdict state
  const [isReconciling, setIsReconciling] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [reconcileResult, setReconcileResult] = useState<DualVerifyReconcileResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }
    setSpeciesHint(targetPet?.species === 'گربه' ? 'گربه' : 'سگ');
    setBiometricChannel(enrollOnly || workflow === 'reception_checkin' ? 'pet_camera' : 'guardian_webauthn');
    setReconcileResult(null);
    setFeedbackError(null);
    setFeedbackSuccess(null);

    if (targetPet?.id) {
      apiClient
        .getDualVerifyStatus(targetPet.id)
        .then((res) => {
          if (res?.success) {
            setHasEnrolledTemplate((res.petTemplates || []).length > 0);
          }
        })
        .catch(() => undefined);
    } else {
      setHasEnrolledTemplate(false);
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, targetPet?.id, targetPet?.species, workflow, stopCamera]);

  if (!isOpen) return null;

  const startLiveCamera = async () => {
    setFeedbackError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1024 },
          height: { ideal: 1024 },
        },
        audio: false,
      });
      streamRef.current = mediaStream;
      setIsCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setFeedbackError(
        'دسترسی مستقیم به دوربین امکان‌پذیر نشد. می‌توانید تصویر پوزه/چهره را از فایل بارگذاری کنید.'
      );
    }
  };

  const captureFromVideo = () => {
    const vid = videoRef.current;
    if (!vid || !vid.videoWidth) return;
    try {
      const { dataUrl, metrics } = preprocessFrameOnCanvas(
        vid,
        vid.videoWidth,
        vid.videoHeight,
        true
      );
      setPetRoiDataUrl(dataUrl);
      setPetMetrics(metrics);
      stopCamera();
    } catch (err: any) {
      setFeedbackError(err?.message || 'خطا در برش ناحیهٔ هدف.');
    }
  };

  const handlePetFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedbackError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const { dataUrl, metrics } = preprocessFrameOnCanvas(
            img,
            img.naturalWidth || img.width,
            img.naturalHeight || img.height,
            true
          );
          setPetRoiDataUrl(dataUrl);
          setPetMetrics(metrics);
        } catch (err: any) {
          setFeedbackError(err?.message || 'خطا در پیش‌پردازش تصویر حیوان.');
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleOcrFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedbackError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const { dataUrl, metrics } = preprocessFrameOnCanvas(
            img,
            img.naturalWidth || img.width,
            img.naturalHeight || img.height,
            false
          );
          setOcrImageDataUrl(dataUrl);
          setOcrImageSizeKb(metrics.sizeKb);
        } catch (err: any) {
          setFeedbackError(err?.message || 'خطا در فشرده‌سازی تصویر مدرک.');
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleRegisterPasskey = async () => {
    if (!browserSupportsWebAuthn()) {
      setFeedbackError('مرورگر یا دستگاه فعلی از استاندارد WebAuthn / Passkey پشتیبانی نمی‌کند.');
      return;
    }
    setIsWebauthnBusy(true);
    setFeedbackError(null);
    try {
      const optRes = await apiClient.getWebAuthnRegisterOptions(targetPet?.id);
      if (!optRes.success || !optRes.options || !optRes.challengeId) {
        throw new Error(optRes.error || 'خطا در دریافت چالش ثبت Passkey.');
      }
      const attResp = await startRegistration({ optionsJSON: optRes.options });
      const verRes = await apiClient.verifyWebAuthnRegistration({
        challengeId: optRes.challengeId,
        response: attResp,
        petId: targetPet?.id,
        guardianPhone: targetPet?.ownerPhone,
        deviceLabel: 'کلید بیومتریک دستگاه سرپرست',
      });
      if (!verRes.success) {
        throw new Error(verRes.error || 'ثبت کلید بیومتریک تأیید نشد.');
      }
      setWebauthnStatusText('کلید Passkey دستگاه ثبت شد. اکنون دکمهٔ «احراز با حسگر بیومتریک» را بزنید.');
      setFeedbackSuccess('کلید عمومی WebAuthn سرپرست بدون ذخیرهٔ تصویر زیستی ثبت شد.');
    } catch (err: any) {
      setFeedbackError(err?.message || 'عملیات ثبت Passkey لغو یا با خطا مواجه شد.');
    } finally {
      setIsWebauthnBusy(false);
    }
  };

  const handleAuthenticatePasskey = async () => {
    if (!browserSupportsWebAuthn()) {
      setFeedbackError('مرورگر فعلی از WebAuthn پشتیبانی نمی‌کند.');
      return;
    }
    setIsWebauthnBusy(true);
    setFeedbackError(null);
    try {
      const optRes = await apiClient.getWebAuthnAuthOptions({
        petId: targetPet?.id,
        identifier: targetPet?.ownerPhone,
      });
      if (!optRes.success || !optRes.options || !optRes.challengeId) {
        throw new Error(optRes.error || 'خطا در صدور چالش امضای Passkey.');
      }
      const asseResp = await startAuthentication({ optionsJSON: optRes.options });
      const verRes = await apiClient.verifyWebAuthnAuthentication({
        challengeId: optRes.challengeId,
        response: asseResp,
      });
      if (!verRes.success || !verRes.biometricProofToken) {
        throw new Error(verRes.error || 'امضای بیومتریک دستگاه تأیید نشد.');
      }
      setBiometricProofToken(verRes.biometricProofToken);
      setWebauthnStatusText('امضای سخت‌افزاری سرپرست تأیید شد (لایهٔ ۱ آماده).');
    } catch (err: any) {
      setFeedbackError(err?.message || 'احراز هویت با حسگر دستگاه انجام نشد.');
    } finally {
      setIsWebauthnBusy(false);
    }
  };

  const handleDirectEnrollPet = async () => {
    const enrollPetId = reconcileResult?.matchedPet?.petId || targetPet?.id;
    if (!enrollPetId || !petRoiDataUrl) {
      setFeedbackError('برای ثبت الگوی مرجع، پروندهٔ مشخص و تصویر واضح ناحیهٔ هدف الزامی است.');
      return;
    }
    setIsEnrolling(true);
    setFeedbackError(null);
    try {
      const res = enrollOnly
        ? await apiClient.enrollPetProfileBiometric(enrollPetId, {
            petImageBase64: petRoiDataUrl,
            species: targetPet?.species || speciesHint,
          })
        : await apiClient.enrollPetBiometric({
            petId: enrollPetId,
            petImageBase64: petRoiDataUrl,
            species: targetPet?.species || speciesHint,
          });
      if (!res.success) {
        throw new Error(res.error || 'خطا در ثبت الگوی بیومتریک.');
      }
      setHasEnrolledTemplate(true);
      setFeedbackSuccess(res.message || 'الگوی مرجع بیومتریک پت در پروفایل ذخیره شد.');
      if (onEnrolled) onEnrolled();
    } catch (err: any) {
      setFeedbackError(err?.message || 'خطا در ذخیرهٔ الگوی بیومتریک حیوان.');
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleExecuteReconciliation = async () => {
    setFeedbackError(null);
    setFeedbackSuccess(null);

    if (biometricChannel === 'pet_camera') {
      if (!petRoiDataUrl) {
        setFeedbackError('لطفاً در لایهٔ اول تصویر ناحیهٔ بینی/پوزه حیوان را ثبت یا بارگذاری کنید.');
        return;
      }
      if (petMetrics && !petMetrics.passedGate && !bypassQualityGate) {
        setFeedbackError(
          `گارد کیفیت کلاینت مانع ارسال تصویر کم‌کیفیت شد: ${petMetrics.gateMessage}`
        );
        return;
      }
    } else if (!biometricProofToken) {
      setFeedbackError('لطفاً در لایهٔ اول ابتدا امضای Passkey سرپرست را انجام دهید.');
      return;
    }

    const hasStructuredFallback = Boolean(
      manualMicrochip.trim() ||
        manualRecordNo.trim() ||
        manualNationalId.trim() ||
        manualGuardianPhone.trim()
    );

    if (!ocrImageDataUrl && !hasStructuredFallback) {
      setFeedbackError('در لایهٔ دوم تصویر مدرک (شناسنامه/کارت ملی/کارت پرونده) را بارگذاری نمایید.');
      return;
    }

    setIsReconciling(true);
    try {
      const structuredOcr: Record<string, any> = {
        documentType: selectedDocType,
      };
      if (manualMicrochip.trim()) structuredOcr.microchipCode = manualMicrochip.trim();
      if (manualRecordNo.trim()) structuredOcr.clinicRecordNumber = manualRecordNo.trim();
      if (manualNationalId.trim()) structuredOcr.nationalIdNumber = manualNationalId.trim();
      if (manualGuardianPhone.trim()) structuredOcr.guardianPhone = manualGuardianPhone.trim();

      const res = await apiClient.reconcileDualVerify({
        workflow,
        expectedPetId: targetPet?.id,
        speciesHint: targetPet?.species || speciesHint,
        ...(biometricChannel === 'pet_camera'
          ? { petImageBase64: petRoiDataUrl }
          : { biometricProofToken }),
        ...(ocrImageDataUrl ? { ocrImageBase64: ocrImageDataUrl } : {}),
        structuredOcr,
      });

      if (!res.success) {
        throw new Error(res.error || 'خطا در اجرای موتور تطبیق دولایه.');
      }
      setReconcileResult(res);
    } catch (err: any) {
      setFeedbackError(err?.message || 'خطا در ارتباط با موتور تطبیق سرور.');
    } finally {
      setIsReconciling(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1B2418]/75 backdrop-blur-xs overflow-y-auto"
      dir="rtl"
    >
      <div className={`bg-[#FAFBF7] text-[#2D3A27] w-full ${enrollOnly ? 'max-w-xl' : 'max-w-4xl'} rounded-2xl border border-[#D5DDD0] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]`}>
        {/* Header */}
        <div className="bg-[#2D3A27] text-[#F7F8F3] px-5 py-4 flex items-center justify-between border-b border-[#3E5236]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4A6741] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black">
                {enrollOnly
                  ? 'معرفی و اسکن پارامترهای بیومتریک پت در پروفایل'
                  : 'احراز هویت و تطبیق دولایه (بیومتریک پت/سرپرست + خوانش هوشمند OCR)'}
              </h3>
              <p className="text-[11px] text-[#B8C9B0] mt-0.5">
                {targetPet
                  ? `پروندهٔ هدف: ${targetPet.name} (${targetPet.species} • سرپرست: ${targetPet.ownerName})`
                  : 'جستجو و انطباق متقاطع روی پرونده‌های واقعی کلینیک دامپزشکی مهرگان'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#D0DDD0] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="بستن پنجره"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {feedbackError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{feedbackError}</span>
            </div>
          )}

          {feedbackSuccess && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{feedbackSuccess}</span>
            </div>
          )}

          <div className={`grid grid-cols-1 ${enrollOnly ? '' : 'lg:grid-cols-2'} gap-5`}>
            {/* LAYER 1: BIOMETRIC */}
            <div className="bg-white rounded-2xl border border-[#E6E9DF] p-4 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#E6E9DF] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#2D3A27] text-white text-[11px] font-bold tabular-nums">
                      {enrollOnly ? 'اسکن پروفایل' : 'لایه ۱'}
                    </span>
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#2D3A27]">
                      {enrollOnly ? 'اسکن بینی سگ یا پوزه و چشم گربه' : 'سیگنال بیومتریک (پت یا سرپرست)'}
                    </h4>
                  </div>
                  {targetPet && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        hasEnrolledTemplate
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {hasEnrolledTemplate ? 'الگوی مرجع ثبت‌شده' : 'فاقد الگوی قبلی'}
                    </span>
                  )}
                </div>

                {/* Channel Switcher (hidden in enrollOnly mode) */}
                {!enrollOnly && (
                <div className="grid grid-cols-2 gap-2 bg-[#F7F8F3] p-1 rounded-xl border border-[#E6E9DF]">
                  <button
                    type="button"
                    onClick={() => setBiometricChannel('pet_camera')}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      biometricChannel === 'pet_camera'
                        ? 'bg-[#4A6741] text-white'
                        : 'text-[#5C7457] hover:text-[#2D3A27]'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>بینی سگ / چهره گربه</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopCamera();
                      setBiometricChannel('guardian_webauthn');
                    }}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      biometricChannel === 'guardian_webauthn'
                        ? 'bg-[#4A6741] text-white'
                        : 'text-[#5C7457] hover:text-[#2D3A27]'
                    }`}
                  >
                    <Fingerprint className="w-3.5 h-3.5" />
                    <span>Passkey سرپرست</span>
                  </button>
                </div>
                )}

                {biometricChannel === 'pet_camera' ? (
                  <div className="space-y-3">
                    {!targetPet && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#5C7457]">گونهٔ هدف برای کادر کالبدشناختی:</span>
                        <div className="flex items-center gap-1.5">
                          {(['سگ', 'گربه'] as const).map((sp) => (
                            <button
                              key={sp}
                              type="button"
                              onClick={() => setSpeciesHint(sp)}
                              className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                                speciesHint === sp
                                  ? 'bg-[#2D3A27] text-white border-[#2D3A27]'
                                  : 'bg-[#F7F8F3] text-[#5C7457] border-[#D5DDD0]'
                              }`}
                            >
                              {sp === 'سگ' ? 'سگ (Rhinarium)' : 'گربه (Periocular)'}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Viewport / Preview */}
                    <div className="relative aspect-square max-h-60 mx-auto w-full bg-[#182015] rounded-xl overflow-hidden border border-[#D5DDD0] flex items-center justify-center">
                      {isCameraActive ? (
                        <>
                          <video
                            ref={videoRef}
                            className="w-full h-full object-cover"
                            playsInline
                            muted
                          />
                          {/* 512x512 ROI Reticle Guide */}
                          <div className="absolute inset-6 border-2 border-dashed border-emerald-400/90 rounded-2xl pointer-events-none flex items-end justify-center pb-2">
                            <span className="bg-black/65 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-md">
                              {(targetPet?.species || speciesHint) === 'گربه'
                                ? 'کادر تمام‌رخ پوزه و دور چشم گربه (512×512)'
                                : 'کادر ماکرو سطح بینی سگ در فاصله ۱۰-۱۵ سانتی‌متری'}
                            </span>
                          </div>
                        </>
                      ) : petRoiDataUrl ? (
                        <img
                          src={petRoiDataUrl}
                          alt="برش ناحیه بیومتریک حیوان"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-4 text-[#A3B899] text-xs space-y-1.5">
                          <Camera className="w-8 h-8 mx-auto opacity-75" />
                          <p className="font-bold text-white">کادر پیش‌پردازش ۵۱۲×۵۱۲ پیکسل</p>
                          <p className="text-[11px]">
                            فقط برش فشردهٔ WebP پس از عبور از گارد تاری و نور ارسال می‌شود
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Camera & Upload Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      {!isCameraActive ? (
                        <button
                          type="button"
                          onClick={startLiveCamera}
                          className="flex-1 bg-[#4A6741] hover:bg-[#3A5332] text-white text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>دوربین زنده</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={captureFromVideo}
                          className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>ثبت و برش ROI</span>
                        </button>
                      )}

                      <label className="flex-1 bg-[#F7F8F3] hover:bg-[#E6E9DF] text-[#2D3A27] border border-[#D5DDD0] text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>بارگذاری تصویر</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePetFileSelect}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Client-side Quality Gate Readout */}
                    {petMetrics && (
                      <div
                        className={`p-2.5 rounded-xl border text-[11px] space-y-1.5 ${
                          petMetrics.passedGate
                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                            : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{petMetrics.gateMessage}</span>
                          <span className="font-mono tabular-nums">{petMetrics.sizeKb} KB</span>
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-mono tabular-nums opacity-85">
                          <span>Laplacian: {petMetrics.sharpnessVariance}</span>
                          <span>Luminance: {petMetrics.meanLuminance}</span>
                          <span>Glare: {petMetrics.glareRatio}%</span>
                        </div>
                        {!petMetrics.passedGate && (
                          <label className="flex items-center gap-1.5 pt-1 text-[11px] font-bold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={bypassQualityGate}
                              onChange={(e) => setBypassQualityGate(e.target.checked)}
                            />
                            <span>ارسال با وجود هشدار کیفیت محیطی</span>
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 py-2">
                    <div className="p-3.5 rounded-xl bg-[#F7F8F3] border border-[#E6E9DF] text-xs text-[#2D3A27] space-y-1.5 leading-relaxed">
                      <div className="font-extrabold flex items-center gap-1.5">
                        <Fingerprint className="w-4 h-4 text-[#4A6741]" />
                        <span>استاندارد رمزنگاری FIDO2 / WebAuthn</span>
                      </div>
                      <p className="text-[11px] text-[#5C7457]">
                        اثر انگشت یا چهرهٔ سرپرست صرفاً در تراشهٔ امن دستگاه شخصی او بررسی شده و در سرور کلینیک فقط کلید عمومی رمزنگاری ذخیره می‌گردد (مصرف توکن هوش مصنوعی: صفر).
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isWebauthnBusy}
                        onClick={handleAuthenticatePasskey}
                        className="bg-[#4A6741] hover:bg-[#384E31] text-white text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {isWebauthnBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Fingerprint className="w-4 h-4" />
                        )}
                        <span>احراز با حسگر دستگاه</span>
                      </button>

                      <button
                        type="button"
                        disabled={isWebauthnBusy}
                        onClick={handleRegisterPasskey}
                        className="bg-[#F7F8F3] hover:bg-[#E6E9DF] text-[#2D3A27] border border-[#D5DDD0] text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <UserCheck className="w-4 h-4 text-[#4A6741]" />
                        <span>ثبت Passkey جدید</span>
                      </button>
                    </div>

                    {webauthnStatusText && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                        {webauthnStatusText}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Optional direct enrollment for reception/vet on a selected pet */}
              {canEnrollBiometric && targetPet && biometricChannel === 'pet_camera' && petRoiDataUrl && (
                <div className="pt-3 border-t border-[#E6E9DF] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#5C7457]">
                    ثبت مستقیم الگوی مرجع روی پروندهٔ «{targetPet.name}»:
                  </span>
                  <button
                    type="button"
                    disabled={isEnrolling}
                    onClick={handleDirectEnrollPet}
                    className="px-3 py-1.5 rounded-xl bg-[#2D3A27] hover:bg-[#1E281A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isEnrolling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{hasEnrolledTemplate ? 'به‌روزرسانی الگو' : 'ثبت الگوی بیومتریک'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* LAYER 2: DOCUMENT OCR (hidden in enrollOnly mode) */}
            {!enrollOnly && (
            <div className="bg-white rounded-2xl border border-[#E6E9DF] p-4 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#E6E9DF] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#4A6741] text-white text-[11px] font-bold tabular-nums">
                      لایه ۲
                    </span>
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#2D3A27]">
                      خوانش نوری مدارک هویتی و بهداشتی (OCR)
                    </h4>
                  </div>
                  <ScanText className="w-4 h-4 text-[#4A6741]" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#4B5E43] mb-1">
                    نوع مدرک مورد اسکن:
                  </label>
                  <select
                    value={selectedDocType}
                    onChange={(e) => setSelectedDocType(e.target.value as any)}
                    className="w-full bg-[#F7F8F3] border border-[#D5DDD0] rounded-xl px-3 py-2 text-xs font-bold text-[#2D3A27] outline-hidden focus:border-[#4A6741]"
                  >
                    {policy.allowedOcrDocumentTypes.includes('PET_PASSPORT_MICROCHIP') && (
                      <option value="PET_PASSPORT_MICROCHIP">
                        شناسنامه بهداشتی حیوان و برچسب کد میکروچیپ ۱۵ رقمی
                      </option>
                    )}
                    {policy.allowedOcrDocumentTypes.includes('CLINIC_CARD_OR_RECORD_NO') && (
                      <option value="CLINIC_CARD_OR_RECORD_NO">
                        کارت نوبت یا شماره پرونده چاپی کلینیک مهرگان
                      </option>
                    )}
                    {policy.allowedOcrDocumentTypes.includes('GUARDIAN_NATIONAL_ID') && (
                      <option value="GUARDIAN_NATIONAL_ID">
                        کارت ملی یا مدرک هویتی سرپرست (با کنترل Modulo-11)
                      </option>
                    )}
                  </select>
                </div>

                {/* OCR Image Upload / Preview */}
                <div className="relative h-40 w-full bg-[#F7F8F3] rounded-xl border border-dashed border-[#B8C9B0] overflow-hidden flex items-center justify-center">
                  {ocrImageDataUrl ? (
                    <>
                      <img
                        src={ocrImageDataUrl}
                        alt="تصویر مدرک جهت OCR"
                        className="w-full h-full object-contain bg-black/5"
                      />
                      <span className="absolute bottom-2 left-2 bg-[#2D3A27]/85 text-white text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-md">
                        WebP • {ocrImageSizeKb} KB
                      </span>
                    </>
                  ) : (
                    <div className="text-center p-4 text-[#5C7457] text-xs space-y-1">
                      <ScanText className="w-7 h-7 mx-auto text-[#4A6741]" />
                      <p className="font-bold">تصویر مدرک را بارگذاری یا با دوربین موبایل ثبت کنید</p>
                      <p className="text-[11px]">ارقام فارسی و لاتین در سمت سرور نرمال‌سازی می‌شوند</p>
                    </div>
                  )}
                </div>

                <label className="w-full bg-[#F7F8F3] hover:bg-[#E6E9DF] text-[#2D3A27] border border-[#D5DDD0] text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#4A6741]" />
                  <span>انتخاب یا عکس‌برداری از مدرک فیزیکی</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleOcrFileSelect}
                    className="hidden"
                  />
                </label>

                {/* Complementary fallback fields when label is torn/damaged */}
                <div className="pt-2 border-t border-[#E6E9DF] space-y-2">
                  <div className="text-[11px] font-bold text-[#5C7457]">
                    فیلدهای کمکی (اختیاری — در صورت مخدوش بودن برچسب چاپی):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedDocType === 'PET_PASSPORT_MICROCHIP' && (
                      <input
                        type="text"
                        value={manualMicrochip}
                        onChange={(e) => setManualMicrochip(e.target.value)}
                        placeholder="کد میکروچیپ ۱۵ رقمی..."
                        className="bg-[#F7F8F3] border border-[#D5DDD0] rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#2D3A27] outline-hidden"
                      />
                    )}
                    {selectedDocType === 'CLINIC_CARD_OR_RECORD_NO' && (
                      <input
                        type="text"
                        value={manualRecordNo}
                        onChange={(e) => setManualRecordNo(e.target.value)}
                        placeholder="کد پرونده (مثلاً pet-1 یا کد قدیم)..."
                        className="bg-[#F7F8F3] border border-[#D5DDD0] rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#2D3A27] outline-hidden"
                      />
                    )}
                    {selectedDocType === 'GUARDIAN_NATIONAL_ID' && (
                      <input
                        type="text"
                        value={manualNationalId}
                        onChange={(e) => setManualNationalId(e.target.value)}
                        placeholder="کد ملی ۱۰ رقمی سرپرست..."
                        maxLength={10}
                        className="bg-[#F7F8F3] border border-[#D5DDD0] rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#2D3A27] outline-hidden"
                      />
                    )}
                    <input
                      type="tel"
                      value={manualGuardianPhone}
                      onChange={(e) => setManualGuardianPhone(e.target.value)}
                      placeholder="موبایل سرپرست (اختیاری)..."
                      className="bg-[#F7F8F3] border border-[#D5DDD0] rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#2D3A27] outline-hidden"
                    />
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* RECONCILIATION VERDICT PANEL */}
          {reconcileResult && (
            <div
              className={`rounded-2xl border-2 p-4 space-y-3 ${
                reconcileResult.verdict === 'VERIFIED_DUAL_MATCH'
                  ? 'bg-emerald-50/90 border-emerald-500 text-emerald-950'
                  : reconcileResult.verdict === 'ENROLL_SUGGESTED'
                  ? 'bg-sky-50/90 border-sky-400 text-sky-950'
                  : reconcileResult.verdict === 'CONFLICT_BLOCKED'
                  ? 'bg-rose-50 border-rose-500 text-rose-950'
                  : 'bg-amber-50 border-amber-400 text-amber-950'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {reconcileResult.verdict === 'VERIFIED_DUAL_MATCH' && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  )}
                  {reconcileResult.verdict === 'ENROLL_SUGGESTED' && (
                    <Sparkles className="w-5 h-5 text-sky-700 shrink-0" />
                  )}
                  {reconcileResult.verdict === 'MANUAL_REVIEW_REQUIRED' && (
                    <Eye className="w-5 h-5 text-amber-700 shrink-0" />
                  )}
                  {reconcileResult.verdict === 'CONFLICT_BLOCKED' && (
                    <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                  )}
                  <div>
                    <h4 className="text-sm font-black">{reconcileResult.verdictTitleFa}</h4>
                    <p className="text-xs mt-0.5 leading-relaxed">{reconcileResult.verdictExplanationFa}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
                  {reconcileResult.biometricScore !== null && (
                    <span className="px-2 py-0.5 rounded-md bg-white/80 border border-black/10 font-bold">
                      شباهت بیومتریک: {Math.round(reconcileResult.biometricScore * 100)}%
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-white/80 border border-black/10 font-bold">
                    اطمینان OCR: {Math.round((reconcileResult.extractedOcr?.ocrConfidence || 0) * 100)}%
                  </span>
                </div>
              </div>

              {/* Extracted OCR Metadata Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-black/10 text-[11px]">
                <div>
                  <span className="opacity-70">نوع مدرک: </span>
                  <strong className="font-mono">{reconcileResult.extractedOcr.documentType}</strong>
                </div>
                {reconcileResult.extractedOcr.microchipCode && (
                  <div>
                    <span className="opacity-70">میکروچیپ: </span>
                    <strong className="font-mono tabular-nums">
                      {reconcileResult.extractedOcr.microchipCode}
                    </strong>
                  </div>
                )}
                {reconcileResult.extractedOcr.nationalIdMasked && (
                  <div>
                    <span className="opacity-70">کد ملی پوشیده: </span>
                    <strong className="font-mono tabular-nums">
                      {reconcileResult.extractedOcr.nationalIdMasked}
                    </strong>
                  </div>
                )}
                <div>
                  <span className="opacity-70">کد ممیزی: </span>
                  <strong className="font-mono">{reconcileResult.auditId.slice(-10)}</strong>
                </div>
              </div>

              {/* Action Buttons per Verdict */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                {reconcileResult.verdict === 'ENROLL_SUGGESTED' &&
                  reconcileResult.matchedPet &&
                  canEnrollBiometric &&
                  petRoiDataUrl && (
                    <button
                      type="button"
                      disabled={isEnrolling}
                      onClick={async () => {
                        await handleDirectEnrollPet();
                        if (onVerifiedMatch) onVerifiedMatch(reconcileResult);
                      }}
                      className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {isEnrolling ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>ثبت الگوی بیومتریک روی پرونده «{reconcileResult.matchedPet.petName}» و ادامه</span>
                    </button>
                  )}

                {(reconcileResult.verdict === 'VERIFIED_DUAL_MATCH' ||
                  reconcileResult.verdict === 'ENROLL_SUGGESTED' ||
                  (reconcileResult.verdict === 'MANUAL_REVIEW_REQUIRED' && reconcileResult.matchedPet)) &&
                  onVerifiedMatch && (
                    <button
                      type="button"
                      onClick={() => onVerifiedMatch(reconcileResult)}
                      className="px-4 py-2 rounded-xl bg-[#2D3A27] hover:bg-[#1E281A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>
                        {reconcileResult.verdict === 'MANUAL_REVIEW_REQUIRED'
                          ? 'تأیید چشمی متصدی و اعمال روی پرونده'
                          : 'اعمال نتیجه و ادامه فرایند'}
                      </span>
                    </button>
                  )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-white border-t border-[#E6E9DF] flex items-center justify-between gap-3">
          <div className="text-[11px] text-[#5C7457] tabular-nums">
            آستانهٔ تطبیق بیومتریک: <strong>{Math.round(policy.petBiometricMinSimilarity * 100)}%</strong> • آستانهٔ OCR:{' '}
            <strong>{Math.round(policy.ocrMinConfidence * 100)}%</strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#5C7457] hover:bg-[#F7F8F3] cursor-pointer"
            >
              بستن
            </button>
            {!enrollOnly && (
              <button
                type="button"
                disabled={isReconciling}
                onClick={handleExecuteReconciliation}
                className="px-5 py-2.5 rounded-xl bg-[#4A6741] hover:bg-[#384E31] text-white text-xs font-black flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                {isReconciling ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                <span>اجرای تطبیق متقاطع دولایه</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
