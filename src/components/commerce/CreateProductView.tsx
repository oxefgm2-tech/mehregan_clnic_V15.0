import React, { useState } from 'react';
import { ArrowRight, Upload, X, PlusCircle } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { SHOP_CATEGORIES, CREATE_PRODUCT_STATES } from '../../data/commerceSeeds';
import type { ShopCategory, ShopSpecies, ShopStateCode } from '../../types';
import { readFileAsDataUrl, CommerceToastBanner } from './CommerceHelpers';

interface CreateProductViewProps {
  isAuthenticated: boolean;
  onNavigate: (path: string) => void;
  onRequestSignIn?: () => void;
}

const SPECIES_OPTIONS: { value: ShopSpecies; label: string }[] = [
  { value: 'Dog', label: 'سگ‌ها' },
  { value: 'Cat', label: 'گربه‌ها' },
  { value: 'Bird', label: 'پرندگان' },
  { value: 'Fish', label: 'ماهی‌ها' },
  { value: 'Other', label: 'سایر حیوانات' },
  { value: 'All', label: 'همه حیوانات' },
];

export const CreateProductView: React.FC<CreateProductViewProps> = ({
  isAuthenticated,
  onNavigate,
  onRequestSignIn,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ShopCategory>('food');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [species, setSpecies] = useState<ShopSpecies[]>(['Dog']);
  const [price, setPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('10');
  const [weightKg, setWeightKg] = useState('');
  const [stateCode, setStateCode] = useState<ShopStateCode>('NSW');
  const [city, setCity] = useState('Sydney');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(
    null
  );

  const toggleSpecies = (sp: ShopSpecies) => {
    setSpecies((prev) =>
      prev.includes(sp) ? prev.filter((item) => item !== sp) : [...prev, sp]
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from<File>(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const nextUrls: string[] = [];
      for (const file of files.slice(0, 6 - images.length)) {
        const dataUrl = await readFileAsDataUrl(file);
        const res = await apiClient.uploadShopImage(file.name, dataUrl);
        if (res.success && res.url) nextUrls.push(res.url);
      }
      if (nextUrls.length > 0) {
        setImages((prev) => [...prev, ...nextUrls]);
      }
    } catch {
      setToast({ message: 'بارگذاری تصویر ناموفق بود.', type: 'error' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setToast({ message: 'برای ثبت آگهی محصول ابتدا وارد حساب کاربری شوید.', type: 'info' });
      if (onRequestSignIn) onRequestSignIn();
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await apiClient.createShopProduct({
        name: name.trim(),
        category,
        brand: brand.trim(),
        description: description.trim(),
        species: species.length > 0 ? species : ['All'],
        price: Number(price),
        sale_price: salePrice.trim() ? Number(salePrice) : null,
        stock_quantity: Math.max(0, Math.floor(Number(stockQuantity) || 0)),
        weight_kg: weightKg.trim() ? Number(weightKg) : null,
        state: stateCode,
        city: city.trim(),
        images,
      });

      if (!res.success || !res.data) {
        setToast({ message: res.error || 'ثبت محصول امکان‌پذیر نشد.', type: 'error' });
        return;
      }

      setToast({ message: 'محصول با موفقیت در فروشگاه ثبت شد!', type: 'success' });
      setTimeout(() => {
        onNavigate(`/productdetails?id=${encodeURIComponent(res.data!.id)}`);
      }, 400);
    } catch {
      setToast({ message: 'خطا در ثبت محصول.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 text-gray-900">
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('/shop')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به فروشگاه</span>
        </button>

        {!isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 text-center space-y-4">
            <PlusCircle className="w-12 h-12 text-green-600 mx-auto" />
            <h1 className="text-2xl font-bold text-gray-900">برای فروش محصول وارد شوید</h1>
            <p className="text-sm text-gray-500">
              برای انتشار و مدیریت محصولات در بازار آنلاین پت‌شاپ ابتدا وارد حساب خود شوید.
            </p>
            {onRequestSignIn && (
              <button
                type="button"
                onClick={onRequestSignIn}
                className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer"
              >
                ورود به حساب
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-l from-green-600 to-emerald-600 px-6 py-5 text-white">
              <h1 className="text-2xl font-bold">ثبت و فروش محصول جدید</h1>
              <p className="text-sm text-emerald-100 mt-1">
                خوراک باکیفیت، اسباب‌بازی، لوازم جانبی یا تجهیزات مراقبتی را برای سرپرستان حیوانات عرضه کنید
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* اطلاعات پایه */}
              <div className="space-y-4">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                  اطلاعات پایه محصول
                </h2>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    نام محصول *
                  </label>
                  <input
                    type="text"
                    required
                    value={name ?? ''}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: تشویقی دندانی ارگانیک سگ"
                    className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      دسته‌بندی *
                    </label>
                    <select
                      value={category ?? 'food'}
                      onChange={(e) => setCategory(e.target.value as ShopCategory)}
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm bg-white"
                    >
                      {SHOP_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.createLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      برند / سازنده
                    </label>
                    <input
                      type="text"
                      value={brand ?? ''}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="مثال: Royal Canin"
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    توضیحات تکمیلی
                  </label>
                  <textarea
                    rows={4}
                    value={description ?? ''}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="ابعاد، جنس بدنه، ترکیبات تغذیه‌ای و راهنمای استفاده را بنویسید..."
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    مناسب برای گونه‌های حیوانی
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {SPECIES_OPTIONS.map((sp) => (
                      <label
                        key={sp.value}
                        className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={species.includes(sp.value)}
                          onChange={() => toggleSpecies(sp.value)}
                          className="rounded border-gray-300 text-green-600"
                        />
                        <span>{sp.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* قیمت و موجودی */}
              <div className="space-y-4">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                  قیمت‌گذاری و موجودی انبار
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      قیمت پایه ($) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={price ?? ''}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="49.99"
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      قیمت فروش ویژه ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={salePrice ?? ''}
                      onChange={(e) => setSalePrice(e.target.value)}
                      placeholder="اختیاری"
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      تعداد موجودی *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={stockQuantity ?? '10'}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      وزن (کیلوگرم)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={weightKg ?? ''}
                      onChange={(e) => setWeightKg(e.target.value)}
                      placeholder="اختیاری"
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* موقعیت ارسال */}
              <div className="space-y-4">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                  محل ارسال یا تحویل حضوری
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      استان / منطقه
                    </label>
                    <select
                      value={stateCode ?? 'NSW'}
                      onChange={(e) => setStateCode(e.target.value as ShopStateCode)}
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm bg-white"
                    >
                      {CREATE_PRODUCT_STATES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      شهر
                    </label>
                    <input
                      type="text"
                      value={city ?? ''}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="مثال: Sydney"
                      className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* تصاویر */}
              <div className="space-y-3">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                  تصاویر محصول
                </h2>

                <div className="flex flex-wrap gap-3">
                  {images.map((url, idx) => (
                    <div
                      key={`prod-img-${idx}`}
                      className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200"
                    >
                      <img src={url} alt="پیش‌نمایش محصول" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 left-1 p-1 rounded-full bg-black/70 text-white cursor-pointer"
                        aria-label="حذف تصویر"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {images.length < 6 && (
                    <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-500 hover:border-green-500 hover:text-green-600 cursor-pointer">
                      <Upload className="w-5 h-5" />
                      <span className="text-xs mt-1">{uploading ? 'در حال آپلود...' : 'بارگذاری'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'در حال انتشار...' : 'انتشار آگهی محصول'}
                </button>
              </div>
            </form>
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
