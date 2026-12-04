import React from 'react';
import { Clock, Package, Truck, CheckCircle, XCircle } from 'lucide-react';
import type { OrderFulfillmentStatus } from '../../types';

export interface OrderStatusMeta {
  label: string;
  color: string;
  dotColor: string;
  step: number;
  icon: React.ComponentType<{ className?: string }>;
}

export const ORDER_STATUS_CONFIG: Record<OrderFulfillmentStatus, OrderStatusMeta> = {
  pending: {
    label: 'ثبت سفارش',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    dotColor: 'bg-yellow-500',
    step: 1,
    icon: Clock,
  },
  processing: {
    label: 'در حال آماده‌سازی',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    dotColor: 'bg-blue-500',
    step: 2,
    icon: Package,
  },
  shipped: {
    label: 'ارسال شده',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    dotColor: 'bg-purple-500',
    step: 3,
    icon: Truck,
  },
  delivered: {
    label: 'تحویل شده',
    color: 'bg-green-100 text-green-800 border-green-200',
    dotColor: 'bg-green-500',
    step: 4,
    icon: CheckCircle,
  },
  cancelled: {
    label: 'لغو شده',
    color: 'bg-red-100 text-red-800 border-red-200',
    dotColor: 'bg-red-500',
    step: 0,
    icon: XCircle,
  },
};

export const TIMELINE_STEPS: {
  key: 'pending' | 'processing' | 'shipped' | 'delivered';
  label: string;
  step: number;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'pending', label: 'ثبت سفارش', step: 1, icon: Clock },
  { key: 'processing', label: 'در حال آماده‌سازی', step: 2, icon: Package },
  { key: 'shipped', label: 'ارسال شده', step: 3, icon: Truck },
  { key: 'delivered', label: 'تحویل شده', step: 4, icon: CheckCircle },
];

export const OrderStatusBadge: React.FC<{ status?: OrderFulfillmentStatus | string }> = ({ status }) => {
  const key = (status && status in ORDER_STATUS_CONFIG ? status : 'pending') as OrderFulfillmentStatus;
  const cfg = ORDER_STATUS_CONFIG[key];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.color}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{cfg.label}</span>
    </span>
  );
};

interface OrderProgressTimelineProps {
  orderStatus?: OrderFulfillmentStatus | string;
}

export const OrderProgressTimeline: React.FC<OrderProgressTimelineProps> = ({ orderStatus }) => {
  const statusKey = (
    orderStatus && orderStatus in ORDER_STATUS_CONFIG ? orderStatus : 'pending'
  ) as OrderFulfillmentStatus;

  if (statusKey === 'cancelled') {
    return null;
  }

  const currentMeta = ORDER_STATUS_CONFIG[statusKey];
  const currentStep = currentMeta.step;

  return (
    <div
      dir="rtl"
      className="pt-4 border-t border-gray-200 mt-4"
      role="group"
      aria-label={`وضعیت پیشرفت سفارش: ${currentMeta.label} تا تحویل شده`}
    >
      <div className="flex items-center justify-between w-full">
        {TIMELINE_STEPS.map((stepObj, idx) => {
          const isActive = currentStep >= stepObj.step;
          const isNextConnectorActive = currentStep >= stepObj.step + 1;
          const Icon = stepObj.icon;

          return (
            <React.Fragment key={stepObj.key}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-xs mt-1 text-center whitespace-nowrap ${
                    isActive ? 'text-gray-900 font-medium' : 'text-gray-500'
                  }`}
                >
                  {stepObj.label}
                </span>
              </div>

              {idx < TIMELINE_STEPS.length - 1 && (
                <div
                  className={`h-1 w-12 sm:w-20 rounded-full transition-colors mx-1 ${
                    isNextConnectorActive ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
