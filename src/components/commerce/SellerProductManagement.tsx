import React, { useState, useEffect, useCallback } from 'react';
import { Package, Eye, Pencil, Trash2, Plus, X } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { SHOP_CATEGORIES } from '../../data/commerceSeeds';
import type { ShopProduct } from '../../types';
import { ResilientImage, CommerceToastBanner } from './CommerceHelpers';

interface SellerProductManagementProps {
  onNavigate: (path: string) => void;
}

export const SellerProductManagement: React.FC<SellerProductManagementProps> = ({
  onNavigate,
}) => {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingProduct, setEditingProduct] = useState<ShopProduct | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editSalePrice, setEditSalePrice] = useState('');
  const [editStock, setEditStock] = useState('0');
  const [editCategory, setEditCategory] = useState('food');
  const [editActive, setEditActive] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ShopProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(
    null
  );

  const loadSellerProducts = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiClient.getSellerShopProducts();
      setProducts(list);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSellerProducts();
  }, [loadSellerProducts]);

  const totalCount = products.length;
  const inStockCount = products.filter((p) => Number(p.stock_quantity || 0) > 5).length;
  const lowStockCount = products.filter(
    (p) => Number(p.stock_quantity || 0) >= 1 && Number(p.stock_quantity || 0) <= 5
  ).length;
  const outStockCount = products.filter((p) => Number(p.stock_quantity || 0) <= 0).length;

  const openEdit = (p: ShopProduct) => {
    setEditingProduct(p);
    setEditName(p.name ?? '');
    setEditDescription(p.description ?? '');
    setEditPrice(String(p.price ?? 0));
    setEditSalePrice(p.sale_price !== null && p.sale_price !== undefined ? String(p.sale_price) : '');
    setEditStock(String(p.stock_quantity ?? 0));
    setEditCategory(p.category ?? 'food');
    setEditActive(p.is_active !== false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await apiClient.updateShopProduct(editingProduct.id, {
        name: editName.trim(),
        description: editDescription.trim(),
        price: Number(editPrice),
        sale_price: editSalePrice.trim() ? Number(editSalePrice) : null,
        stock_quantity: Math.max(0, Math.floor(Number(editStock) || 0)),
        category: editCategory as any,
        is_active: editActive,
      });
      if (res.success && res.data) {
        setProducts((prev) =>
          prev.map((item) => (item.id === editingProduct.id ? res.data! : item))
        );
        setEditingProduct(null);
        setToast({ message: 'مشخصات محصول با موفقیت ویرایش شد!', type: 'success' });
      } else {
        setToast({ message: res.error || 'ویرایش محصول ناموفق بود.', type: 'error' });
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await apiClient.deleteShopProduct(deleteTarget.id);
      if (res.success) {
        setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
        setDeleteTarget(null);
        setToast({ message: 'محصول حذف شد.', type: 'success' });
      } else {
        setToast({ message: res.error || 'حذف محصول ناموفق بود.', type: 'error' });
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">فهرست محصولات ویترین آنلاین</h3>
          <p className="text-sm text-gray-500">
            مدیریت نمایش کالاها در فروشگاه آنلاین، قیمت تخفیف‌خورده و هشدار موجودی انبار
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/createproduct')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن محصول جدید</span>
        </button>
      </div>

      {/* ۴ کارت شاخص موجودی */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-semibold text-gray-500">کل محصولات</div>
          <div className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{totalCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-200 shadow-xs">
          <div className="text-xs font-semibold text-green-700">موجود (&gt;۵ عدد)</div>
          <div className="text-2xl font-bold text-green-700 mt-1 tabular-nums">{inStockCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs">
          <div className="text-xs font-semibold text-amber-700">موجودی کم (۱ تا ۵)</div>
          <div className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">{lowStockCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-red-200 shadow-xs">
          <div className="text-xs font-semibold text-red-700">ناموجود (۰)</div>
          <div className="text-2xl font-bold text-red-700 mt-1 tabular-nums">{outStockCount}</div>
        </div>
      </div>

      {/* شبکه محصولات */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-gray-100 animate-pulse border border-gray-200" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center space-y-3">
          <Package className="w-10 h-10 text-gray-300 mx-auto" />
          <h4 className="text-base font-bold text-gray-900">هنوز محصولی ثبت نشده است</h4>
          <p className="text-sm text-gray-500">اولین محصول فروشگاه آنلاین پت‌شاپ را برای فروش ثبت کنید.</p>
          <button
            type="button"
            onClick={() => onNavigate('/createproduct')}
            className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold cursor-pointer"
          >
            افزودن محصول جدید
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((prod) => {
            const qty = Number(prod.stock_quantity || 0);
            const stockBadge =
              qty <= 0
                ? { label: 'ناموجود', cls: 'bg-red-100 text-red-800 border-red-200' }
                : qty <= 5
                  ? { label: 'موجودی کم', cls: 'bg-amber-100 text-amber-800 border-amber-200' }
                  : { label: 'موجود', cls: 'bg-green-100 text-green-800 border-green-200' };

            return (
              <div
                key={prod.id}
                className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden flex flex-col"
              >
                <div className="h-40 bg-gray-100 relative overflow-hidden">
                  <ResilientImage
                    src={prod.images?.[0]}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 right-2.5 flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${stockBadge.cls}`}>
                      {stockBadge.label} ({qty})
                    </span>
                    {prod.is_active === false && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-800 text-white">
                        غیرفعال
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-bold text-gray-900 line-clamp-1">{prod.name}</h4>
                    <div dir="ltr" className="flex items-baseline justify-end gap-2 mt-1 tabular-nums">
                      <span className="text-base font-bold text-gray-900">
                        ${Number(prod.sale_price ?? prod.price).toFixed(2)}
                      </span>
                      {prod.sale_price && Number(prod.sale_price) < Number(prod.price) && (
                        <span className="text-xs text-gray-400 line-through">
                          ${Number(prod.price).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/productdetails?id=${encodeURIComponent(prod.id)}`)
                      }
                      className="py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>مشاهده</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(prod)}
                      className="py-1.5 rounded-lg border border-blue-200 bg-blue-50/50 hover:bg-blue-100 text-xs font-semibold text-blue-700 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>ویرایش</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(prod)}
                      className="py-1.5 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-100 text-xs font-semibold text-red-700 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* مودال ویرایش محصول */}
      {editingProduct && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
        >
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">ویرایش محصول</h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">نام محصول</label>
                <input
                  type="text"
                  required
                  value={editName ?? ''}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  توضیحات
                </label>
                <textarea
                  rows={3}
                  value={editDescription ?? ''}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    قیمت پایه ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editPrice ?? ''}
                    onChange={(e) => setEditPrice(e.target.value)}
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
                    value={editSalePrice ?? ''}
                    onChange={(e) => setEditSalePrice(e.target.value)}
                    placeholder="بدون تخفیف"
                    className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    تعداد موجودی
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editStock ?? '0'}
                    onChange={(e) => setEditStock(e.target.value)}
                    className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={editCategory ?? 'food'}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm bg-white"
                  >
                    {SHOP_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editActive)}
                  onChange={(e) => setEditActive(e.target.checked)}
                  className="rounded border-gray-300 text-green-600"
                />
                <span>محصول فعال است (نمایش در ویترین آنلاین فروشگاه)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingEdit ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* پنجره تایید حذف */}
      {deleteTarget && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
        >
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900">حذف محصول؟</h3>
            <p className="text-sm text-gray-600">
              آیا از حذف دائمی{' '}
              <span className="font-semibold text-gray-900">«{deleteTarget.name}»</span> اطمینان
              دارید؟ این کالا از سبدهای خرید فعال و علاقه‌مندی‌ها نیز حذف خواهد شد.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'در حال حذف...' : 'تایید و حذف'}
              </button>
            </div>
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
