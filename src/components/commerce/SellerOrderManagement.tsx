import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Package } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import type { OrderFulfillmentStatus, ShopOrderTransaction, ShopProduct } from '../../types';
import { OrderStatusBadge } from './OrderProgressTimeline';
import { ResilientImage, formatShortOrderDate } from './CommerceHelpers';

interface SellerOrderManagementProps {
  onStatusUpdated?: (order: ShopOrderTransaction) => void;
}

const SELLER_STATUS_OPTIONS: { value: OrderFulfillmentStatus; label: string }[] = [
  { value: 'pending', label: 'ثبت سفارش' },
  { value: 'processing', label: 'در حال آماده‌سازی' },
  { value: 'shipped', label: 'ارسال شده' },
  { value: 'delivered', label: 'تحویل شده' },
  { value: 'cancelled', label: 'لغو شده' },
];

export const SellerOrderManagement: React.FC<SellerOrderManagementProps> = ({
  onStatusUpdated,
}) => {
  const [orders, setOrders] = useState<ShopOrderTransaction[]>([]);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadSellerOrders = useCallback(async () => {
    setLoading(true);
    try {
      const [list, catalog] = await Promise.all([
        apiClient.getOrders('seller'),
        apiClient.getShopProducts(true),
      ]);
      setOrders(list);
      setProducts(catalog);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSellerOrders();
  }, [loadSellerOrders]);

  const productMap = useMemo(() => {
    const map = new Map<string, ShopProduct>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderFulfillmentStatus) => {
    setUpdatingId(orderId);
    setErrorMsg(null);
    try {
      const res = await apiClient.updateOrderStatus(orderId, nextStatus);
      if (!res.success || !res.data) {
        setErrorMsg(res.error || 'به‌روزرسانی وضعیت سفارش ناموفق بود.');
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data! : o)));
      if (onStatusUpdated) onStatusUpdated(res.data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'خطا در به‌روزرسانی وضعیت سفارش.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div dir="rtl" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-gray-900">مدیریت سفارش‌های آنلاین مشتریان</h3>
          <p className="text-sm text-gray-500">
            تغییر وضعیت ارسال و آماده‌سازی که مستقیماً در تایم‌لاین پیگیری خریدار نمایش داده می‌شود
          </p>
        </div>
        <button
          type="button"
          onClick={loadSellerOrders}
          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
        >
          بروزرسانی فهرست
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-xl bg-gray-100 animate-pulse border border-gray-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2">
          <Package className="w-10 h-10 text-gray-300 mx-auto" />
          <h4 className="text-base font-bold text-gray-900">هنوز سفارشی ثبت نشده است</h4>
          <p className="text-sm text-gray-500">
            سفارش‌های ثبت‌شده برای کالاهای فروشگاه آنلاین پس از تسویه خریداران در اینجا نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const firstProd = order.items?.[0]?.product_id
              ? productMap.get(order.items[0].product_id)
              : undefined;
            const firstImg = firstProd?.images?.[0] || '';
            const isUpdating = updatingId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* تصویر ۸۰×۸۰ */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-gray-100 border border-gray-200">
                    <ResilientImage
                      src={firstImg}
                      alt={order.items?.[0]?.product_name || 'تصویر سفارش'}
                      className="w-full h-full object-cover"
                      iconClassName="w-8 h-8 text-gray-400"
                    />
                  </div>

                  {/* سربرگ و جزئیات */}
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-gray-900">
                          {order.buyer_name || 'مشتری'}{' '}
                          <span className="text-xs font-normal text-gray-500">
                            ({order.buyer_email})
                          </span>
                        </h4>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatShortOrderDate(order.transaction_date)} •{' '}
                          {order.payment_method === 'online_stripe'
                            ? 'پرداخت آنلاین'
                            : 'پرداخت در محل'}{' '}
                          ({order.payment_status === 'paid' ? 'پرداخت‌شده' : 'در انتظار پرداخت'})
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <OrderStatusBadge status={order.order_status} />
                        <span dir="ltr" className="font-bold text-gray-900 tabular-nums">
                          ${Number(order.amount || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <div>
                        <span className="font-semibold text-gray-700">تلفن تماس: </span>
                        <span dir="ltr">{order.buyer_phone || '-'}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">نشانی تحویل: </span>
                        <span>{order.delivery_address || '-'}</span>
                      </div>
                      {order.items && order.items.length > 0 && (
                        <div className="sm:col-span-2 pt-1 border-t border-gray-200/70">
                          <span className="font-semibold text-gray-700">اقلام سفارش: </span>
                          <span>
                            {order.items
                              .map((it) => `${it.product_name} (${it.quantity} عدد)`)
                              .join('، ')}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                        <span>تغییر وضعیت ارسال:</span>
                        <select
                          value={order.order_status || 'pending'}
                          disabled={isUpdating}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value as OrderFulfillmentStatus)
                          }
                          className="w-44 h-8 rounded-lg border border-gray-300 bg-white px-2 text-xs font-medium text-gray-900 disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                          {SELLER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      {isUpdating && (
                        <span className="text-xs text-gray-500">در حال ذخیره وضعیت...</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
