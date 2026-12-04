import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Search,
  SlidersHorizontal,
  X,
  Star,
  MapPin,
  Package,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import {
  SHOP_CATEGORIES,
  AUSTRALIAN_STATES,
  AUSTRALIAN_CITIES,
  calculateHaversineKm,
  formatCityLabel,
} from '../../data/commerceSeeds';
import type { ShopProduct, ShopSpecies } from '../../types';
import { ResilientImage, CommerceToastBanner } from './CommerceHelpers';

interface ShopCatalogViewProps {
  isAuthenticated: boolean;
  cartCount: number;
  onCartChanged: () => void;
  onNavigate: (path: string) => void;
  onRequestSignIn?: () => void;
}

const PET_TYPES: { value: 'all' | ShopSpecies; label: string }[] = [
  { value: 'all', label: 'همه حیوانات' },
  { value: 'Dog', label: 'سگ‌ها' },
  { value: 'Cat', label: 'گربه‌ها' },
  { value: 'Bird', label: 'پرندگان' },
  { value: 'Fish', label: 'ماهی‌ها' },
  { value: 'Other', label: 'سایر حیوانات' },
];

export const ShopCatalogView: React.FC<ShopCatalogViewProps> = ({
  isAuthenticated,
  cartCount,
  onCartChanged,
  onNavigate,
  onRequestSignIn,
}) => {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // فیلترهای ردیف اول
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPetType, setSelectedPetType] = useState<'all' | ShopSpecies>('all');
  const [sortBy, setSortBy] = useState('newest');

  // فیلترهای پیشرفته
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedState, setSelectedState] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(500);
  const [radiusCity, setRadiusCity] = useState('');
  const [radiusKm, setRadiusKm] = useState(50);

  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(
    null
  );

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiClient.getShopProducts(false);
      setProducts(list);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand && p.brand.trim()) set.add(p.brand.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const activeAdvancedCount = useMemo(() => {
    let count = 0;
    if (selectedBrand !== 'all') count++;
    if (selectedState !== 'all') count++;
    if (inStockOnly) count++;
    if (onSaleOnly) count++;
    if (minPrice > 0 || maxPrice < 500) count++;
    if (radiusCity) count++;
    return count;
  }, [selectedBrand, selectedState, inStockOnly, onSaleOnly, minPrice, maxPrice, radiusCity]);

  const hasAnyFilter =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedPetType !== 'all' ||
    activeAdvancedCount > 0;

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPetType('all');
    setSortBy('newest');
    setSelectedBrand('all');
    setSelectedState('all');
    setInStockOnly(false);
    setOnSaleOnly(false);
    setMinPrice(0);
    setMaxPrice(500);
    setRadiusCity('');
    setRadiusKm(50);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const targetCityObj = radiusCity
      ? AUSTRALIAN_CITIES.find((c) => c.city === radiusCity) || null
      : null;

    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;

      if (selectedPetType !== 'all') {
        const speciesList = p.species || [];
        if (!speciesList.includes(selectedPetType) && !speciesList.includes('All')) {
          return false;
        }
      }

      if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;

      if (selectedState !== 'all' && p.state !== selectedState && p.state !== 'All') {
        return false;
      }

      if (inStockOnly && Number(p.stock_quantity || 0) <= 0) return false;

      const isOnSale = Boolean(p.sale_price && Number(p.sale_price) < Number(p.price));
      if (onSaleOnly && !isOnSale) return false;

      const effectivePrice = isOnSale ? Number(p.sale_price) : Number(p.price);
      if (effectivePrice < minPrice || effectivePrice > maxPrice) return false;

      if (targetCityObj && p.city) {
        const prodCityObj = AUSTRALIAN_CITIES.find(
          (c) => c.city.toLowerCase() === String(p.city).trim().toLowerCase()
        );
        if (prodCityObj) {
          const dist = calculateHaversineKm(
            targetCityObj.lat,
            targetCityObj.lng,
            prodCityObj.lat,
            prodCityObj.lng
          );
          if (dist > radiusKm) return false;
        }
      }

      if (q) {
        const hay = [p.name, p.brand, p.description, p.category].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      const pa =
        a.sale_price && Number(a.sale_price) < Number(a.price) ? Number(a.sale_price) : Number(a.price);
      const pb =
        b.sale_price && Number(b.sale_price) < Number(b.price) ? Number(b.sale_price) : Number(b.price);

      if (sortBy === 'price_asc') return pa - pb;
      if (sortBy === 'price_desc') return pb - pa;
      if (sortBy === 'top_rated') return Number(b.rating || 0) - Number(a.rating || 0);
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    });

    return list;
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedPetType,
    selectedBrand,
    selectedState,
    inStockOnly,
    onSaleOnly,
    minPrice,
    maxPrice,
    radiusCity,
    radiusKm,
    sortBy,
  ]);

  const handleAddToCart = async (e: React.MouseEvent, product: ShopProduct) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isAuthenticated) {
      setToast({ message: 'برای افزودن کالا به سبد خرید ابتدا وارد حساب خود شوید.', type: 'info' });
      if (onRequestSignIn) onRequestSignIn();
      return;
    }
    if (Number(product.stock_quantity || 0) <= 0 || addingId) return;

    setAddingId(product.id);
    try {
      const res = await apiClient.addToShopCart(product.id, 1);
      if (res.success) {
        setToast({ message: `«${product.name}» به سبد خرید اضافه شد`, type: 'success' });
        onCartChanged();
      } else {
        setToast({ message: res.error || 'افزودن به سبد خرید ناموفق بود.', type: 'error' });
      }
    } catch {
      setToast({ message: 'خطا در افزودن به سبد خرید.', type: 'error' });
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 py-8 px-4 sm:px-6 lg:px-8 text-gray-900"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* نوار بالای فروشگاه */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-600 text-white flex items-center justify-center shadow-md">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">فروشگاه آنلاین پت‌شاپ</h1>
              <p className="text-sm text-gray-600 tabular-nums">
                {filteredProducts.length} محصول موجود
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/cart')}
              className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-sm font-semibold text-gray-800 shadow-xs cursor-pointer transition-colors"
            >
              <ShoppingCart className="w-4 h-4 text-green-600" />
              <span>سبد خرید</span>
              {cartCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-green-600 text-white text-xs font-bold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/createproduct')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-sm font-semibold shadow-sm cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>ثبت و فروش محصول</span>
            </button>
          </div>
        </div>

        {/* کارت فیلترهای چندلایه */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 space-y-4">
          {/* ردیف ۱: ۵ ستون */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery ?? ''}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی محصول، برند..."
                className="w-full h-10 pr-9 pl-3 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <select
              value={selectedCategory ?? 'all'}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="دسته‌بندی"
              className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
            >
              <option value="all">همه دسته‌بندی‌ها</option>
              {SHOP_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>

            <select
              value={selectedPetType ?? 'all'}
              onChange={(e) => setSelectedPetType(e.target.value as 'all' | ShopSpecies)}
              aria-label="نوع حیوان خانگی"
              className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
            >
              {PET_TYPES.map((pet) => (
                <option key={pet.value} value={pet.value}>
                  {pet.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy ?? 'newest'}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="مرتب‌سازی محصولات"
              className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
            >
              <option value="newest">جدیدترین</option>
              <option value="price_asc">ارزان‌ترین</option>
              <option value="price_desc">گران‌ترین</option>
              <option value="top_rated">محبوب‌ترین</option>
            </select>
          </div>

          {/* ردیف ۲: دکمه فیلترهای پیشرفته و پاک کردن */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-700 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>فیلترهای پیشرفته</span>
              {activeAdvancedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-green-600 text-white text-[10px] font-bold tabular-nums">
                  {activeAdvancedCount}
                </span>
              )}
            </button>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>پاک‌کردن همه فیلترها</span>
              </button>
            )}
          </div>

          {/* پنل بازشونده فیلترهای پیشرفته */}
          {showAdvanced && (
            <div className="pt-3 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* برند */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">برند</label>
                <select
                  value={selectedBrand ?? 'all'}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full h-9 rounded-lg border border-gray-200 px-2.5 text-sm bg-white"
                >
                  <option value="all">همه برندها</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* منطقه */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">استان / منطقه</label>
                <select
                  value={selectedState ?? 'all'}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full h-9 rounded-lg border border-gray-200 px-2.5 text-sm bg-white"
                >
                  {AUSTRALIAN_STATES.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* محدوده قیمت */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1 tabular-nums">
                  بازه قیمت: <span dir="ltr">${minPrice} - ${maxPrice}</span>
                </label>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500 w-10">حداقل</span>
                    <input
                      type="range"
                      min={0}
                      max={500}
                      step={5}
                      value={minPrice}
                      onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice))}
                      className="flex-1 accent-green-600"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500 w-10">حداکثر</span>
                    <input
                      type="range"
                      min={0}
                      max={500}
                      step={5}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice))}
                      className="flex-1 accent-green-600"
                    />
                  </div>
                </div>
              </div>

              {/* جستجو بر اساس شعاع مکانی */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  محدوده مکانی (جستجوی شعاعی)
                </label>
                <select
                  value={radiusCity ?? ''}
                  onChange={(e) => setRadiusCity(e.target.value)}
                  className="w-full h-9 rounded-lg border border-gray-200 px-2.5 text-sm bg-white mb-1.5"
                >
                  <option value="">همه شهرها</option>
                  {AUSTRALIAN_CITIES.map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.label} ({c.state})
                    </option>
                  ))}
                </select>
                {radiusCity && (
                  <div className="flex items-center gap-2 text-xs text-gray-600 tabular-nums">
                    <span>در شعاع {radiusKm} کیلومتر</span>
                    <input
                      type="range"
                      min={10}
                      max={200}
                      step={10}
                      value={radiusKm}
                      onChange={(e) => setRadiusKm(Number(e.target.value))}
                      className="flex-1 accent-green-600"
                    />
                  </div>
                )}
              </div>

              {/* تیک موجودی و تخفیف */}
              <div className="md:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(inStockOnly)}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span>فقط کالاهای موجود</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(onSaleOnly)}
                    onChange={(e) => setOnSaleOnly(e.target.checked)}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span>فقط کالاهای دارای تخفیف</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* شبکه محصولات */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="h-80 rounded-xl bg-white/80 border border-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center space-y-4">
            <Package className="w-12 h-12 text-gray-300 mx-auto" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">محصولی یافت نشد</h2>
              <p className="text-sm text-gray-500 mt-1">
                عبارت جستجو را تغییر دهید یا فیلترهای فعال را پاک کنید.
              </p>
            </div>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-5 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer"
              >
                پاک‌کردن همه فیلترها
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const isOnSale = Boolean(
                product.sale_price && Number(product.sale_price) < Number(product.price)
              );
              const effectivePrice = isOnSale ? Number(product.sale_price) : Number(product.price);
              const discountPct = isOnSale
                ? Math.round(
                    ((Number(product.price) - Number(product.sale_price)) / Number(product.price)) *
                      100
                  )
                : 0;
              const isOut = Number(product.stock_quantity || 0) <= 0;

              return (
                <article
                  key={product.id}
                  onClick={() =>
                    onNavigate(`/productdetails?id=${encodeURIComponent(product.id)}`)
                  }
                  className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col"
                >
                  {/* تصویر ۱۹۲ پیکسل */}
                  <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                    <ResilientImage
                      src={product.images?.[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isOnSale && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-xs font-bold tabular-nums shadow-xs">
                        {discountPct}٪ تخفیف
                      </span>
                    )}
                    {product.is_featured && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-xs font-bold shadow-xs">
                        <Star className="w-3 h-3 fill-current" />
                        <span>برگزیده</span>
                      </span>
                    )}
                    {isOut && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="px-3 py-1 rounded-full bg-white text-gray-900 text-xs font-bold">
                          ناموجود
                        </span>
                      </div>
                    )}
                  </div>

                  {/* بدنه کارت */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                        <span className="truncate font-medium">
                          {product.brand || product.seller_name}
                        </span>
                        {product.city && (
                          <span className="inline-flex items-center gap-0.5 shrink-0">
                            <MapPin className="w-3 h-3" />
                            <span>{formatCityLabel(product.city)}</span>
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-gray-900 group-hover:text-green-700 transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <div dir="ltr" className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-lg font-bold text-gray-900">
                            ${effectivePrice.toFixed(2)}
                          </span>
                          {isOnSale && (
                            <span className="text-xs text-gray-400 line-through">
                              ${Number(product.price).toFixed(2)}
                            </span>
                          )}
                        </div>

                        <div className="inline-flex items-center gap-1 text-xs text-gray-600 tabular-nums">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                          <span className="font-semibold text-gray-800">
                            {Number(product.rating || 0).toFixed(1)}
                          </span>
                          <span className="text-gray-400">({product.total_reviews || 0})</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isOut || addingId === product.id}
                        onClick={(e) => handleAddToCart(e, product)}
                        className="w-full py-2 px-3 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-200 disabled:text-gray-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>
                          {isOut
                            ? 'ناموجود'
                            : addingId === product.id
                              ? 'در حال افزودن...'
                              : 'افزودن به سبد خرید'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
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
