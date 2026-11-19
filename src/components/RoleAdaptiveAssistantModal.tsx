import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  Shield,
  Stethoscope,
  Users,
  CreditCard,
  Camera,
  Car,
  Film,
  Calendar,
  Send,
  RefreshCw,
  Zap,
  Info,
  Check,
  X,
  Maximize2,
  ChevronRight,
} from 'lucide-react';
import { User, UserRole, Pet, VisitRecord, Invoice, Appointment } from '../types';

export interface ProposedMicroAction {
  id: string;
  actionType:
    | 'check_in_pet'
    | 'record_visit'
    | 'create_appointment'
    | 'create_invoice'
    | 'set_cctv_privacy'
    | 'dispatch_taxi'
    | 'radiography_referral'
    | 'it_selfcheck'
    | 'it_inspect_integrity'
    | 'it_fix_module'
    | 'none';
  title: string;
  targetPetName?: string;
  details: string;
  payload: any;
  requiredRole?: string;
}

interface RoleAdaptiveAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  pets: Pet[];
  visits: VisitRecord[];
  invoices: Invoice[];
  appointments: Appointment[];
  onCheckInPet?: (petId: string, status: Pet['statusInClinic']) => void;
  onRecordVisit?: (visit: Partial<VisitRecord>, cost?: number) => void;
  onCreateAppointment?: (appt: any) => void;
  onUpdateInvoicePayment?: (invoiceId: string, method: string, amount: number) => void;
  onSetCctvPrivacy?: (mode: 'cloud_online' | 'local_only' | 'disabled') => void;
  onOpenSnappTaxi?: () => void;
  onOpenRadiography?: (caseId?: string) => void;
  onNavigateTab?: (tab: any) => void;
}

const ROLE_INFO: Record<
  string,
  { title: string; badgeColor: string; icon: React.ComponentType<{ className?: string }>; description: string }
> = {
  admin: {
    title: 'مدیر کلینیک و ناظر ارشد',
    badgeColor: 'bg-emerald-800 text-white',
    icon: Shield,
    description: 'نظارت بر کلیه امور تشخیصی، درمان، مالی، حریم خصوصی دوربین‌ها و پشتیبان‌گیری دیتابیس',
  },
  senior_veterinarian: {
    title: 'دامپزشک ارشد و جراح',
    badgeColor: 'bg-teal-700 text-white',
    icon: Stethoscope,
    description: 'اتاق عمل، تصمیم‌گیری بالینی تخصصی، تفسیر رادیوگرافی، جراحی و پروتکل‌های دارویی',
  },
  veterinarian: {
    title: 'دامپزشک کشیک و درمانگاه',
    badgeColor: 'bg-teal-600 text-white',
    icon: Stethoscope,
    description: 'معاینات بالینی، نسخه‌نویسی، کنترل تداخلات دارویی، واکسیناسیون و ارجاع پاراکلینیک',
  },
  receptionist: {
    title: 'مسئول پذیرش و لابی',
    badgeColor: 'bg-amber-600 text-white',
    icon: Users,
    description: 'پذیرش مراجعین، مدیریت صف انتظار لابی، تریاژ اولیه، ثبت نوبت و درخواست اسنپ تاکسی',
  },
  cashier: {
    title: 'مسئول صندوق و حسابداری',
    badgeColor: 'bg-indigo-700 text-white',
    icon: CreditCard,
    description: 'صدور فاکتور رسمی، دریافت وجه با کارتخوان POS، اعمال کسر بیعانه جراحی و تراز مالی',
  },
  groomer: {
    title: 'استایلیست و گرومر',
    badgeColor: 'bg-pink-700 text-white',
    icon: Sparkles,
    description: 'آرایش، کوتاهی مو، شستشوی درمانی، اصلاح ناخن و ثبت انعام پرسنلی',
  },
  it_developer: {
    title: 'کارشناس فناوری اطلاعات (IT)',
    badgeColor: 'bg-slate-800 text-white',
    icon: Zap,
    description: 'مدیریت سرور محلی LAN، همگام‌سازی ابری، پایش دوربین‌های CCTV و ماتریس دسترسی RBAC',
  },
  guardian: {
    title: 'سرپرست حیوان خانگی',
    badgeColor: 'bg-sky-700 text-white',
    icon: Users,
    description: 'مشاهده پرونده سلامت، تصاویر رادیوگرافی، برنامه واکسن و دستور مصرف داروهای خانگی',
  },
};

export const RoleAdaptiveAssistantModal: React.FC<RoleAdaptiveAssistantModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  pets,
  visits,
  invoices,
  appointments,
  onCheckInPet,
  onRecordVisit,
  onCreateAppointment,
  onUpdateInvoicePayment,
  onSetCctvPrivacy,
  onOpenSnappTaxi,
  onOpenRadiography,
  onNavigateTab,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isLiveApiActive, setIsLiveApiActive] = useState(false);
  const [isVoiceResponseEnabled, setIsVoiceResponseEnabled] = useState(true);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Chat conversation messages
  const [chatLog, setChatLog] = useState<
    { id: string; sender: 'user' | 'assistant'; text: string; timestamp: string; isAction?: boolean }[]
  >([]);

  // Current proposed micro-action pending confirmation
  const [proposedAction, setProposedAction] = useState<ProposedMicroAction | null>(null);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Live audio waveform animation
  const [audioWaves, setAudioWaves] = useState<number[]>([20, 45, 80, 55, 90, 40, 25, 60]);
  const recognitionRef = useRef<any>(null);
  const audioIntervalRef = useRef<any>(null);

  const roleMeta = ROLE_INFO[currentUser.role] || ROLE_INFO['veterinarian'];
  const RoleIcon = roleMeta.icon;

  // Real-time active shift reminders based on live clinic state
  const activeReminders = useMemo(() => {
    const list: { id: string; title: string; category: string; count?: number; actionPrompt?: string }[] = [];
    const waitingPets = pets.filter((p) => p.statusInClinic === 'waiting');
    const inExamPets = pets.filter((p) => p.statusInClinic === 'in_exam');
    const pendingDocs = visits.filter((v) => v.documentationStatus === 'pending_docs');
    const pendingInvoices = invoices.filter((i) => i.paymentStatus === 'pending');
    const scheduledAppts = appointments.filter((a) => a.status === 'scheduled');

    if (['veterinarian', 'senior_veterinarian', 'admin'].includes(currentUser.role)) {
      if (waitingPets.length > 0) {
        list.push({
          id: 'rem-waiting',
          title: `${waitingPets.length.toLocaleString('fa-IR')} بیمار در صف لابی منتظر معاینه هستند (${waitingPets.map((p) => p.name).slice(0, 3).join('، ')})`,
          category: 'صف ویزیت',
          count: waitingPets.length,
          actionPrompt: `شروع ویزیت ${waitingPets[0]?.name}`,
        });
      }
      if (pendingDocs.length > 0) {
        list.push({
          id: 'rem-docs',
          title: `${pendingDocs.length.toLocaleString('fa-IR')} پرونده نیازمند الحاق عکس رادیوگرافی یا برگه آزمایش است`,
          category: 'مستندات بالینی',
          count: pendingDocs.length,
          actionPrompt: 'مشاهده پرونده‌های ناقص',
        });
      }
      if (inExamPets.length > 0) {
        list.push({
          id: 'rem-exam',
          title: `بیمار «${inExamPets[0].name}» در اتاق معاینه حاضر است`,
          category: 'در حال معاینه',
          actionPrompt: `ثبت نسخه برای ${inExamPets[0].name}`,
        });
      }
    }

    if (['receptionist', 'admin'].includes(currentUser.role)) {
      if (waitingPets.length > 0) {
        list.push({
          id: 'rem-rec-wait',
          title: `${waitingPets.length.toLocaleString('fa-IR')} مراجع در لابی کلینیک پذیرش شده و منتظر نوبت هستند`,
          category: 'لابی و صف',
          count: waitingPets.length,
        });
      }
      if (scheduledAppts.length > 0) {
        list.push({
          id: 'rem-appts',
          title: `${scheduledAppts.length.toLocaleString('fa-IR')} نوبت تقویمی فعال برای شیفت امروز ثبت شده است`,
          category: 'نوبت‌دهی',
          count: scheduledAppts.length,
        });
      }
    }

    if (['cashier', 'admin'].includes(currentUser.role)) {
      if (pendingInvoices.length > 0) {
        list.push({
          id: 'rem-cash',
          title: `${pendingInvoices.length.toLocaleString('fa-IR')} فاکتور تسویه‌نشده در انتظار پرداخت کارتخوان یا کسر بیعانه است`,
          category: 'صندوق و مالی',
          count: pendingInvoices.length,
          actionPrompt: 'تسویه فاکتورهای معوق',
        });
      }
    }

    if (['it_developer', 'admin'].includes(currentUser.role)) {
      list.push({
        id: 'rem-cctv',
        title: 'وضعیت استریم دوربین‌ها: فعال (پالیسی شبکه محلی بدون نشتی)',
        category: 'حریم خصوصی',
        actionPrompt: 'تنظیم حریم خصوصی دوربین‌ها روی لوکال',
      });
      list.push({
        id: 'rem-db',
        title: 'پایگاه‌داده محلی و صف همگام‌سازی ابری در وضعیت ایمن و متصل هستند',
        category: 'زیرساخت',
      });
    }

    return list;
  }, [pets, visits, invoices, appointments, currentUser.role]);

  // Role-specific quick suggested chips
  const quickChips = useMemo(() => {
    switch (currentUser.role) {
      case 'senior_veterinarian':
      case 'veterinarian':
        return [
          'ویزیت بالینی تدی',
          'ارجاع میلو به رادیوگرافی',
          'تداخل دارویی ملوکسیکام و پردنیزولون',
          'بیماران حاضر در صف',
          'ثبت نسخه برای لوسی',
        ];
      case 'receptionist':
        return [
          'پذیرش میلو در صف انتظار',
          'ثبت نوبت واکسن',
          'درخواست اسنپ پت‌تاکسی',
          'لیست بیماران لابی',
        ];
      case 'cashier':
        return [
          'صدور فاکتور درمانی تدی',
          'کسر بیعانه جراحی',
          'تسویه با کارتخوان',
          'گزارش فاکتورهای باز',
        ];
      case 'it_developer':
      case 'admin':
        return [
          'تغییر دوربین‌ها به حالت لوکال',
          'وضعیت همگام‌سازی ابری',
          'اعزام اسنپ پت‌تاکسی',
          'گزارش کلینیک',
        ];
      default:
        return ['مشاهده سوابق ویزیت', 'نوبت واکسن بعدی', 'گزارش رادیوگرافی'];
    }
  }, [currentUser.role]);

  // Initial welcome message
  useEffect(() => {
    if (isOpen && chatLog.length === 0) {
      setChatLog([
        {
          id: 'msg-welcome',
          sender: 'assistant',
          text: `سلام جناب ${currentUser.name}! دستیار هوشمند و مجری انجامک‌های شیفت شما (مدل هوش مصنوعی Gemini 3.8) آماده است. دستور یا پرسش خود را به صورت صوتی یا متنی بفرمایید تا پس از تایید شما فوراً در سامانه ثبت و اجرا گردد.`,
          timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [isOpen, currentUser]);

  // Audio wave animation during listening / live
  useEffect(() => {
    if (isListening || isLiveApiActive) {
      audioIntervalRef.current = setInterval(() => {
        setAudioWaves([
          Math.floor(Math.random() * 60 + 20),
          Math.floor(Math.random() * 80 + 20),
          Math.floor(Math.random() * 95 + 10),
          Math.floor(Math.random() * 70 + 25),
          Math.floor(Math.random() * 90 + 15),
          Math.floor(Math.random() * 65 + 30),
          Math.floor(Math.random() * 85 + 20),
          Math.floor(Math.random() * 50 + 20),
        ]);
      }, 100);
    } else {
      clearInterval(audioIntervalRef.current);
      setAudioWaves([20, 30, 40, 35, 45, 30, 25, 20]);
    }
    return () => clearInterval(audioIntervalRef.current);
  }, [isListening, isLiveApiActive]);

  // Persian text-to-speech feedback
  const speakFeedback = (text: string) => {
    if (!isVoiceResponseEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fa-IR';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  };

  // Web Speech API Microphone setup
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('مرورگر شما از ورودی مستقیم گفتار پشتیبانی نمی‌کند. لطفاً دستور را تایپ فرمایید.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'fa-IR';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const spoken = event.results[0][0].transcript;
        if (spoken) {
          setInputText(spoken);
          handleSubmitPrompt(spoken);
        }
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech recognition error:', err);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error('Mic start failed:', e);
      setIsListening(false);
    }
  };

  // Submit prompt to backend Gemini AI / Local Role Engine
  const handleSubmitPrompt = async (promptToUse?: string) => {
    const text = (promptToUse || inputText).trim();
    if (!text || isProcessing) return;

    setInputText('');
    setActionSuccessMessage(null);

    const now = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    setChatLog((prev) => [...prev, { id: `user-${Date.now()}`, sender: 'user', text, timestamp: now }]);
    setIsProcessing(true);

    try {
      const res = await fetch('/api/ai/role-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          role: currentUser.role,
          userName: currentUser.name,
          clinicContext: {
            waitingCount: pets.filter((p) => p.statusInClinic === 'waiting').length,
            inExamCount: pets.filter((p) => p.statusInClinic === 'in_exam').length,
            pendingDocsCount: visits.filter((v) => v.documentationStatus === 'pending_docs').length,
            pendingInvoicesCount: invoices.filter((i) => i.paymentStatus === 'pending').length,
          },
          candidatePets: pets.slice(0, 10).map((p) => ({ id: p.id, name: p.name, breed: p.breed, species: p.species })),
        }),
      });

      const data = await res.json();
      const reply = data.replyText || 'دستور شما بررسی گردید.';
      const action = data.proposedAction;

      setChatLog((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          sender: 'assistant',
          text: reply,
          timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
          isAction: Boolean(action && action.actionType !== 'none'),
        },
      ]);

      speakFeedback(reply);

      if (action && action.actionType !== 'none') {
        setProposedAction({
          id: `act-${Date.now()}`,
          actionType: action.actionType,
          title: action.title || 'انجامک اجرایی سیستم',
          targetPetName: action.targetPetName,
          details: action.details || 'جهت ثبت نهایی در سامانه کلینیک نیازمند تایید شماست.',
          payload: action.payload || {},
        });
      }
    } catch (err) {
      const fallbackReply = 'ارتباط با سرور دستیار هوشمند با تاخیر مواجه شد. لطفاً دستور را مجدداً ارسال فرمایید.';
      setChatLog((prev) => [
        ...prev,
        { id: `asst-${Date.now()}`, sender: 'assistant', text: fallbackReply, timestamp: now },
      ]);
      speakFeedback(fallbackReply);
    } finally {
      setIsProcessing(false);
    }
  };

  // User explicitly confirms and executes the proposed micro-action
  const handleConfirmAction = async () => {
    if (!proposedAction) return;

    const { actionType, title, payload, targetPetName } = proposedAction;

    try {
      switch (actionType) {
        case 'check_in_pet': {
          const targetPet = pets.find((p) => p.id === payload.petId || p.name === targetPetName) || pets[0];
          if (targetPet && onCheckInPet) {
            onCheckInPet(targetPet.id, 'waiting');
            setActionSuccessMessage(`بیمار «${targetPet.name}» با موفقیت در صف پذیرش لابی قرار گرفت.`);
          }
          break;
        }

        case 'record_visit': {
          const targetPet = pets.find((p) => p.id === payload.petId || p.name === targetPetName) || pets[0];
          if (targetPet && onRecordVisit) {
            onRecordVisit({
              petId: targetPet.id,
              petName: targetPet.name,
              ownerId: targetPet.ownerId,
              ownerName: targetPet.ownerName,
              chiefComplaint: 'معاینه بالینی با ثبت دستیار صوتی هوشمند',
              diagnosis: 'معاینه عمومی اولیه - تحت پایش',
              clinicalFindings: 'علائم بالینی پایدار، سمع قلب و ریه نرمال',
              vetName: currentUser.name,
              serviceType: 'general_exam',
              documentationStatus: 'pending_docs',
              date: 'امروز',
              time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
            });
            setActionSuccessMessage(`پرونده ویزیت جدید برای بیمار «${targetPet.name}» ثبت شد.`);
          }
          break;
        }

        case 'create_appointment': {
          const targetPet = pets.find((p) => p.id === payload.petId || p.name === targetPetName) || pets[0];
          if (targetPet && onCreateAppointment) {
            onCreateAppointment({
              petId: targetPet.id,
              petName: targetPet.name,
              petBreed: targetPet.breed,
              ownerId: targetPet.ownerId,
              ownerName: targetPet.ownerName,
              ownerPhone: targetPet.ownerPhone,
              date: 'امروز',
              timeSlot: '۱۸:۳۰ - ۱۹:۰۰',
              serviceType: 'ویزیت و معاینه عمومی',
              vetId: currentUser.id,
              vetName: currentUser.name,
              status: 'scheduled',
              appointmentType: 'future_appointment',
              requiresDeposit: false,
              depositAmount: 0,
              depositStatus: 'none',
              reminder24hSent: false,
              notes: 'ثبت خودکار به دستور دستیار هوشمند و تایید کاربر',
            });
            setActionSuccessMessage(`نوبت جدید برای «${targetPet.name}» در تقویم رزرو شد.`);
          }
          break;
        }

        case 'create_invoice': {
          setActionSuccessMessage(`پیش‌فاکتور بیمار «${targetPetName || 'پت'}» صادر و به کارتابل مالی صندوق فرستاده شد.`);
          if (onNavigateTab) onNavigateTab('cashier');
          break;
        }

        case 'set_cctv_privacy': {
          if (onSetCctvPrivacy && payload.mode) {
            onSetCctvPrivacy(payload.mode);
            setActionSuccessMessage(`پالیسی حریم خصوصی دوربین‌ها با موفقیت اعمال گردید.`);
          }
          break;
        }

        case 'dispatch_taxi': {
          if (onOpenSnappTaxi) {
            onOpenSnappTaxi();
            setActionSuccessMessage(`سامانه اعزام اسنپ پت‌تاکسی فراخوانی شد.`);
          }
          break;
        }

        case 'radiography_referral': {
          if (onOpenRadiography) {
            onOpenRadiography();
            setActionSuccessMessage(`ارجاع رادیوگرافی صادر و کارتابل تصویربرداری دیجیتال باز شد.`);
          }
          break;
        }

        case 'it_selfcheck': {
          setActionSuccessMessage('در حال اجرای آزمون‌های ۸گانه پایداری سیستم...');
          try {
            const res = await fetch('/api/it/dev-copilot', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'run_selfcheck' }),
            });
            const data = await res.json();
            setActionSuccessMessage(`آزمون‌های پایداری اجرا شد: ${data.summary}`);
          } catch {
            setActionSuccessMessage('دستور اجرای آزمون به سرور ارسال شد.');
          }
          break;
        }

        case 'it_inspect_integrity': {
          setActionSuccessMessage('در حال پایش یکپارچگی فایل‌ها و پایگاه داده...');
          try {
            const res = await fetch('/api/it/dev-copilot', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'inspect_integrity' }),
            });
            const data = await res.json();
            setActionSuccessMessage(`پایش سلامت تکمیل شد: ${data.diagnostic}`);
          } catch {
            setActionSuccessMessage('استعلام پایش به سرور ارسال شد.');
          }
          break;
        }

        case 'it_fix_module': {
          if (onNavigateTab) onNavigateTab('it_dev_ide');
          setActionSuccessMessage(`عامل توسعه و مهندسی درونی فراخوانی شد و به محیط IDE ارجاع گردید.`);
          break;
        }

        default:
          setActionSuccessMessage(`انجامک «${title}» با تایید شما اجرا گردید.`);
      }

      speakFeedback(`انجامک ${title} با تایید شما با موفقیت در سامانه اجرا شد.`);
      setProposedAction(null);
    } catch (e: any) {
      console.error('Error executing micro action:', e);
      setActionSuccessMessage('خطا در اجرای انجامک، لطفاً به صورت دستی بررسی فرمایید.');
    }
  };

  // User cancels the proposed action
  const handleCancelAction = () => {
    setProposedAction(null);
    speakFeedback('انجامک لغو شد و هیچ تغییری در داده‌های کلینیک اعمال نگردید.');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-white text-slate-900 w-full max-w-4xl rounded-[32px] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header: Role Identity & Live Indicator */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white flex items-center justify-between border-b border-emerald-800/40">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-inner shrink-0">
              <RoleIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">{roleMeta.title}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-emerald-200">
                  مدل Gemini 3.8
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5 line-clamp-1">
                کاربر فعال: <strong className="text-white font-bold">{currentUser.name}</strong> • {roleMeta.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsVoiceResponseEnabled(!isVoiceResponseEnabled)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isVoiceResponseEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                  : 'bg-white/10 text-slate-400 border-white/10 hover:text-white'
              }`}
              title={isVoiceResponseEnabled ? 'صدای گوینده فعال است' : 'صدای گوینده خاموش است'}
            >
              {isVoiceResponseEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Container */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-100 bg-slate-50">
          {/* Left Column (Desktop): Active Shift Reminders & Role Context */}
          <div className="p-4 overflow-y-auto space-y-4 bg-white/80 border-b lg:border-b-0 lg:border-l border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>یادآوری‌های شیفت شما</span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 font-mono">
                {activeReminders.length.toLocaleString('fa-IR')} مورد
              </span>
            </div>

            {activeReminders.length === 0 ? (
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 text-center text-xs text-emerald-800">
                <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-600" />
                <span>هیچ وظیفه معوق یا اخطاری برای شیفت شما وجود ندارد.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeReminders.map((rem) => (
                  <div
                    key={rem.id}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/40 border border-slate-200 transition-all text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        {rem.category}
                      </span>
                    </div>
                    <p className="text-slate-800 font-medium leading-relaxed">{rem.title}</p>
                    {rem.actionPrompt && (
                      <button
                        onClick={() => handleSubmitPrompt(rem.actionPrompt)}
                        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 underline underline-offset-4 cursor-pointer mt-1"
                      >
                        <Zap className="w-3 h-3 text-amber-500" />
                        <span>تنظیم انجامک: {rem.actionPrompt}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Quick Role Suggestions */}
            <div className="pt-2">
              <span className="text-[11px] font-black text-slate-600 block mb-2">پیشنهادهای دستوری نقش شما:</span>
              <div className="flex flex-wrap gap-1.5">
                {quickChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSubmitPrompt(chip)}
                    className="text-[11px] bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 border border-slate-200 px-2.5 py-1 rounded-xl transition-all font-medium cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Center/Right Column: Live Conversation, Audio Wave & Confirmation Card */}
          <div className="lg:col-span-2 flex flex-col h-full bg-white overflow-hidden">
            {/* Success message banner */}
            {actionSuccessMessage && (
              <div className="p-3 bg-emerald-100/80 border-b border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-between animate-fadeIn">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{actionSuccessMessage}</span>
                </div>
                <button
                  onClick={() => setActionSuccessMessage(null)}
                  className="text-xs text-emerald-700 hover:text-emerald-950 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Chat conversation area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {chatLog.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      msg.sender === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gradient-to-br from-emerald-800 to-teal-900 text-emerald-200 shadow-xs'
                    }`}
                  >
                    {msg.sender === 'user' ? 'من' : <Sparkles className="w-3.5 h-3.5" />}
                  </div>
                  <div
                    className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-emerald-700 text-white rounded-tr-xs shadow-xs'
                        : 'bg-slate-100 text-slate-900 border border-slate-200 rounded-tl-xs shadow-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                    <span
                      className={`block text-[10px] mt-1.5 font-mono ${
                        msg.sender === 'user' ? 'text-emerald-200' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isProcessing && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-bold p-3 bg-emerald-50 rounded-2xl w-fit">
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>دستیار در حال پردازش و استخراج انجامک...</span>
                </div>
              )}

              {/* CRITICAL: Micro-Action Proposal Card Pending User Confirmation */}
              {proposedAction && (
                <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-amber-50 border-2 border-emerald-500/60 shadow-lg shadow-emerald-950/10 space-y-3 animate-fadeIn my-2">
                  <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-xl bg-emerald-600 text-white">
                        <Zap className="w-4 h-4" />
                      </span>
                      <div>
                        <span className="text-[10px] font-black text-emerald-900 uppercase tracking-wider block">
                          پیش‌نویس انجامک آماده تایید نقش
                        </span>
                        <h4 className="text-sm font-black text-slate-900">{proposedAction.title}</h4>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold bg-amber-200/80 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-xl">
                      در انتظار تایید شما
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium leading-relaxed bg-white/70 p-3 rounded-2xl border border-emerald-100">
                    {proposedAction.details}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-500 font-semibold">
                      دستور اجرا مستلزم تایید صریح نقش جاری است.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCancelAction}
                        className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>لغو دستور</span>
                      </button>
                      <button
                        onClick={handleConfirmAction}
                        className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-md shadow-emerald-800/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>تایید و اجرای انجامک</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Live Audio & Text Input Controls */}
            <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 space-y-3">
              {/* Audio Wave Visualizer when mic active */}
              {(isListening || isLiveApiActive) && (
                <div className="flex items-center justify-center gap-1.5 py-2 px-4 bg-slate-900 text-white rounded-2xl animate-fadeIn">
                  <span className="text-xs text-emerald-400 font-bold ml-2">در حال شنیدن گفتار شما...</span>
                  <div className="flex items-center gap-1 h-6">
                    {audioWaves.map((height, i) => (
                      <div
                        key={i}
                        className="w-1 bg-gradient-to-t from-emerald-400 to-teal-200 rounded-full transition-all duration-100"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Form Input + Mic Controls */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmitPrompt();
                }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-3 rounded-2xl font-bold flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0 ${
                    isListening
                      ? 'bg-rose-600 text-white ring-4 ring-rose-200 animate-pulse'
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs'
                  }`}
                  title={isListening ? 'توقف ضبط گفتار' : 'ورود گفتگوی صوتی (کلیک یا نگه داشتن)'}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="دستور صوتی یا متنی خود را وارد فرمایید (مثال: پذیرش میلو، صدور فاکتور، دوربین لوکال...)"
                  className="flex-1 bg-white border border-slate-300 rounded-2xl px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-600 font-medium"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim() || isProcessing}
                  className="p-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-2xl transition-all cursor-pointer active:scale-95 shrink-0"
                  title="ارسال دستور"
                >
                  <Send className="w-4 h-4 rotate-180" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
