import React, { useState, useEffect } from 'react';
import { Package, BookOpen, X } from 'lucide-react';

export function formatShortOrderDate(iso?: string): string {
  if (!iso) return 'اخیراً';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'اخیراً';
  try {
    return date.toLocaleDateString('fa-IR', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
}

export function formatLongGuideDate(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return date.toLocaleDateString('fa-IR', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }
}

export function getAuthorInitials(name?: string): string {
  const clean = String(name || 'مهرگان').replace(/^دکتر\s+/u, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'م';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[parts.length - 1][0]}`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('خطا در خواندن فایل'));
    reader.readAsDataURL(file);
  });
}

interface ResilientImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackType?: 'product' | 'guide' | 'avatar';
  iconClassName?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackType = 'product',
  iconClassName = 'w-10 h-10 text-gray-400',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || !src.trim() || failed) {
    return (
      <div
        className={`flex items-center justify-center ${
          fallbackType === 'guide'
            ? 'bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-500'
            : 'bg-gray-100 text-gray-400'
        } ${className}`}
        aria-label={alt}
      >
        {fallbackType === 'guide' ? (
          <BookOpen className={iconClassName} />
        ) : (
          <Package className={iconClassName} />
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

export interface CommerceBannerProps {
  message: string | null;
  type?: 'info' | 'success' | 'error';
  onClose?: () => void;
}

export const CommerceToastBanner: React.FC<CommerceBannerProps> = ({
  message,
  type = 'info',
  onClose,
}) => {
  if (!message) return null;
  const styles =
    type === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
      : type === 'error'
        ? 'bg-red-50 border-red-200 text-red-900'
        : 'bg-blue-50 border-blue-200 text-blue-900';

  return (
    <div
      dir="rtl"
      role="status"
      className={`fixed bottom-5 left-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-3 text-sm font-medium ${styles}`}
    >
      <span className="flex-1">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
          aria-label="بستن اعلان"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
