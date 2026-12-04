import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Banknote,
  Truck,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import type {
  OrderPaymentMethod,
  ShopCartItem,
  ShopOrderTransaction,
  ShopProduct,
} from '../../types';
import { ResilientImage, CommerceToastBanner } from './CommerceHelpers';

interface CartCheckoutViewProps {
  isAuthenticated: boolean;
  currentUserName?: string;
  currentUserEmail?: string;
  currentUserPhone?: string;
  onCartChanged: () => void;
  onNavigate: (path: string) => void;
  onRequestSignIn?: () => void;
}

export const CartCheckoutView: React.FC<CartCheckoutViewProps> = ({
  isAuthenticated,
  currentUserName = '',
  currentUserEmail = '',
  currentUserPhone = '',
  onCartChanged,
  onNavigate,
  onRequestSignIn,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [cartItems, setCartItems] = useState<ShopCartItem[]>([]);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<ShopOrderTransaction | null>(null);

  // فرم تحویل
  const [buyerName, setBuyerName] = useState(currentUserName);
  const [buyerEmail, setBuyerEmail] = useState(currentUserEmail);
  const [buyerPhone, setBuyerPhone] = useState(currentUserPhone);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<OrderPaymentMethod>('online_stripe');
  const [orderNotes, setOrderNotes] = useState('');

  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(
    null
  );

  useEffect(() => {
    if (currentUserName && !buyerName) setBuyerName(currentUserName);
    if (currentUserEmail && !buyerEmail) setBuyerEmail(currentUserEmail);
    if (currentUserPhone && !buyerPhone) setBuyerPhone(currentUserPhone);
  }, [currentUserName, currentUserEmail, currentUserPhone, buyerName, buyerEmail, buyerPhone]);

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [items, catalog] = await Promise.all([
        apiClient.getShopCartItems(),
        apiClient.getShopProducts(true),
      ]);
      setCartItems(items);
      setProducts(catalog);
    } catch {
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const productMap = useMemo(() => {
    const map = new Map<string, ShopProduct>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const subtotal = useMemo(() => {
    const sum = cartItems.reduce((acc, item) => {
      const prod = productMap.get(item.product_id);
      if (!prod) return acc;
      const price =
        prod.sale_price && Number(prod.sale_price) < Number(prod.price)
          ? Number(prod.sale_price)
          : Number(prod.price);
      return acc + price * Number(item.quantity || 1);
    }, 0);
    return Math.round((sum + Number.EPSILON) * 100) / 100;
  }, [cartItems, productMap]);

  const shippingCost = subtotal > 100 ? 0 : 9.99;
  const totalAmount = Math.round((subtotal + shippingCost + Number.EPSILON) * 100) / 100;
  const amountForFreeShipping = Math.max(0, Math.round((100.01 - subtotal) * 100) / 100);

  const handleUpdateQty = async (item: ShopCartItem, nextQty: number) => {
    if (busyId) return;
    setBusyId(item.id);
    try {
      if (nextQty <= 0) {
        const res = await apiClient.removeShopCartItem(item.id);
        if (res.success) {
          setCartItems((prev) => prev.filter((c) => c.id !== item.id));
          onCartChanged();
        }
      } else {
        const res = await apiClient.updateShopCartItem(item.id, nextQty);
        if (res.success && res.data) {
          setCartItems((prev) => prev.map((c) => (c.id === item.id ? res.data! : c)));
          onCartChanged();
        }
      }
    } catch {
      setToast({ message: 'بروزرسانی تعداد کالا ناموفق بود.', type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveItem = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      const res = await apiClient.removeShopCartItem(id);
      if (res.success) {
        setCartItems((prev) => prev.filter((c) => c.id !== id));
        onCartChanged();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (placingOrder) return;
    setPlacingOrder(true);
    try {
      const res = await apiClient.placeShopOrder({
        buyer_name: buyerName.trim(),
        buyer_email: buyerEmail.trim(),
        buyer_phone: buyerPhone.trim(),
        delivery_address: deliveryAddress.trim(),
        payment_method: paymentMethod,
        notes: orderNotes.trim(),
      });
      if (!res.success || !res.data) {
        setToast({ message: res.error || 'ثبت سفارش ناموفق بود.', type: 'error' });
        return;
      }
      setPlacedOrder(res.data);
      setCartItems([]);
      onCartChanged();
      setStep('success');
    } catch {
      setToast({ message: 'خطا در ارسال و ثبت سفارش.', type: 'error' });
    } finally {
      setPlacingOrder(false);
    }
  };

  if (step === 'success' && placedOrder) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 py-14 px-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8 sm:p-10 max-w-lg w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">سفارش شما ثبت شد!</h1>
            <p className="text-sm text-gray-500 mt-2">
              سپاس از خرید شما از فروشگاه کلینیک دامپزشکی مهرگان. سفارش شما با موفقیت ثبت و موجودی کالا بروزرسانی گردید.
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 text-right space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">مبلغ کل سفارش:</span>
              <span dir="ltr" className="font-bold text-gray-900 tabular-nums">
                ${Number(placedOrder.amount).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">وضعیت:</span>
              <span className="font-semibold text-amber-700">
                ثبت سفارش (در انتظار آماده‌سازی)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">روش و وضعیت پرداخت:</span>
              <span className="font-semibold text-gray-800">
                {placedOrder.payment_method === 'online_stripe'
                  ? 'پرداخت آنلاین (پرداخت‌شده)'
                  : 'پرداخت در محل (در انتظار پرداخت)'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/ordertracking')}
              className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer"
            >
              مشاهده سفارش‌های من
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold cursor-pointer"
            >
              ادامه خرید
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 text-gray-900">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                step === 'checkout' ? setStep('cart') : onNavigate('/shop')
              }
              className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 cursor-pointer"
              aria-label="بازگشت"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              {step === 'checkout' ? 'تکمیل خرید و ارسال' : 'سبد خرید'}
            </h1>
          </div>

          {step === 'checkout' && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-800">
              مرحله ۲ از ۲: اطلاعات تحویل
            </span>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center space-y-4">
            <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto" />
            <h2 className="text-xl font-bold text-gray-900">برای دسترسی به سبد خرید وارد شوید</h2>
            <p className="text-sm text-gray-500">
              سبد خرید و سوابق سفارش‌های شما به‌صورت اختصاصی به حساب کاربری‌تان متصل است.
            </p>
            <div className="flex justify-center gap-3">
              {onRequestSignIn && (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer"
                >
                  ورود به حساب
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold cursor-pointer"
              >
                مشاهده فروشگاه
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="h-64 rounded-2xl bg-gray-200 animate-pulse" />
        ) : cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center space-y-4">
            <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto" />
            <h2 className="text-xl font-bold text-gray-900">سبد خرید شما خالی است</h2>
            <p className="text-sm text-gray-500">
              خوراک، تخت، اسباب‌بازی، لوازم آرایش و مکمل‌های سلامت ویژه حیوان خانگی خود را کاوش کنید.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer"
            >
              شروع خرید
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* پنل اصلی (اقلام سبد یا فرم ارسال) */}
            <div className="lg:col-span-2 space-y-4">
              {step === 'cart' ? (
                cartItems.map((item) => {
                  const prod = productMap.get(item.product_id);
                  const maxStock = prod ? Math.max(1, Number(prod.stock_quantity || 1)) : 99;
                  const unitPrice = prod
                    ? prod.sale_price && Number(prod.sale_price) < Number(prod.price)
                      ? Number(prod.sale_price)
                      : Number(prod.price)
                    : 0;
                  const imgSrc = prod?.images?.[0] || '';
                  const productTitle = prod?.name || 'کالای فروشگاه پت‌شاپ';

                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-xl border border-gray-200 shadow-xs p-4 flex flex-col sm:flex-row gap-4 items-center"
                    >
                      <div
                        onClick={() =>
                          onNavigate(`/productdetails?id=${encodeURIComponent(item.product_id)}`)
                        }
                        className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0 cursor-pointer"
                      >
                        <ResilientImage
                          src={imgSrc}
                          alt={productTitle}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1 text-center sm:text-right">
                        <h3
                          onClick={() =>
                            onNavigate(`/productdetails?id=${encodeURIComponent(item.product_id)}`)
                          }
                          className="font-bold text-gray-900 hover:text-green-700 cursor-pointer truncate"
                        >
                          {productTitle}
                        </h3>
                        <p className="text-sm text-gray-500 tabular-nums">
                          قیمت واحد: <span dir="ltr">${unitPrice.toFixed(2)}</span>
                        </p>
                        {prod && (
                          <p className="text-xs text-gray-400">
                            موجودی انبار: {prod.stock_quantity} عدد
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center border border-gray-300 rounded-lg bg-white">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleUpdateQty(item, item.quantity - 1)}
                            className="p-2 text-gray-600 hover:text-gray-900 cursor-pointer disabled:opacity-40"
                            aria-label="کاهش تعداد"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-bold text-sm tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={busyId === item.id || item.quantity >= maxStock}
                            onClick={() => handleUpdateQty(item, item.quantity + 1)}
                            className="p-2 text-gray-600 hover:text-gray-900 cursor-pointer disabled:opacity-40"
                            aria-label="افزایش تعداد"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div dir="ltr" className="w-20 text-left font-bold text-gray-900 tabular-nums">
                          ${(unitPrice * item.quantity).toFixed(2)}
                        </div>

                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleRemoveItem(item.id)}
                          aria-label="حذف کالا"
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <form
                  id="checkout-form"
                  onSubmit={handlePlaceOrder}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5"
                >
                  <h2 className="text-lg font-bold text-gray-900">مشخصات تحویل گیرنده</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        نام و نام خانوادگی *
                      </label>
                      <input
                        type="text"
                        required
                        value={buyerName ?? ''}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="نام کامل تحویل‌گیرنده"
                        className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        ایمیل *
                      </label>
                      <input
                        type="email"
                        required
                        dir="ltr"
                        value={buyerEmail ?? ''}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm text-left"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      شماره تماس *
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={buyerPhone ?? ''}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="09120000000"
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm text-left"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      نشانی دقیق ارسال *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={deliveryAddress ?? ''}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="خیابان، کوچه، پلاک، واحد و کد پستی"
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      روش پرداخت *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('online_stripe')}
                        className={`p-3.5 rounded-xl border text-right flex items-center gap-3 cursor-pointer ${
                          paymentMethod === 'online_stripe'
                            ? 'border-green-600 bg-green-50/70 ring-2 ring-green-500/20'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <CreditCard className="w-5 h-5 text-green-600 shrink-0" />
                        <div>
                          <div className="text-sm font-bold text-gray-900">پرداخت آنلاین</div>
                          <div className="text-xs text-gray-500">ثبت فوری به عنوان پرداخت‌شده</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cash_on_delivery')}
                        className={`p-3.5 rounded-xl border text-right flex items-center gap-3 cursor-pointer ${
                          paymentMethod === 'cash_on_delivery'
                            ? 'border-green-600 bg-green-50/70 ring-2 ring-green-500/20'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <Banknote className="w-5 h-5 text-green-600 shrink-0" />
                        <div>
                          <div className="text-sm font-bold text-gray-900">پرداخت در محل</div>
                          <div className="text-xs text-gray-500">تسویه هنگام تحویل درب منزل</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      یادداشت ارسال (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={orderNotes ?? ''}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="کد آیفون، ساعت مناسب تحویل..."
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                    />
                  </div>
                </form>
              )}
            </div>

            {/* خلاصه سفارش */}
            <aside className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5 lg:sticky lg:top-6">
              <h2 className="text-lg font-bold text-gray-900">خلاصه سفارش</h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>جمع اقلام</span>
                  <span dir="ltr" className="font-semibold text-gray-900 tabular-nums">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>هزینه ارسال</span>
                  <span
                    dir="ltr"
                    className={`font-semibold tabular-nums ${
                      shippingCost === 0 ? 'text-green-600' : 'text-gray-900'
                    }`}
                  >
                    {shippingCost === 0 ? 'رایگان' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>

                {subtotal <= 100 && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="tabular-nums">
                      با خرید <span dir="ltr">${amountForFreeShipping.toFixed(2)}</span> بیشتر، ارسال رایگان دریافت کنید!
                    </span>
                  </div>
                )}

                <div className="pt-3 border-t border-gray-200 flex justify-between text-base font-bold text-gray-900">
                  <span>مبلغ نهایی قابل پرداخت</span>
                  <span dir="ltr" className="tabular-nums">${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {step === 'cart' ? (
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm shadow-sm cursor-pointer transition-colors"
                >
                  ادامه و تکمیل سفارش
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={placingOrder}
                    className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {placingOrder ? 'در حال ثبت سفارش...' : `ثبت نهایی سفارش ($${totalAmount.toFixed(2)})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm cursor-pointer"
                  >
                    بازگشت به سبد خرید
                  </button>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>

      <CommerceToastBanner
        message={toast?.message || null}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
    </div>
  );
};
