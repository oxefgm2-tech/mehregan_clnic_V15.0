import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  Search,
  RefreshCw,
  Download,
  AlertCircle,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { clinicFetch } from '../../services/apiClient';

interface CatalogPriceRow {
  id: string;
  category: string;
  title: string;
  priceDisplay: string;
  duration: string;
  source: string;
}

interface LegacyPricingExtractionPipelineProps {
  onRegisterToNewCatalog?: (migratedItems: any[]) => void;
}

export const LegacyPricingExtractionPipeline: React.FC<LegacyPricingExtractionPipelineProps> = () => {
  const [items, setItems] = useState<CatalogPriceRow[]>([]);
  const [counts, setCounts] = useState<{ services: number; warehouseProducts: number; shopProducts: number }>({
    services: 0,
    warehouseProducts: 0,
    shopProducts: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await clinicFetch('/api/it/pricing-catalog');
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || `دریافت فهرست تعرفه‌ها ناموفق بود (HTTP ${res.status}).`);
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      if (data.counts) setCounts(data.counts);
    } catch (err: any) {
      setErrorMsg(`خطا در برقراری ارتباط با سرور تعرفه‌ها: ${err?.message || 'Network Error'}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const filteredItems = items.filter((item) => {
    const matchSource = sourceFilter === 'all' || item.source === sourceFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q);
    return matchSource && matchSearch;
  });

  const handleExportCsv = () => {
    const csvData =
      'ID,Source,Category,Title,Price,Duration\n' +
      filteredItems
        .map((i) => `"${i.id}","${i.source}","${i.category}","${i.title}","${i.priceDisplay}","${i.duration}"`)
        .join('\n');
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clinic_pricing_catalog_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-800">کاتالوگ واقعی قیمت خدمات، انبار و پت‌شاپ کلینیک</h2>
            <p className="text-xs text-slate-500">
              بارگذاری مستقیم از پایگاه داده فعلی کلینیک (بدون قیمت‌ها یا آمار ساختگی استخراج‌شده)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadCatalog}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>بروزرسانی از سرور</span>
          </button>

          <button
            onClick={handleExportCsv}
            disabled={filteredItems.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی CSV</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Real Counts Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] text-slate-500">خدمات تعرفه‌گذاری‌شده کلینیک</div>
          <div className="text-xl font-black text-slate-800 mt-1">{counts.services.toLocaleString('fa-IR')} مورد</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] text-slate-500">اقلام ثبت‌شده در انبار</div>
          <div className="text-xl font-black text-indigo-700 mt-1">{counts.warehouseProducts.toLocaleString('fa-IR')} کالا</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] text-slate-500">محصولات پت‌شاپ آنلاین</div>
          <div className="text-xl font-black text-emerald-700 mt-1">{counts.shopProducts.toLocaleString('fa-IR')} محصول</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
          <input
            type="text"
            placeholder="جستجو در عنوان یا دسته‌بندی..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
        >
          <option value="all">همه منابع ({items.length})</option>
          <option value="کاتالوگ خدمات کلینیک">کاتالوگ خدمات کلینیک</option>
          <option value="انبار کلینیک">انبار کلینیک</option>
          <option value="پت‌شاپ">پت‌شاپ</option>
        </select>
      </div>

      {/* Real Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
              <tr>
                <th className="p-3">عنوان</th>
                <th className="p-3">دسته‌بندی</th>
                <th className="p-3">منبع واقعی</th>
                <th className="p-3">مدت‌زمان</th>
                <th className="p-3">مبلغ / تعرفه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    {isLoading ? 'در حال بارگذاری از سرور...' : 'هیچ رکوردی مطابق فیلتر یافت نشد.'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={`${item.source}-${item.id}`} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{item.title}</td>
                    <td className="p-3">{item.category}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 inline-flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        {item.source}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{item.duration}</td>
                    <td className="p-3 font-mono font-bold text-emerald-800">{item.priceDisplay}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
