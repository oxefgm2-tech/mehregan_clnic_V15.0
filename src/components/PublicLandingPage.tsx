/// <reference types="vite/client" />
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Lock,
  User,
  KeyRound,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Phone,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Pause,
  Play,
  Heart,
  Music,
  Volume2,
  VolumeX,
  Camera,
  ShieldCheck,
  ShoppingBag,
  BookOpen,
} from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { ActiveLivenessBiometricModal } from './ActiveLivenessBiometricModal';

const IS_DEV_ENV = import.meta.env.DEV;
const BOOTSTRAP_TEST_TOKEN = import.meta.env.DEV
  ? String(import.meta.env.VITE_AUTH_BOOTSTRAP_TOKEN || '').trim()
  : '';
const CAN_SHOW_DEV_AUTOFILL =
  IS_DEV_ENV &&
  Boolean(BOOTSTRAP_TEST_TOKEN) &&
  !BOOTSTRAP_TEST_TOKEN.startsWith('disabled-');

interface SlideItem {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  tag: string;
  image1920: string;
  image960: string;
  alt: string;
}

const SLIDES: SlideItem[] = [
  {
    id: 'dogs',
    name: 'سگ‌های وفادار',
    title: 'مراقبت بالینی پیشرفته با مهر و آرامش',
    subtitle: 'همراه شما در حفظ سلامت، شادابی و نشاط همراهان باوفایتان در محیطی تخصصی و گرم',
    tag: 'تخصصی داخلی و جراحی',
    image1920: '/media/landing/dog-play-01-1920.webp',
    image960: '/media/landing/dog-play-01-960.webp',
    alt: 'سگ‌های خانگی شاد در حال بازی و دویدن در فضای سبز',
  },
  {
    id: 'cat',
    name: 'گربه‌سانان خانگی',
    title: 'محیطی آرام، امن و اختصاصی برای گربه‌ها',
    subtitle: 'معاینات تشخیصی دقیق، دندان‌پزشکی، انگل‌تراپی و واکسیناسیون بدون استرس محیطی',
    tag: 'کلینیک آرام و بدون استرس',
    image1920: '/media/landing/cat-warm-02-1920.webp',
    image960: '/media/landing/cat-warm-02-960.webp',
    alt: 'گربه خانگی زیبا و آرام در فضای امن و گرم کلینیک',
  },
  {
    id: 'birds',
    name: 'پرندگان زینتی و اگزوتیک',
    title: 'بخش تخصصی پرندگان و طوطی‌سانان',
    subtitle: 'پایش سلامت، تعیین جنسیت، تغذیه اصولی و درمان اختصاصی طوطی برزیلی، عروس هلندی و مرغ مینا',
    tag: 'طب پرندگان زینتی',
    image1920: '/media/landing/birds-exotic-03-1920.webp',
    image960: '/media/landing/birds-exotic-03-960.webp',
    alt: 'طوطی برزیلی و عروس هلندی زیبا و شاداب روی شاخه طبیعی',
  },
  {
    id: 'rabbit',
    name: 'خرگوش و جوندگان',
    title: 'طب پیشگیرانه و دندان‌پزشکی پستانداران کوچک',
    subtitle: 'بررسی تخصصی رشد دندان‌ها، رژیم فیبر، جراحی و مراقبت‌های دوره‌ای خرگوش و خوکچه هندی',
    tag: 'سلامت پستانداران کوچک',
    image1920: '/media/landing/rabbit-playful-04-1920.webp',
    image960: '/media/landing/rabbit-playful-04-960.webp',
    alt: 'خرگوش خانگی پرانرژی و دوست‌داشتنی در چمنزار شبدر',
  },
  {
    id: 'turtle',
    name: 'لاک‌پشت و خزندگان',
    title: 'مراقبت‌های زیستی و درمانی خزندگان خانگی',
    subtitle: 'تنظیم دمایی و نوری، پایش پوسته، بررسی کلسیم و سلامت استخوانی لاک‌پشت‌های خانگی',
    tag: 'طب حیوانات خاص و خزندگان',
    image1920: '/media/landing/turtle-friendly-05-1920.webp',
    image960: '/media/landing/turtle-friendly-05-960.webp',
    alt: 'لاک‌پشت خانگی سالم در حال حرکت آرام روی سنگ‌های آفتاب‌گیر',
  },
  {
    id: 'squirrel',
    name: 'سنجاب و حیوانات خاص',
    title: 'تشخیص دقیق بالینی و رادیولوژی دیجیتال',
    subtitle: 'تجهیزات مدرن تصویربرداری تشخیصی و راهنمایی تخصصی نگهداری سالم حیوانات خانگی',
    tag: 'رادیولوژی و تصویربرداری دیجیتال',
    image1920: '/media/landing/squirrel-curious-06-1920.webp',
    image960: '/media/landing/squirrel-curious-06-960.webp',
    alt: 'سنجاب خانگی باهوش و کنجکاو در نور گرم طبیعی',
  },
];

interface PublicLandingPageProps {
  onLoginSuccess: (user: any, token: string) => void;
  currentUserRole?: string;
  onOpenInviteModal?: () => void;
  onNavigate?: (path: string) => void;
}

export const PublicLandingPage: React.FC<PublicLandingPageProps> = ({
  onLoginSuccess,
  currentUserRole,
  onOpenInviteModal,
  onNavigate,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Login form state
  const [biometricLoginEnabled, setBiometricLoginEnabled] = useState(false);
  const [activeLoginTab, setActiveLoginTab] = useState<'staff' | 'guardian' | 'pet'>('staff');
  const [isLivenessModalOpen, setIsLivenessModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCardExpanded, setIsCardExpanded] = useState(true);

  useEffect(() => {
    apiClient
      .getDualVerifyPolicy()
      .then((res) => {
        if (res?.success && res.policy) {
          setBiometricLoginEnabled(Boolean(res.policy.biometricLoginEnabled));
        }
      })
      .catch(() => undefined);
  }, []);

  // Temporary password change state
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changePassError, setChangePassError] = useState<string | null>(null);
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Local Audio Player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Idle Collapse: 8 seconds of inactivity collapses login card; any activity expands it
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  const resetIdleTimer = useCallback(() => {
    setIsCardExpanded(true);
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = setTimeout(() => {
      setIsCardExpanded(false);
    }, 8000);
  }, []);

  useEffect(() => {
    const onUserActivity = () => {
      resetIdleTimer();
    };

    window.addEventListener('mousemove', onUserActivity);
    window.addEventListener('keydown', onUserActivity);
    window.addEventListener('touchstart', onUserActivity);
    window.addEventListener('click', onUserActivity);

    // Initial 8-second countdown
    idleTimerRef.current = setTimeout(() => {
      setIsCardExpanded(false);
    }, 8000);

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('mousemove', onUserActivity);
      window.removeEventListener('keydown', onUserActivity);
      window.removeEventListener('touchstart', onUserActivity);
      window.removeEventListener('click', onUserActivity);
    };
  }, [resetIdleTimer]);

  const totalSlides = SLIDES.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Slideshow auto-advance with tab visibility & prefers-reduced-motion checks
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || isPaused) return;

    let timer: NodeJS.Timeout;

    const startTimer = () => {
      timer = setInterval(() => {
        if (document.visibilityState === 'visible') {
          nextSlide();
        }
      }, 6000);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        clearInterval(timer);
      } else {
        startTimer();
      }
    };

    startTimer();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPaused, nextSlide]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    setTouchStartX(null);
  };

  // Local calming audio toggle (interaction-driven)
  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => setIsPlayingAudio(false));
    }
  };

  // Login handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setLoginError('لطفاً نام کاربری و رمز عبور را وارد فرمایید.');
      return;
    }
    setLoginError(null);
    setIsSubmitting(true);

    try {
      const res = await apiClient.login(username.trim(), password);
      if (res.mustChangePassword) {
        setMustChangePassword(true);
        setTempToken(res.token);
        setIsSubmitting(false);
        return;
      }
      onLoginSuccess(res.user, res.token);
    } catch (err: any) {
      setLoginError(err.message || 'نام کاربری یا رمز عبور اشتباه است.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Change password handler
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setChangePassError('رمز عبور جدید باید حداقل ۸ نویسه باشد.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setChangePassError('تکرار رمز عبور با رمز جدید همخوانی ندارد.');
      return;
    }

    setChangePassError(null);
    setIsChangingPass(true);

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tempToken}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'خطا در ثبت رمز عبور جدید');
      }

      const loginRes = await apiClient.login(username.trim(), newPassword);
      onLoginSuccess(loginRes.user, loginRes.token);
    } catch (err: any) {
      setChangePassError(err.message || 'خطا در تغییر رمز عبور.');
    } finally {
      setIsChangingPass(false);
    }
  };

  const activeSlide = SLIDES[currentSlide];
  const canViewAdminOwnerLinks = currentUserRole === 'admin' || currentUserRole === 'owner' || currentUserRole === 'guardian';

  return (
    <main
      className="relative w-full h-screen min-h-[640px] overflow-hidden bg-slate-950 text-white font-sans select-none"
      dir="rtl"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="صفحه اصلی کلینیک اختصاصی حیوانات خانگی مهرگان"
    >
      {/* Background Slideshow Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 pointer-events-auto z-10' : 'opacity-0 pointer-events-none z-0'
              }`}
            >
              <picture>
                <source
                  media="(min-width: 1024px)"
                  srcSet={slide.image1920}
                  type="image/webp"
                />
                <source
                  media="(max-width: 1023px)"
                  srcSet={slide.image960}
                  type="image/webp"
                />
                <img
                  src={slide.image1920}
                  alt={slide.alt}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-10000 ease-out"
                />
              </picture>
            </div>
          );
        })}

        {/* Dual Dark Overlays for Extreme Legibility & Depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/40 z-20 pointer-events-none" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-950/50 to-slate-950/80 z-20 pointer-events-none" />
      </div>

      {/* Top Header Bar */}
      <header className="relative z-30 w-full px-6 py-5 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 p-0.5 shadow-lg shadow-emerald-950/50 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Heart className="w-5 h-5 text-emerald-400 fill-emerald-400" />
            </div>
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-black tracking-tight text-white drop-shadow-md">
              کلینیک اختصاصی حیوانات خانگی مهرگان
            </h1>
            <p className="text-xs text-emerald-300/90 font-medium">
              مرکز تشخیصی، درمانی و جراحی تخصصی حیوانات خانگی اصفهان
            </p>
          </div>
        </div>

        {/* Header Controls: Public Storefront + Local Ambient Audio + Slide Pause */}
        <div className="flex items-center gap-2">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-xs font-bold text-emerald-100 transition-all backdrop-blur-md cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-300" />
                <span>فروشگاه پت‌شاپ</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/petcareguides')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition-all backdrop-blur-md cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-300" />
                <span className="hidden sm:inline">راهنمای نگهداری</span>
              </button>
            </>
          )}
          {/* Local Calming Music Player with preload=none */}
          <button
            type="button"
            onClick={toggleAudio}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-emerald-500/20 border border-white/20 text-xs font-bold text-white transition-all backdrop-blur-md shadow-sm"
            aria-label={isPlayingAudio ? 'قطع نوای آرامش‌بخش کلینیک' : 'پخش نوای آرامش‌بخش کلینیک'}
            title="پخش موسیقی آرامش‌بخش کلینیک (فایل محلی)"
          >
            {isPlayingAudio ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span className="hidden sm:inline">نوای ملایم کلینیک</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-300" />
                <span className="hidden sm:inline">پخش نوای آرامش‌بخش</span>
              </>
            )}
          </button>
          <audio ref={audioRef} preload="none" loop src="/audio/ambient-calm.mp3" />

          {/* Slideshow Pause Toggle */}
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-all backdrop-blur-md"
            title={isPaused ? 'ادامه اسلایدها' : 'توقف موقت اسلایدها'}
            aria-label={isPaused ? 'پخش خودکار اسلایدها' : 'توقف خودکار اسلایدها'}
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Visual Content: Typography & Clinic Contact */}
      <section
        className="relative z-30 max-w-2xl px-6 md:px-12 pt-8 md:pt-14 pb-24 md:pb-32 flex flex-col justify-end min-h-[calc(100vh-180px)] pointer-events-none"
        aria-live="polite"
      >
        <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold backdrop-blur-md mb-4 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>{activeSlide.tag}</span>
        </div>

        <h2 className="text-3xl md:text-5xl font-black text-white leading-tight md:leading-[1.25] tracking-tight drop-shadow-lg mb-4">
          {activeSlide.title}
        </h2>

        <p className="text-base md:text-lg text-slate-200/90 leading-relaxed font-normal drop-shadow-md mb-6 max-w-xl">
          {activeSlide.subtitle}
        </p>

        {/* Address and Contact Block */}
        <div className="pointer-events-auto bg-slate-900/70 border border-white/15 backdrop-blur-md rounded-2xl p-4 md:p-5 max-w-xl shadow-xl flex flex-col gap-2.5">
          <div className="flex items-start gap-2.5 text-xs md:text-sm text-slate-200">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>اصفهان، خیابان توحید میانی، حدفاصل مهرداد و شریعتی، کوچه ۲۲ (مشکلانی)</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-slate-300 pt-1 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="font-semibold text-white dir-ltr">۰۳۱-۳۶۲۹۲۲۷۸</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span>پشتیبانی:</span>
              <span className="font-semibold text-white dir-ltr">۰۹۳۰۲۱۸۲۰۰۴</span>
            </div>
            <a
              href="https://nshn.ir/32_bZnCYQxaMFQ"
              target="_blank"
              rel="noopener noreferrer"
              className="mr-auto inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
            >
              <span>مسیریابی نشان</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Slideshow Progress Indicators & Navigation */}
        <div className="pointer-events-auto mt-6 flex items-center gap-3">
          <button
            onClick={prevSlide}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-md active:scale-95"
            aria-label="اسلاید قبلی"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2" role="tablist">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                role="tab"
                aria-selected={idx === currentSlide}
                aria-label={`اسلاید ${idx + 1}: ${slide.name}`}
                onClick={() => setCurrentSlide(idx)}
                className={`transition-all duration-300 rounded-full h-2 ${
                  idx === currentSlide
                    ? 'w-8 bg-emerald-400 shadow-sm shadow-emerald-400/50'
                    : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
          <button
            onClick={nextSlide}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-md active:scale-95"
            aria-label="اسلاید بعدی"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs text-slate-400 font-mono mr-2">
            ۰{currentSlide + 1} / ۰{totalSlides}
          </span>
        </div>
      </section>

      {/* Physical Left & Bottom Docked Login Control with 8-second Idle Collapse */}
      <aside
        style={{ left: '1.75rem', bottom: '1.75rem' }}
        className="fixed z-40 w-[380px] max-w-[calc(100vw-2rem)] md:max-w-[400px] right-auto top-auto"
        aria-label="بخش ورود پرسنل و کادر درمان"
      >
        <div
          className={`bg-slate-950/90 hover:bg-slate-950/95 border border-emerald-500/30 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-slate-950/80 transition-all duration-500 ease-in-out ${
            isCardExpanded ? 'p-5 md:p-6 opacity-100 max-h-[640px]' : 'p-3.5 opacity-90 max-h-16 overflow-hidden cursor-pointer'
          }`}
          onClick={() => {
            if (!isCardExpanded) {
              setIsCardExpanded(true);
              resetIdleTimer();
            }
          }}
        >
          {/* Header row of login box */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400 shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  {!biometricLoginEnabled || activeLoginTab === 'staff'
                    ? 'ورود کادر درمان و پرسنل'
                    : activeLoginTab === 'guardian'
                    ? 'ورود سرپرست بیمار'
                    : 'شناسایی و احراز هویت پت'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {isCardExpanded
                    ? biometricLoginEnabled
                      ? 'احراز هویت بیومتریک و پرونده مهرگان'
                      : 'دسترسی امن به سامانه پرونده کلینیک مهرگان'
                    : 'جهت باز شدن کلیک نمایید'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsCardExpanded((prev) => !prev);
              }}
              className="text-xs font-bold text-slate-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-white/10 transition-colors"
              aria-expanded={isCardExpanded}
            >
              {isCardExpanded ? 'جمع‌کردن' : 'بازکردن'}
            </button>
          </div>

          {/* Form Content - smoothly hidden when collapsed */}
          {isCardExpanded && (
            <div className="animate-fadeIn">
              {/* 3-Route Navigation Tabs (only displayed once biometric login is enabled) */}
              {biometricLoginEnabled && (
                <div className="grid grid-cols-3 gap-1 bg-slate-900/90 p-1 rounded-2xl border border-white/10 mb-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLoginTab('staff');
                      setLoginError(null);
                      resetIdleTimer();
                    }}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeLoginTab === 'staff'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ۱. کادر درمان
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLoginTab('guardian');
                      setLoginError(null);
                      resetIdleTimer();
                    }}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeLoginTab === 'guardian'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ۲. سرپرست
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLoginTab('pet');
                      setLoginError(null);
                      resetIdleTimer();
                    }}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeLoginTab === 'pet'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ۳. ورود پت
                  </button>
                </div>
              )}

              {loginError && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Active Liveness Biometric Verification (hidden until enrollment rollout is ready & enabled) */}
              {biometricLoginEnabled && (
                <>
                  <div className="mb-3.5 p-3 rounded-2xl bg-gradient-to-br from-emerald-950/70 via-slate-900/90 to-teal-950/70 border border-emerald-500/40 shadow-inner">
                    <div className="flex items-center justify-between text-xs font-black text-emerald-300 mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>مسیر اصلی: احراز هویت بیومتریک زنده</span>
                      </span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        فعال سرور
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed mb-2.5">
                      {activeLoginTab === 'staff'
                        ? 'تشخیص چهره با ویدئوی ۲ تا ۴ ثانیه‌ای و چالش فعال تصادفی سرور (پلک/چرخش سر) جهت ممانعت از جعل.'
                        : activeLoginTab === 'guardian'
                        ? 'احراز هویت سرپرست با چهره زنده و چالش فعال سرور، یا ورود با Passkey سخت‌افزاری دستگاه.'
                        : 'شناسایی پت توسط سرپرست یا پرسنل از روی نقش بینی سگ یا چهره گربه و تنفس زنده.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsLivenessModalOpen(true);
                        resetIdleTimer();
                      }}
                      className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-950/60 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>
                        {activeLoginTab === 'pet'
                          ? 'فعال‌سازی دوربین و شناسایی بیومتریک پت'
                          : 'ورود بیومتریک با تشخیص زنده بودن'}
                      </span>
                    </button>
                  </div>

                  <div className="text-[11px] font-bold text-slate-400 flex items-center gap-2 mb-2">
                    <div className="h-px bg-white/10 flex-1" />
                    <span>مسیر جایگزین: ورود با کلمه عبور</span>
                    <div className="h-px bg-white/10 flex-1" />
                  </div>
                </>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3" noValidate>
                <div>
                  <label
                    htmlFor="clinic-username"
                    className="block text-xs font-bold text-slate-300 mb-1.5"
                  >
                    نام کاربری یا کدملی
                  </label>
                  <div className="relative">
                    <input
                      id="clinic-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        resetIdleTimer();
                      }}
                      placeholder="نام کاربری شما"
                      required
                      className="w-full h-11 pl-3 pr-10 rounded-xl bg-slate-900/80 border border-white/20 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all font-mono dir-ltr text-right"
                    />
                    <User className="absolute right-3 top-3 w-5 h-5 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="clinic-password"
                    className="block text-xs font-bold text-slate-300 mb-1.5"
                  >
                    کلمه عبور
                  </label>
                  <div className="relative">
                    <input
                      id="clinic-password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        resetIdleTimer();
                      }}
                      placeholder="••••••••••••"
                      required
                      className="w-full h-11 pl-3 pr-10 rounded-xl bg-slate-900/80 border border-white/20 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all font-mono dir-ltr text-right"
                    />
                    <KeyRound className="absolute right-3 top-3 w-5 h-5 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Submit Button (48px height per accessibility requirements) */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>در حال بررسی...</span>
                    </>
                  ) : (
                    <>
                      <span>ورود به سامانه</span>
                      <ArrowRight className="w-4 h-4 rotate-180" />
                    </>
                  )}
                </button>

                {import.meta.env.DEV && CAN_SHOW_DEV_AUTOFILL ? (
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('dr.bayati');
                        setPassword(BOOTSTRAP_TEST_TOKEN);
                        setLoginError(null);
                        resetIdleTimer();
                      }}
                      className="text-[11px] text-emerald-400/90 hover:text-emerald-300 underline underline-offset-4 font-bold transition-colors cursor-pointer"
                    >
                      تکمیل خودکار حساب دکتر بیاتی (مدیر کلینیک)
                    </button>
                  </div>
                ) : null}
              </form>

              {/* Two links under login box: strictly display:none unless role is admin or owner/guardian */}
              <div
                style={{ display: canViewAdminOwnerLinks ? 'block' : 'none' }}
                className="mt-3.5 pt-3 border-t border-white/10 space-y-2 text-center text-xs"
              >
                <div>
                  <a
                    href="/guardian-portal"
                    className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4"
                  >
                    مشاهده آنلاین پرونده و تصاویر گرافی
                  </a>
                </div>
                {onOpenInviteModal && (
                  <div>
                    <button
                      type="button"
                      onClick={onOpenInviteModal}
                      className="text-teal-400 hover:text-teal-300 font-semibold underline underline-offset-4"
                    >
                      پذیرش دعوت‌نامه کادر درمان و همکاران
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Force Password Change Modal */}
      {mustChangePassword && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 shadow-2xl text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black">الزام تغییر رمز عبور موقت</h3>
                <p className="text-xs text-slate-400">لطفاً برای ادامه رمز جدید خود را تعیین فرمایید.</p>
              </div>
            </div>

            {changePassError && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{changePassError}</span>
              </div>
            )}

            <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">رمز عبور جدید</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="حداقل ۸ نویسه"
                  required
                  className="w-full h-11 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">تکرار رمز عبور جدید</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="تکرار رمز عبور جدید"
                  required
                  className="w-full h-11 px-3 rounded-xl bg-slate-950 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMustChangePassword(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/20 text-slate-300 hover:text-white text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isChangingPass}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-lg shadow-emerald-900/50 flex items-center gap-2"
                >
                  {isChangingPass ? 'در حال ثبت...' : 'ثبت رمز و ورود'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Liveness Biometric Modal for 3-route entry (mounted only when enabled) */}
      {biometricLoginEnabled && (
        <ActiveLivenessBiometricModal
          isOpen={isLivenessModalOpen}
          onClose={() => setIsLivenessModalOpen(false)}
          targetRole={activeLoginTab}
          onLoginSuccess={(user, token) => {
            onLoginSuccess(user, token);
          }}
          onFallbackToPassword={(suggested) => {
            if (suggested) setUsername(suggested);
            setIsCardExpanded(true);
          }}
        />
      )}
    </main>
  );
};
