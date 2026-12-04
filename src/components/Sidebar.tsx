import React from 'react';
import {
  LayoutDashboard,
  Mic,
  PhoneCall,
  PawPrint,
  CalendarCheck,
  Stethoscope,
  Building2,
  ReceiptText,
  Clock3,
  Camera,
  Printer,
  Sparkles,
  Video,
  CloudUpload,
  User,
  LogOut,
  ChevronLeft,
  ShoppingBag,
  Code2,
  Layers,
  ClipboardList,
  Radio,
  Film,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  BookOpen,
  Package,
} from 'lucide-react';
import { UserRole } from '../types';

export type TabId =
  | 'dashboard'
  | 'staff_tasks'
  | 'internal_messenger'
  | 'surgery_suite'
  | 'grooming_suite'
  | 'pet_shop'
  | 'voice_secretary'
  | 'reception_pets'
  | 'appointments'
  | 'medical_records'
  | 'radiography'
  | 'boarding'
  | 'cashier'
  | 'it_dev_ide'
  | 'attendance'
  | 'visitor_camera'
  | 'print_templates'
  | 'ai_vet_assistant'
  | 'dvr_cctv'
  | 'cloud_migration'
  | 'owner_portal'
  | 'shop_storefront'
  | 'order_tracking'
  | 'pet_care_guides';

export const HIDDEN_TABS = new Set<string>();

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  userRole: UserRole;
  pendingBoardingTasks: number;
  waitingPetsCount: number;
  unreadAlertsCount: number;
  onLogout?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  userRole,
  pendingBoardingTasks,
  waitingPetsCount,
  unreadAlertsCount,
  onLogout,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const menuItems = [
    {
      id: 'dashboard' as TabId,
      label: 'میز کار و داشبورد',
      icon: LayoutDashboard,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'doctor', 'groomer', 'receptionist', 'reception', 'cashier', 'accountant', 'petshop_purchasing', 'petshop_sales', 'guardian', 'owner', 'viewer', 'pet'],
    },
    {
      id: 'staff_tasks' as TabId,
      label: 'کارتابل تیکت و ارجاع وظایف',
      icon: ClipboardList,
      badge: 'ماموریت پرسنل',
      badgeColor: 'bg-emerald-100 text-emerald-800 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'doctor', 'groomer', 'receptionist', 'reception', 'cashier', 'accountant', 'petshop_purchasing', 'petshop_sales', 'guardian', 'owner', 'viewer', 'pet'],
    },
    {
      id: 'internal_messenger' as TabId,
      label: 'پیام‌رسان و کانال صوتی',
      icon: Radio,
      badge: 'لایو + فورس',
      badgeColor: 'bg-teal-100 text-teal-800 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'doctor', 'groomer', 'receptionist', 'reception', 'cashier', 'accountant', 'petshop_purchasing', 'petshop_sales', 'guardian', 'owner', 'viewer', 'pet'],
    },
    {
      id: 'surgery_suite' as TabId,
      label: 'اتاق عمل و جراحی OR',
      icon: Stethoscope,
      badge: 'پایش صوتی & حیاتی',
      badgeColor: 'bg-rose-200 text-rose-950 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'receptionist'],
    },
    {
      id: 'grooming_suite' as TabId,
      label: 'استایلینگ و گرومینگ',
      icon: Sparkles,
      badge: 'ژورنال + پورتفولیو',
      badgeColor: 'bg-teal-200 text-teal-950 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'groomer', 'receptionist', 'cashier'],
    },
    {
      id: 'pet_shop' as TabId,
      label: 'پت‌شاپ، تامین و انبارداری (MDI)',
      icon: ShoppingBag,
      badge: 'چندتب + Vision AI',
      badgeColor: 'bg-amber-100 text-amber-900 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'petshop_purchasing', 'petshop_sales', 'receptionist', 'cashier', 'veterinarian'],
    },
    {
      id: 'shop_storefront' as TabId,
      label: 'فروشگاه آنلاین پت‌شاپ',
      icon: ShoppingBag,
      badge: 'کاتالوگ + سبد خرید',
      badgeColor: 'bg-emerald-100 text-emerald-900 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'doctor', 'groomer', 'receptionist', 'reception', 'cashier', 'accountant', 'petshop_purchasing', 'petshop_sales', 'guardian', 'owner', 'viewer', 'pet'],
    },
    {
      id: 'order_tracking' as TabId,
      label: 'پیگیری سفارشات آنلاین',
      icon: Package,
      badge: 'تایم‌لاین ۴ مرحله‌ای',
      badgeColor: 'bg-sky-100 text-sky-900 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'doctor', 'groomer', 'receptionist', 'reception', 'cashier', 'accountant', 'petshop_purchasing', 'petshop_sales', 'guardian', 'owner', 'viewer', 'pet'],
    },
    {
      id: 'pet_care_guides' as TabId,
      label: 'راهنمای نگهداری حیوانات',
      icon: BookOpen,
      badge: '۲۰ مقاله تخصصی',
      badgeColor: 'bg-indigo-100 text-indigo-900 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'doctor', 'groomer', 'receptionist', 'reception', 'cashier', 'accountant', 'petshop_purchasing', 'petshop_sales', 'guardian', 'owner', 'viewer', 'pet'],
    },
    {
      id: 'it_dev_ide' as TabId,
      label: 'محیط توسعه و کدنویسی IT',
      icon: Code2,
      badge: 'IDE + SQL Server',
      badgeColor: 'bg-emerald-200 text-emerald-950 font-bold',
      roles: ['admin', 'it_developer'],
    },
    {
      id: 'voice_secretary' as TabId,
      label: 'منشی تلفنی گویا & صوتی',
      icon: PhoneCall,
      badge: 'IVR + مودم',
      badgeColor: 'bg-emerald-100 text-emerald-800 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'groomer', 'receptionist', 'cashier', 'petshop_purchasing', 'petshop_sales'],
    },
    {
      id: 'reception_pets' as TabId,
      label: 'پذیرش و پرونده بیماران',
      icon: PawPrint,
      badge: waitingPetsCount > 0 ? `${waitingPetsCount} حاضر` : undefined,
      badgeColor: 'bg-amber-100 text-amber-800 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'groomer', 'receptionist', 'cashier'],
    },
    {
      id: 'appointments' as TabId,
      label: 'صف‌ها و نوبت‌دهی (با بیعانه)',
      icon: CalendarCheck,
      badge: 'گیت بیعانه',
      badgeColor: 'bg-teal-100 text-teal-900',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'receptionist', 'groomer', 'owner'],
    },
    {
      id: 'medical_records' as TabId,
      label: 'سوابق بالینی و نسخه‌نویسی',
      icon: Stethoscope,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian'],
    },
    {
      id: 'radiography' as TabId,
      label: 'رادیولوژی و گرافی دیجیتال',
      icon: Film,
      badge: 'ساده + تخصصی',
      badgeColor: 'bg-teal-100 text-teal-900 font-bold',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'doctor', 'receptionist', 'reception', 'cashier', 'accountant', 'viewer', 'guardian', 'owner', 'pet'],
    },
    {
      id: 'boarding' as TabId,
      label: 'پانسیون و بستری VIP',
      icon: Building2,
      badge: pendingBoardingTasks > 0 ? `${pendingBoardingTasks} وظیفه` : undefined,
      badgeColor: 'bg-rose-100 text-rose-800',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'groomer', 'receptionist'],
    },
    {
      id: 'cashier' as TabId,
      label: 'صندوق و فاکتورها',
      icon: ReceiptText,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'cashier', 'petshop_sales', 'receptionist'],
    },
    {
      id: 'attendance' as TabId,
      label: 'حضور و غیاب Wi-Fi',
      icon: Clock3,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'groomer', 'receptionist', 'cashier', 'petshop_purchasing', 'petshop_sales'],
    },
    {
      id: 'visitor_camera' as TabId,
      label: 'دوربین ورودی و تشخیص AI',
      icon: Camera,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'receptionist', 'veterinarian'],
    },
    {
      id: 'print_templates' as TabId,
      label: 'طراحی شناسنامه و چاپ فاکتور',
      icon: Printer,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'receptionist', 'cashier'],
    },
    {
      id: 'ai_vet_assistant' as TabId,
      label: 'دستیار بالینی هوش مصنوعی',
      icon: Sparkles,
      badge: 'Gemini + VetNLP',
      badgeColor: 'bg-purple-100 text-purple-800',
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'veterinarian', 'receptionist'],
    },
    {
      id: 'dvr_cctv' as TabId,
      label: 'دوربین مداربسته و DVR',
      icon: Video,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'receptionist'],
    },
    {
      id: 'cloud_migration' as TabId,
      label: 'همگام ابری و مهاجرت داده',
      icon: CloudUpload,
      roles: ['admin', 'senior_veterinarian', 'it_developer', 'cashier', 'receptionist', 'veterinarian', 'groomer', 'petshop_purchasing', 'petshop_sales', 'owner'],
    },
  ];

  // State for iconic (compact) sidebar mode
  const [isIconic, setIsIconic] = React.useState<boolean>(() => {
    try {
      return localStorage.getItem('mehregan_sidebar_iconic') === 'true';
    } catch {
      return false;
    }
  });

  const toggleIconic = () => {
    setIsIconic((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('mehregan_sidebar_iconic', String(next));
      } catch {}
      return next;
    });
  };

  // Filter based on active role
  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  const handleItemClick = (id: TabId) => {
    onSelectTab(id);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const roleLabels: Record<string, string> = {
    admin: 'مدیر ارشد (دسترسی کامل)',
    senior_veterinarian: 'پزشک ارشد و جراح',
    it_developer: 'کارشناس فناوری و توسعه',
    veterinarian: 'دامپزشک بالینی',
    doctor: 'دامپزشک کشیک',
    receptionist: 'پذیرش و نوبت‌دهی',
    reception: 'پذیرش',
    groomer: 'آرایشگر و گرومینگ',
    cashier: 'صندوقدار و حسابداری',
    accountant: 'حسابداری و مالی',
    petshop_purchasing: 'مسئول انبار و خرید',
    petshop_sales: 'مسئول فروش پت‌شاپ',
    guardian: 'سرپرست حیوان خانگی',
    owner: 'سرپرست پت',
    viewer: 'ناظر بالینی',
    pet: 'پرتال اختصاصی پت',
  };

  const renderContent = (isMobileView = false) => {
    const showIconic = isIconic && !isMobileView;

    return (
      <>
        <div className={`flex-1 overflow-y-auto space-y-1.5 ${showIconic ? 'p-2' : 'p-3.5'}`}>
          {/* Mobile Header with close button */}
          {isMobileView && (
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/15">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold text-sm">
                  🐾
                </div>
                <div>
                  <div className="font-extrabold text-xs text-white">منوی اصلی درمانگاه</div>
                  <div className="text-[10px] text-[#D4E0CD]">کلینیک اختصاصی حیوانات خانگی مهرگان</div>
                </div>
              </div>
              {onCloseMobile && (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="بستن منو"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          )}

          {/* Desktop Iconic Toggle Header */}
          {!isMobileView && (
            <div className={`flex items-center ${showIconic ? 'justify-center' : 'justify-between'} pb-2.5 mb-2 border-b border-white/15`}>
              {!showIconic && (
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center text-white text-xs">
                    🐾
                  </div>
                  <div className="font-extrabold text-xs text-white">ناوبری کلینیک</div>
                </div>
              )}
              <button
                type="button"
                onClick={toggleIconic}
                className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/15 transition-all cursor-pointer flex items-center justify-center"
                title={showIconic ? 'گسترش منو و نمایش کامل متن‌ها' : 'حالت آیکانیک (فشرده و بدون متن اضافه)'}
              >
                {showIconic ? <PanelLeftOpen className="w-4 h-4 text-emerald-300" /> : <PanelLeftClose className="w-4 h-4" />}
              </button>
            </div>
          )}

          {/* Role Notice */}
          {!showIconic ? (
            <div className="px-3.5 py-2.5 bg-white/10 border border-white/15 rounded-2xl mb-2">
              <div className="text-[11px] text-[#D4E0CD] font-medium">دسترسی فعال:</div>
              <div className="text-xs font-bold text-white mt-0.5 truncate">
                {roleLabels[userRole] || userRole}
              </div>
            </div>
          ) : (
            <div
              className="flex items-center justify-center py-2 mb-2 bg-white/10 rounded-xl cursor-help border border-white/15"
              title={`دسترسی فعال: ${roleLabels[userRole] || userRole}`}
            >
              <User className="w-4 h-4 text-emerald-300" />
            </div>
          )}

          {/* Menu Items */}
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleItemClick(item.id)}
                title={`${item.label}${item.badge ? ` (${item.badge})` : ''}`}
                className={`relative transition-all cursor-pointer ${
                  showIconic
                    ? 'w-full flex flex-col items-center justify-center py-2 px-1 rounded-xl group'
                    : 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold'
                } ${
                  isActive
                    ? 'bg-white/20 text-white shadow-xs font-black'
                    : 'text-[#D4E0CD] hover:bg-white/10 hover:text-white font-medium'
                }`}
              >
                <div className={`flex ${showIconic ? 'flex-col items-center gap-1' : 'items-center gap-2.5'}`}>
                  <Icon className={`shrink-0 ${showIconic ? 'w-5 h-5' : 'w-4 h-4'} ${isActive ? 'text-white' : 'text-[#D4E0CD]'}`} />
                  {!showIconic ? (
                    <span className="truncate">{item.label}</span>
                  ) : (
                    <span className="text-[9px] truncate max-w-[58px] text-center opacity-85 leading-tight">
                      {item.label.split(' ')[0]}
                    </span>
                  )}
                </div>

                {item.badge && (
                  !showIconic ? (
                    <span className={`text-[10px] px-2 py-0.5 rounded-lg shrink-0 font-bold ${isActive ? 'bg-[#D4E0CD] text-[#2D3A27]' : 'bg-white/15 text-white'}`}>
                      {item.badge}
                    </span>
                  ) : (
                    <span className="absolute top-1 left-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#4A6741]" title={item.badge} />
                  )
                )}
              </button>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className={`border-t border-white/10 bg-black/10 text-[#D4E0CD] ${showIconic ? 'p-2' : 'p-3.5'}`}>
          {!showIconic ? (
            <>
              <div className="flex items-center justify-between font-medium text-[11px]">
                <span>نسخه سیستم: ۳.۱.۰</span>
                <span className="text-white font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  LAN آماده
                </span>
              </div>
              <div className="mt-1 text-[10px] text-[#D4E0CD]/80">
                کلینیک اختصاصی حیوانات خانگی مهرگان • VetCloud Pro
              </div>
            </>
          ) : (
            <div className="flex justify-center" title="شبکه LAN محلی کلینیک آنلاین و آماده است">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          )}

          {onLogout && (
            <button
              id="btn-sidebar-logout"
              type="button"
              onClick={() => {
                if (onCloseMobile) onCloseMobile();
                onLogout();
              }}
              className={`w-full mt-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-rose-600 text-white text-xs font-bold border border-white/15 transition-all cursor-pointer shadow-xs active:scale-95 ${
                showIconic ? 'py-2 px-1' : 'py-2 px-3'
              }`}
              title="خروج از سامانه کلینیک"
            >
              <LogOut className="w-3.5 h-3.5" />
              {!showIconic && <span>خروج</span>}
            </button>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        id="app-sidebar"
        className={`${
          isIconic ? 'w-20' : 'w-64'
        } bg-[#4A6741] text-white border-l border-[#3D5535] hidden lg:flex flex-col shrink-0 min-h-[calc(100vh-4rem)] transition-all duration-300 select-none`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer (Slide-Over) */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" dir="rtl">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fadeIn"
            onClick={onCloseMobile}
          />
          {/* Drawer Panel */}
          <div className="relative w-72 max-w-[85vw] bg-[#4A6741] text-white flex flex-col h-full shadow-2xl z-10 animate-in slide-in-from-right duration-200">
            {renderContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
