import React, { useState } from 'react';
import {
  ShoppingBag,
  BookOpen,
  Package,
  ShoppingCart,
  ArrowRight,
  LogIn,
  X,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import type { User } from '../../types';

interface StorefrontShellProps {
  currentPath: string;
  cartCount: number;
  isAuthenticated: boolean;
  currentUserName?: string;
  onNavigate: (path: string) => void;
  onBackToClinic: () => void;
  onLoginSuccess: (user: User, token: string) => void;
  isSignInModalOpen: boolean;
  onOpenSignInModal: () => void;
  onCloseSignInModal: () => void;
  children: React.ReactNode;
}

export const StorefrontShell: React.FC<StorefrontShellProps> = ({
  currentPath,
  cartCount,
  isAuthenticated,
  currentUserName,
  onNavigate,
  onBackToClinic,
  onLoginSuccess,
  isSignInModalOpen,
  onOpenSignInModal,
  onCloseSignInModal,
  children,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.login(username.trim(), password);
      onLoginSuccess(res.user as User, res.token);
      setPassword('');
      onCloseSignInModal();
    } catch (err: any) {
      setError(err?.message || 'ورود ناموفق بود. لطفاً نام کاربری و رمز عبور خود را بررسی کنید.');
    } finally {
      setLoading(false);
    }
  };

  const navItems = [
    { path: '/shop', label: 'فروشگاه پت‌شاپ', icon: ShoppingBag },
    { path: '/petcareguides', label: 'راهنمای مراقبت', icon: BookOpen },
    { path: '/ordertracking', label: 'سفارش‌های من', icon: Package },
  ];

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-gray-50">
      {/* نوار ناوبری بالای ویترین */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToClinic}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F8F3] hover:bg-[#E6E9DF] text-[#2D3A27] border border-[#D4E0CD] text-xs font-bold cursor-pointer transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{isAuthenticated ? 'پنل کلینیک' : 'کلینیک دامپزشکی مهرگان'}</span>
            </button>

            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  currentPath === item.path ||
                  (item.path === '/shop' &&
                    (currentPath === '/productdetails' || currentPath === '/createproduct')) ||
                  (item.path === '/petcareguides' && currentPath === '/guidedetails');
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => onNavigate(item.path)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-green-600 text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/cart')}
              className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                currentPath === '/cart'
                  ? 'bg-green-50 border-green-500 text-green-800'
                  : 'bg-white border-gray-200 hover:bg-gray-100 text-gray-700'
              }`}
            >
              <ShoppingCart className="w-4 h-4 text-green-600" />
              <span className="hidden xs:inline">سبد خرید</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-green-600 text-white text-[10px] font-bold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <span className="hidden md:inline-flex items-center px-3 py-1.5 rounded-lg bg-gray-100 text-xs font-semibold text-gray-700 truncate max-w-[160px]">
                {currentUserName || 'کاربر وارد شده'}
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenSignInModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>ورود به حساب</span>
              </button>
            )}
          </div>
        </div>

        {/* منوی موبایل */}
        <div className="sm:hidden flex items-center justify-around py-2 border-t border-gray-100 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => onNavigate(item.path)}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold ${
                  active ? 'bg-green-600 text-white' : 'text-gray-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* پنجره ورود سریع */}
      {isSignInModalOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
        >
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-900">ورود برای ادامه</h2>
              <button
                type="button"
                onClick={onCloseSignInModal}
                className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  نام کاربری یا شماره موبایل
                </label>
                <input
                  type="text"
                  required
                  value={username ?? ''}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="نام کاربری خود را وارد کنید"
                  className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  رمز عبور
                </label>
                <input
                  type="password"
                  required
                  value={password ?? ''}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onCloseSignInModal}
                  className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'در حال ورود...' : 'ورود به حساب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
