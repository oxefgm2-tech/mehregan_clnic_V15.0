import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Heart,
  Clock,
  Eye,
  Dog,
  Cat,
  Bird,
  Fish,
  Rabbit,
  Bookmark,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import type { PetGuide, SavedGuide, GuideSpecies } from '../../types';
import { ResilientImage, CommerceToastBanner } from './CommerceHelpers';

interface PetCareGuidesViewProps {
  isAuthenticated: boolean;
  onNavigate: (path: string) => void;
  onRequestSignIn?: () => void;
}

const SPECIES_TILES: {
  value: GuideSpecies;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}[] = [
  { value: 'Dog', label: 'سگ‌ها', icon: Dog, accent: 'text-amber-600 bg-amber-100' },
  { value: 'Cat', label: 'گربه‌ها', icon: Cat, accent: 'text-purple-600 bg-purple-100' },
  { value: 'Bird', label: 'پرندگان', icon: Bird, accent: 'text-sky-600 bg-sky-100' },
  { value: 'Fish', label: 'ماهی‌ها', icon: Fish, accent: 'text-cyan-600 bg-cyan-100' },
  { value: 'Other', label: 'سایر حیوانات', icon: Rabbit, accent: 'text-emerald-600 bg-emerald-100' },
];

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'همه دسته‌بندی‌ها' },
  { value: 'care', label: 'مراقبت و نگهداری' },
  { value: 'training', label: 'آموزش و تربیت' },
  { value: 'health', label: 'سلامت و بهداشت' },
  { value: 'nutrition', label: 'تغذیه' },
  { value: 'behavior', label: 'رفتارشناسی' },
  { value: 'grooming', label: 'آرایش و نظافت' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'all', label: 'همه سطوح' },
  { value: 'beginner', label: 'مقدماتی' },
  { value: 'intermediate', label: 'متوسط' },
  { value: 'advanced', label: 'پیشرفته' },
];

function getDifficultyBadgeClass(diff?: string): string {
  if (diff === 'beginner') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (diff === 'intermediate') return 'bg-amber-100 text-amber-800 border-amber-200';
  if (diff === 'advanced') return 'bg-purple-100 text-purple-800 border-purple-200';
  return 'bg-gray-100 text-gray-700 border-gray-200';
}

function formatCategoryLabel(cat?: string): string {
  const found = CATEGORY_OPTIONS.find((c) => c.value === cat);
  return found ? found.label : String(cat || 'عمومی').replace(/_/g, ' ');
}

function formatDifficultyLabel(diff?: string): string {
  const found = DIFFICULTY_OPTIONS.find((d) => d.value === diff);
  return found ? found.label : String(diff || 'مقدماتی');
}

export const PetCareGuidesView: React.FC<PetCareGuidesViewProps> = ({
  isAuthenticated,
  onNavigate,
  onRequestSignIn,
}) => {
  const [guides, setGuides] = useState<PetGuide[]>([]);
  const [savedGuides, setSavedGuides] = useState<SavedGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<GuideSpecies | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(
    null
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [guideList, savedList] = await Promise.all([
        apiClient.getGuides(true),
        isAuthenticated ? apiClient.getSavedGuides() : Promise.resolve([]),
      ]);
      setGuides(guideList);
      setSavedGuides(savedList);
    } catch {
      setGuides([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const savedSet = useMemo(() => new Set(savedGuides.map((s) => s.guide_id)), [savedGuides]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guides.filter((g) => {
      if (activeTab === 'saved' && !savedSet.has(g.id)) return false;

      if (selectedSpecies !== 'All') {
        if (g.species !== selectedSpecies && g.species !== 'All') return false;
      }

      if (selectedCategory !== 'all' && g.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'all' && g.difficulty_level !== selectedDifficulty) return false;

      if (q) {
        const hay = [
          g.title,
          g.excerpt,
          g.category,
          formatCategoryLabel(g.category),
          g.species,
          ...(g.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [guides, savedSet, activeTab, selectedSpecies, selectedCategory, selectedDifficulty, searchQuery]);

  const handleToggleSave = async (e: React.MouseEvent, guide: PetGuide) => {
    e.stopPropagation();
    e.preventDefault();

    if (!isAuthenticated) {
      setToast({ message: 'برای ذخیره کردن راهنماها ابتدا وارد حساب کاربری شوید.', type: 'info' });
      if (onRequestSignIn) onRequestSignIn();
      return;
    }

    if (savingId) return;
    setSavingId(guide.id);
    const alreadySaved = savedSet.has(guide.id);

    try {
      if (alreadySaved) {
        const res = await apiClient.unsaveGuide(guide.id);
        if (res.success) {
          setSavedGuides((prev) => prev.filter((s) => s.guide_id !== guide.id));
          setGuides((prev) =>
            prev.map((item) =>
              item.id === guide.id
                ? {
                    ...item,
                    save_count:
                      res.guide?.save_count ?? Math.max(0, Number(item.save_count || 0) - 1),
                  }
                : item
            )
          );
          setToast({ message: 'راهنما از فهرست ذخیره‌شده‌ها حذف شد.', type: 'success' });
        }
      } else {
        const res = await apiClient.saveGuide(guide.id);
        if (res.success && res.data) {
          setSavedGuides((prev) => [res.data!, ...prev]);
          setGuides((prev) =>
            prev.map((item) =>
              item.id === guide.id
                ? {
                    ...item,
                    save_count: res.guide?.save_count ?? Number(item.save_count || 0) + 1,
                  }
                : item
            )
          );
          setToast({ message: 'راهنما با موفقیت ذخیره شد!', type: 'success' });
        }
      }
    } catch {
      setToast({ message: 'به‌روزرسانی وضعیت ذخیره انجام نشد.', type: 'error' });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8 text-gray-900"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg">
            <BookOpen className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
            راهنمای نگهداری حیوانات خانگی
          </h1>
          <p className="text-gray-600 text-base">
            توصیه‌های تخصصی دامپزشکی در زمینه تغذیه، تربیت، سلامت و مراقبت روزانه از حیوان خانگی شما
          </p>
        </div>

        {/* 5 Clickable Species Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          {SPECIES_TILES.map((sp) => {
            const Icon = sp.icon;
            const isSelected = selectedSpecies === sp.value;
            return (
              <button
                key={sp.value}
                type="button"
                onClick={() =>
                  setSelectedSpecies((prev) => (prev === sp.value ? 'All' : sp.value))
                }
                className={`p-4 rounded-xl bg-white border transition-all cursor-pointer flex flex-col items-center gap-2.5 ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md scale-105 bg-blue-50/40'
                    : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${sp.accent}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-semibold text-sm text-gray-900">{sp.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filter Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery ?? ''}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی عنوان راهنما، موضوع یا برچسب..."
                className="w-full h-10 pr-9 pl-3 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={selectedCategory ?? 'all'}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="فیلتر بر اساس دسته‌بندی"
              className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={selectedDifficulty ?? 'all'}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              aria-label="فیلتر بر اساس سطح"
              className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* All Guides / Saved Tabs */}
        <div className="inline-flex bg-white/80 backdrop-blur-xs p-1 rounded-xl border border-gray-200 shadow-xs gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            همه راهنماها ({guides.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'saved'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>ذخیره‌شده‌ها ({savedGuides.length})</span>
          </button>
        </div>

        {/* Guide Grid / Loading / Empty States */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-80 rounded-xl bg-white/70 border border-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : filteredGuides.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center space-y-4">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto" />
            {activeTab === 'saved' ? (
              <>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">هنوز راهنمایی ذخیره نشده است</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    راهنماهای مورد علاقه خود را نشانه‌گذاری کنید تا بعداً به‌سرعت به آن‌ها دسترسی داشته باشید
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  مشاهده راهنماها
                </button>
              </>
            ) : (
              <div>
                <h2 className="text-xl font-bold text-gray-900">راهنمایی یافت نشد</h2>
                <p className="text-sm text-gray-500 mt-1">
                  فیلترها یا عبارت جستجو را تغییر دهید و دوباره امتحان کنید
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGuides.map((guide) => {
              const isSaved = savedSet.has(guide.id);
              const isSaving = savingId === guide.id;

              return (
                <article
                  key={guide.id}
                  onClick={() => onNavigate(`/guidedetails?id=${encodeURIComponent(guide.id)}`)}
                  className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col"
                >
                  {/* Cover Image (192px) */}
                  <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                    <ResilientImage
                      src={guide.featured_image}
                      alt={guide.title}
                      fallbackType="guide"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                          {guide.title}
                        </h3>
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={(e) => handleToggleSave(e, guide)}
                          aria-label={isSaved ? 'حذف از ذخیره‌شده‌ها' : 'ذخیره راهنما'}
                          className={`p-2 rounded-full border shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
                            isSaved
                              ? 'bg-red-50 border-red-200 text-red-500'
                              : 'bg-white border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                          {formatCategoryLabel(guide.category)}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getDifficultyBadgeClass(
                            guide.difficulty_level
                          )}`}
                        >
                          {formatDifficultyLabel(guide.difficulty_level)}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
                        {guide.excerpt}
                      </p>

                      {guide.tags && guide.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {guide.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{guide.reading_time_minutes} دقیقه مطالعه</span>
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          <span>{guide.view_count || 0}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Heart className="w-3.5 h-3.5" />
                          <span>{guide.save_count || 0}</span>
                        </span>
                      </div>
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
