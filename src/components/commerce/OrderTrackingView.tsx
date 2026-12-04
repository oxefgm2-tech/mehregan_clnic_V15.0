import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Package, MapPin, ShoppingBag } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import type { ShopOrderTransaction, ShopProduct } from '../../types';
import {
  OrderProgressTimeline,
  OrderStatusBadge,
} from './OrderProgressTimeline';
import { ResilientImage, formatShortOrderDate } from './CommerceHelpers';

interface OrderTrackingViewProps {
  isAuthenticated: boolean;
  onNavigate: (path: string) => void;
  onRequestSignIn?: () => void;
}

const ORDER_TABS: { key: string; label: string }[] = [
  { key: 'all', label: 'همه سفارش‌ها' },
  { key: 'pending', label: 'در انتظار' },
  { key: 'processing', label: 'در حال آماده‌سازی' },
  { key: 'shipped', label: 'ارسال شده' },
  { key: 'delivered', label: 'تحویل شده' },
];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  isAuthenticated,
  onNavigate,
  onRequestSignIn,
}) => {
  const [orders, setOrders] = useState<ShopOrderTransaction[]>([]);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [list, catalog] = await Promise.all([
        apiClient.getOrders('buyer'),
        apiClient.getShopProducts(true),
      ]);
      setOrders(list);
      setProducts(catalog);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const productMap = useMemo(() => {
    const map = new Map<string, ShopProduct>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const filteredOrders =
    activeTab === 'all'
      ? orders
      : orders.filter((o) => (o.order_status || 'pending') === activeTab);

  const activeTabLabel = ORDER_TABS.find((t) => t.key === activeTab)?.label || activeTab;

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 text-gray-900">
      <div className="max-w-[896px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">سفارش‌های من</h1>
            <p className="text-sm text-gray-500 mt-1">
              پیگیری مراحل آماده‌سازی و ارسال خریدهای فروشگاه پت‌شاپ
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/shop')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-sm font-semibold text-gray-700 cursor-pointer transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-green-600" />
            <span>بازگشت به فروشگاه</span>
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-10 text-center space-y-4">
            <Package className="w-12 h-12 text-gray-400 mx-auto" />
            <h2 className="text-xl font-bold text-gray-900">برای پیگیری سفارش‌ها وارد شوید</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              برای مشاهده تاریخچه خریدها و خط زمانی وضعیت لحظه‌ای سفارش‌های خود، وارد حساب کاربری شوید.
            </p>
            <div className="flex items-center justify-center gap-3">
              {onRequestSignIn && (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="px-5 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  ورود به حساب
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="px-5 py-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold cursor-pointer transition-colors"
              >
                مشاهده فروشگاه
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* تب‌های فیلتر وضعیت */}
            <div className="grid grid-cols-5 bg-gray-100 p-1 rounded-lg border border-gray-200 gap-1">
              {ORDER_TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-gray-900 shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-48 w-full rounded-xl bg-gray-200/70 animate-pulse border border-gray-200"
                  />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center space-y-4">
                <Package className="w-12 h-12 text-gray-300 mx-auto" />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">سفارشی یافت نشد</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {activeTab === 'all'
                      ? 'هنوز هیچ سفارشی در فروشگاه ثبت نکرده‌اید.'
                      : `سفارشی با وضعیت «${activeTabLabel}» وجود ندارد.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/shop')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  شروع خرید
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const firstProduct = order.items?.[0]?.product_id
                    ? productMap.get(order.items[0].product_id)
                    : undefined;
                  const firstImg = firstProduct?.images?.[0] || '';
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-xl border border-gray-200 shadow-sm p-6"
                    >
                      <div className="flex flex-col sm:flex-row gap-5">
                        {/* تصویر بندانگشتی ۱۲۸×۱۲۸ */}
                        <div className="w-32 h-32 rounded-lg overflow-hidden shrink-0 bg-gray-100 border border-gray-200">
                          <ResilientImage
                            src={firstImg}
                            alt={order.items?.[0]?.product_name || 'کالای سفارش'}
                            className="w-full h-full object-cover"
                            iconClassName="w-10 h-10 text-gray-400"
                          />
                        </div>

                        {/* مشخصات و اقلام سفارش */}
                        <div className="flex-1 min-w-0 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-lg text-gray-900">
                                {order.items && order.items.length > 0
                                  ? `${order.items.length} قلم کالا`
                                  : 'سفارش فروشگاه پت‌شاپ'}
                              </h3>
                              <p className="text-sm text-gray-500">
                                تاریخ ثبت: {formatShortOrderDate(order.transaction_date)}
                              </p>
                            </div>

                            <div className="flex flex-col items-end gap-1.5">
                              <OrderStatusBadge status={order.order_status} />
                              <span dir="ltr" className="text-lg font-bold text-gray-900 tabular-nums">
                                ${Number(order.amount || 0).toFixed(2)}
                              </span>
                            </div>
                          </div>

                          {/* جزئیات اقلام */}
                          {order.items && order.items.length > 0 && (
                            <div className="space-y-1 text-sm text-gray-700 bg-gray-50 rounded-lg p-3 border border-gray-100">
                              {order.items.map((item, idx) => (
                                <div
                                  key={`${order.id}-item-${idx}`}
                                  className="flex items-center justify-between gap-2"
                                >
                                  <span className="truncate font-medium">
                                    {item.product_name} × {item.quantity}
                                  </span>
                                  <span dir="ltr" className="text-gray-600 tabular-nums shrink-0">
                                    ${(Number(item.unit_price) * Number(item.quantity)).toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* نشانی تحویل */}
                          {order.delivery_address && (
                            <div className="flex items-start gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                              <span>{order.delivery_address}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* خط زمانی پیشرفت ۴ مرحله‌ای */}
                      <OrderProgressTimeline orderStatus={order.order_status} />
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
