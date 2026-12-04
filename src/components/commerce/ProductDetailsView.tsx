import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  Star,
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  MapPin,
  Store,
  CheckCircle2,
  Camera,
  X,
  Package,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { SHOP_CATEGORY_MAP, formatCityLabel } from '../../data/commerceSeeds';
import type { ShopProduct, ShopReview } from '../../types';
import {
  ResilientImage,
  CommerceToastBanner,
  formatShortOrderDate,
  readFileAsDataUrl,
} from './CommerceHelpers';

interface ProductDetailsViewProps {
  productId: string;
  isAuthenticated: boolean;
  onCartChanged: () => void;
  onNavigate: (path: string) => void;
  onRequestSignIn?: () => void;
  canManageProduct?: boolean;
}

export const ProductDetailsView: React.FC<ProductDetailsViewProps> = ({
  productId,
  isAuthenticated,
  onCartChanged,
  onNavigate,
  onRequestSignIn,
  canManageProduct = false,
}) => {
  const [product, setProduct] = useState<ShopProduct | null>(null);
  const [reviews, setReviews] = useState<ShopReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [inWishlist, setInWishlist] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  // پنجره ثبت نظر
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRecommend, setReviewRecommend] = useState(true);
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  // پاسخ فروشنده
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(
    null
  );

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      if (!productId) {
        setProduct(null);
        setLoading(false);
        return;
      }
      const [prod, revs, wishlist] = await Promise.all([
        apiClient.getShopProduct(productId),
        apiClient.getProductReviews(productId),
        isAuthenticated ? apiClient.getShopWishlist() : Promise.resolve([]),
      ]);
      setProduct(prod);
      setReviews(revs);
      setInWishlist(wishlist.some((w) => w.product_id === productId));
      setActiveImageIdx(0);
      setQuantity(1);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [productId, isAuthenticated]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      setToast({ message: 'برای افزودن محصول به سبد خرید وارد حساب شوید.', type: 'info' });
      if (onRequestSignIn) onRequestSignIn();
      return;
    }
    if (Number(product.stock_quantity || 0) <= 0 || addingToCart) return;
    setAddingToCart(true);
    try {
      const res = await apiClient.addToShopCart(product.id, quantity);
      if (res.success) {
        onCartChanged();
        setToast({
          message: `${quantity} عدد «${product.name}» به سبد خرید اضافه شد.`,
          type: 'success',
        });
      } else {
        setToast({ message: res.error || 'افزودن به سبد خرید ناموفق بود.', type: 'error' });
      }
    } catch {
      setToast({ message: 'خطا در افزودن به سبد خرید.', type: 'error' });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      setToast({ message: 'برای ذخیره در علاقه‌مندی‌ها وارد حساب شوید.', type: 'info' });
      if (onRequestSignIn) onRequestSignIn();
      return;
    }
    const res = await apiClient.toggleShopWishlist(product.id);
    if (res.success) {
      setInWishlist(Boolean(res.saved));
      setToast({
        message: res.saved ? 'به علاقه‌مندی‌ها اضافه شد!' : 'از علاقه‌مندی‌ها حذف شد.',
        type: 'success',
      });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from<File>(e.target.files || []);
    if (files.length === 0) return;
    const remaining = 5 - reviewImages.length;
    if (remaining <= 0) {
      setToast({ message: 'حداکثر ۵ تصویر برای هر دیدگاه مجاز است.', type: 'info' });
      return;
    }
    setUploadingPhoto(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const dataUrl = await readFileAsDataUrl(file);
        const res = await apiClient.uploadShopImage(file.name, dataUrl);
        if (res.success && res.url) {
          uploaded.push(res.url);
        }
      }
      if (uploaded.length > 0) {
        setReviewImages((prev) => [...prev, ...uploaded].slice(0, 5));
      }
    } catch {
      setToast({ message: 'بارگذاری تصویر ناموفق بود.', type: 'error' });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!isAuthenticated) {
      if (onRequestSignIn) onRequestSignIn();
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await apiClient.createProductReview({
        product_id: product.id,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
        images: reviewImages,
        would_recommend: reviewRecommend,
      });
      if (res.success && res.data) {
        setReviews((prev) => [res.data!, ...prev]);
        if (res.product) setProduct(res.product);
        setIsReviewModalOpen(false);
        setReviewRating(5);
        setReviewTitle('');
        setReviewComment('');
        setReviewImages([]);
        setReviewRecommend(true);
        setToast({ message: 'دیدگاه شما ثبت شد! سپاس از مشارکت شما.', type: 'success' });
      } else {
        setToast({ message: res.error || 'ثبت دیدگاه ناموفق بود.', type: 'error' });
      }
    } catch {
      setToast({ message: 'خطا در ارسال دیدگاه.', type: 'error' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSendReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    const res = await apiClient.replyProductReview(reviewId, replyText.trim());
    if (res.success && res.data) {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? res.data! : r)));
      setReplyTargetId(null);
      setReplyText('');
      setToast({ message: 'پاسخ فروشنده ثبت شد.', type: 'success' });
    } else {
      setToast({ message: res.error || 'ارسال پاسخ ناموفق بود.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="h-9 w-32 bg-gray-200 rounded-lg animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="h-96 bg-gray-200 rounded-2xl animate-pulse" />
            <div className="h-96 bg-gray-200 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 py-16 px-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center max-w-md space-y-4">
          <Package className="w-12 h-12 text-gray-300 mx-auto" />
          <h1 className="text-2xl font-bold text-gray-900">محصول یافت نشد</h1>
          <p className="text-sm text-gray-500">
            محصول درخواستی شما در فهرست فعلی فروشگاه وجود ندارد.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/shop')}
            className="px-5 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer"
          >
            بازگشت به فروشگاه
          </button>
        </div>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 ? product.images : [''];
  const isOnSale = Boolean(
    product.sale_price && Number(product.sale_price) < Number(product.price)
  );
  const unitPrice = isOnSale ? Number(product.sale_price) : Number(product.price);
  const discountPct = isOnSale
    ? Math.round(((Number(product.price) - Number(product.sale_price)) / Number(product.price)) * 100)
    : 0;
  const maxStock = Math.max(0, Number(product.stock_quantity || 0));
  const isOut = maxStock <= 0;
  const categoryLabel = SHOP_CATEGORY_MAP[product.category]?.label || product.category;

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 text-gray-900">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* ناوبری بالا */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/shop')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به فروشگاه</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/cart')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-xs font-semibold text-gray-800 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-green-600" />
            <span>مشاهده سبد خرید</span>
          </button>
        </div>

        {/* بلوک دو ستونی معرفی محصول */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* گالری تصویر */}
            <div className="space-y-4">
              <div className="h-96 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 relative">
                <ResilientImage
                  src={images[activeImageIdx] || ''}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {isOnSale && (
                  <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold tabular-nums">
                    {discountPct}٪ تخفیف
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={`${product.id}-thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        idx === activeImageIdx
                          ? 'border-green-600 ring-2 ring-green-500/20'
                          : 'border-gray-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage
                        src={imgUrl}
                        alt={`${product.name} نمای ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ستون مشخصات و خرید */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {categoryLabel}
                </span>
                {product.brand && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                    {product.brand}
                  </span>
                )}
                {product.is_active === false && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                    آگهی غیرفعال
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>

              {/* امتیاز و آمار فروش */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 tabular-nums">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(Number(product.rating || 0))
                            ? 'text-amber-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-gray-900">
                    {Number(product.rating || 0).toFixed(1)}
                  </span>
                  <span>({product.total_reviews || 0} دیدگاه)</span>
                </div>
                <span className="text-gray-300">•</span>
                <span>{product.total_sold || 0} فروش موفق</span>
              </div>

              {/* قیمت */}
              <div dir="ltr" className="flex flex-wrap items-baseline justify-end gap-3 tabular-nums">
                {isOnSale && (
                  <>
                    <span dir="rtl" className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs font-bold">
                      صرفه‌جویی ${(Number(product.price) - unitPrice).toFixed(2)}
                    </span>
                    <span className="text-lg text-gray-400 line-through">
                      ${Number(product.price).toFixed(2)}
                    </span>
                  </>
                )}
                <span className="text-3xl font-bold text-gray-900">${unitPrice.toFixed(2)}</span>
              </div>

              {/* وضعیت موجودی */}
              <div>
                {isOut ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
                    ناموجود در انبار
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                    موجود در انبار ({maxStock} عدد آماده ارسال)
                  </span>
                )}
              </div>

              <p className="text-gray-700 leading-relaxed text-sm">{product.description}</p>

              {/* تعداد + دکمه سبد خرید و علاقه‌مندی */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center border border-gray-300 rounded-xl bg-white">
                    <button
                      type="button"
                      disabled={isOut || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2.5 text-gray-600 hover:text-gray-900 disabled:opacity-40 cursor-pointer"
                      aria-label="کاهش تعداد"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-bold text-sm tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isOut || quantity >= maxStock}
                      onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                      className="p-2.5 text-gray-600 hover:text-gray-900 disabled:opacity-40 cursor-pointer"
                      aria-label="افزایش تعداد"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isOut || addingToCart}
                    onClick={handleAddToCart}
                    className="flex-1 min-w-[200px] py-3 px-5 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-gray-200 disabled:text-gray-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span className="tabular-nums">
                      {isOut
                        ? 'ناموجود'
                        : addingToCart
                          ? 'در حال افزودن...'
                          : `افزودن به سبد خرید — $${(unitPrice * quantity).toFixed(2)}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label="افزودن یا حذف از علاقه‌مندی‌ها"
                    className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                      inWishlist
                        ? 'bg-red-50 border-red-200 text-red-600'
                        : 'bg-white border-gray-300 text-gray-500 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              {/* ۳ کارت مزایای خرید */}
              <div className="grid grid-cols-3 gap-3 pt-3">
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-center space-y-1">
                  <Truck className="w-5 h-5 text-green-600 mx-auto" />
                  <div className="text-xs font-semibold text-gray-800">ارسال سریع</div>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-center space-y-1">
                  <ShieldCheck className="w-5 h-5 text-green-600 mx-auto" />
                  <div className="text-xs font-semibold text-gray-800">پرداخت امن</div>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-center space-y-1">
                  <RotateCcw className="w-5 h-5 text-green-600 mx-auto" />
                  <div className="text-xs font-semibold text-gray-800">ضمانت اصالت و مرجوعی</div>
                </div>
              </div>

              {/* کارت فروشنده */}
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-2 text-sm">
                <div className="font-bold text-gray-900 flex items-center gap-2">
                  <Store className="w-4 h-4 text-green-600" />
                  <span>{product.seller_name || product.seller_email}</span>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-gray-600">
                  {product.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span>
                        {formatCityLabel(product.city)}
                        {product.state ? `، ${product.state}` : ''}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* بخش دیدگاه مشتریان */}
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">دیدگاه‌ها و نظرات خریداران</h2>
              <p className="text-sm text-gray-500 mt-1 tabular-nums">
                میانگین امتیاز: {Number(product.rating || 0).toFixed(1)} از ۵ ({reviews.length}{' '}
                دیدگاه)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  setToast({ message: 'برای ثبت دیدگاه ابتدا وارد حساب خود شوید.', type: 'info' });
                  if (onRequestSignIn) onRequestSignIn();
                  return;
                }
                setIsReviewModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              ثبت دیدگاه جدید
            </button>
          </div>

          {reviews.length === 0 ? (
            <div className="p-8 rounded-xl bg-gray-50 border border-gray-100 text-center text-sm text-gray-500">
              هنوز دیدگاهی ثبت نشده است. اولین نفری باشید که درباره این محصول نظر می‌دهید!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-xl border border-gray-200 bg-gray-50/40 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">
                          {rev.reviewer_name}
                        </span>
                        {rev.is_verified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-[11px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>خریدار تاییدشده</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= rev.rating ? 'text-amber-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatShortOrderDate(rev.created_at)}
                    </span>
                  </div>

                  {rev.title && <h4 className="font-semibold text-gray-900">{rev.title}</h4>}
                  {rev.comment && <p className="text-sm text-gray-700 leading-relaxed">{rev.comment}</p>}

                  {rev.images && rev.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {rev.images.map((url, idx) => (
                        <div
                          key={`${rev.id}-img-${idx}`}
                          className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200"
                        >
                          <ResilientImage
                            src={url}
                            alt={`تصویر دیدگاه ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {rev.seller_response ? (
                    <div className="mr-4 pr-4 border-r-2 border-green-500 bg-green-50/60 p-3 rounded-l-lg text-sm">
                      <div className="font-semibold text-green-900 text-xs mb-1">پاسخ فروشنده</div>
                      <p className="text-gray-700">{rev.seller_response}</p>
                    </div>
                  ) : (
                    canManageProduct && (
                      <div className="pt-1">
                        {replyTargetId === rev.id ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={replyText ?? ''}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="پاسخ خود را بنویسید..."
                              className="flex-1 h-9 rounded-lg border border-gray-300 px-3 text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => handleSendReply(rev.id)}
                              className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              ارسال
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyTargetId(null);
                                setReplyText('');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-gray-200 text-gray-700 text-xs font-semibold cursor-pointer"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTargetId(rev.id);
                              setReplyText('');
                            }}
                            className="text-xs font-semibold text-green-700 hover:underline cursor-pointer"
                          >
                            ثبت پاسخ به عنوان فروشنده
                          </button>
                        )}
                      </div>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* پنجره ثبت دیدگاه */}
      {isReviewModalOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
        >
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-lg p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">ثبت دیدگاه برای محصول</h3>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">امتیاز شما</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= reviewRating ? 'text-amber-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  عنوان دیدگاه
                </label>
                <input
                  type="text"
                  required
                  value={reviewTitle ?? ''}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="خلاصه تجربه شما..."
                  className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">متن نظر</label>
                <textarea
                  required
                  rows={4}
                  value={reviewComment ?? ''}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="حیوان خانگی شما چطور با این محصول ارتباط برقرار کرد؟"
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  تصاویر (حداکثر ۵ عکس)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {reviewImages.map((url, idx) => (
                    <div
                      key={`rev-upload-${idx}`}
                      className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200"
                    >
                      <img src={url} alt="تصویر آپلودشده" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setReviewImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-0.5 left-0.5 bg-black/70 text-white rounded-full p-0.5 cursor-pointer"
                        aria-label="حذف عکس"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {reviewImages.length < 5 && (
                    <label className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-green-500 hover:text-green-600 cursor-pointer">
                      <Camera className="w-5 h-5" />
                      <span className="text-[10px] mt-0.5">
                        {uploadingPhoto ? '...' : 'افزودن'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(reviewRecommend)}
                  onChange={(e) => setReviewRecommend(e.target.checked)}
                  className="rounded border-gray-300 text-green-600"
                />
                <span>خرید این محصول را به دیگران پیشنهاد می‌کنم</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {submittingReview ? 'در حال ثبت...' : 'ارسال دیدگاه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CommerceToastBanner
        message={toast?.message || null}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
    </div>
  );
};
