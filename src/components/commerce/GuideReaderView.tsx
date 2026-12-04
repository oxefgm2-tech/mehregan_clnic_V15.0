import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Clock,
  Eye,
  Heart,
  Share2,
  Bookmark,
  BookOpen,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import type { PetGuide, SavedGuide } from '../../types';
import {
  ResilientImage,
  CommerceToastBanner,
  formatLongGuideDate,
  getAuthorInitials,
} from './CommerceHelpers';
import { SafeMarkdown } from './SafeMarkdown';

interface GuideReaderViewProps {
  guideId: string;
  isAuthenticated: boolean;
  onNavigate: (path: string) => void;
  onRequestSignIn?: () => void;
}

const SPECIES_LABELS: Record<string, string> = {
  Dog: 'سگ',
  Cat: 'گربه',
  Bird: 'پرنده',
  Fish: 'ماهی',
  Other: 'سایر حیوانات',
  All: 'همه گونه‌ها',
};

const CATEGORY_LABELS: Record<string, string> = {
  care: 'مراقبت و نگهداری',
  training: 'آموزش و تربیت',
  health: 'سلامت و بهداشت',
  nutrition: 'تغذیه',
  behavior: 'رفتارشناسی',
  grooming: 'آرایش و نظافت',
};

const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'مقدماتی',
  intermediate: 'متوسط',
  advanced: 'پیشرفته',
};

export const GuideReaderView: React.FC<GuideReaderViewProps> = ({
  guideId,
  isAuthenticated,
  onNavigate,
  onRequestSignIn,
}) => {
  const [guide, setGuide] = useState<PetGuide | null>(null);
  const [savedRecord, setSavedRecord] = useState<SavedGuide | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(
    null
  );
  const viewedGuideIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setGuide(null);
    setSavedRecord(null);
    setNotes('');

    async function fetchDetail() {
      try {
        if (!guideId) {
          if (active) setLoading(false);
          return;
        }
        const [fetchedGuide, savedList] = await Promise.all([
          apiClient.getGuide(guideId),
          isAuthenticated ? apiClient.getSavedGuides() : Promise.resolve([]),
        ]);
        if (!active) return;

        if (!fetchedGuide) {
          setGuide(null);
          setLoading(false);
          return;
        }

        setGuide(fetchedGuide);
        const matchSaved = savedList.find((s) => s.guide_id === guideId) || null;
        setSavedRecord(matchSaved);
        setNotes(matchSaved?.notes ?? '');
        setLoading(false);

        if (viewedGuideIdRef.current !== guideId) {
          viewedGuideIdRef.current = guideId;
          const updated = await apiClient.incrementGuideView(guideId);
          if (active && updated) {
            setGuide(updated);
          }
        }
      } catch {
        if (active) setLoading(false);
      }
    }

    fetchDetail();
    return () => {
      active = false;
    };
  }, [guideId, isAuthenticated]);

  const handleToggleSave = async () => {
    if (!guide) return;
    if (!isAuthenticated) {
      setToast({ message: 'برای ذخیره کردن راهنماها ابتدا وارد حساب کاربری شوید.', type: 'info' });
      if (onRequestSignIn) onRequestSignIn();
      return;
    }
    if (savingBookmark) return;
    setSavingBookmark(true);

    try {
      if (savedRecord) {
        const res = await apiClient.unsaveGuide(guide.id);
        if (res.success) {
          setSavedRecord(null);
          setNotes('');
          setGuide((prev) =>
            prev
              ? {
                  ...prev,
                  save_count:
                    res.guide?.save_count ?? Math.max(0, Number(prev.save_count || 0) - 1),
                }
              : prev
          );
          setToast({ message: 'راهنما از فهرست ذخیره‌شده‌ها حذف شد.', type: 'success' });
        }
      } else {
        const res = await apiClient.saveGuide(guide.id, notes);
        if (res.success && res.data) {
          setSavedRecord(res.data);
          setGuide((prev) =>
            prev
              ? {
                  ...prev,
                  save_count: res.guide?.save_count ?? Number(prev.save_count || 0) + 1,
                }
              : prev
          );
          setToast({
            message: 'راهنما ذخیره شد! اکنون می‌توانید در بخش پایین یادداشت شخصی بنویسید.',
            type: 'success',
          });
        }
      }
    } catch {
      setToast({ message: 'به‌روزرسانی وضعیت ذخیره انجام نشد.', type: 'error' });
    } finally {
      setSavingBookmark(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!guide || !savedRecord || savingNotes) return;
    setSavingNotes(true);
    try {
      const res = await apiClient.updateGuideNotes(guide.id, notes);
      if (res.success && res.data) {
        setSavedRecord(res.data);
        setToast({ message: 'یادداشت‌ها ذخیره شد!', type: 'success' });
      } else {
        setToast({ message: res.error || 'ذخیره یادداشت‌ها انجام نشد.', type: 'error' });
      }
    } catch {
      setToast({ message: 'ذخیره یادداشت‌ها انجام نشد.', type: 'error' });
    } finally {
      setSavingNotes(false);
    }
  };

  const handleShare = async () => {
    if (!guide) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: guide.title,
          text: guide.excerpt,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setToast({ message: 'پیوند در حافظه کپی شد!', type: 'success' });
    } catch {
      setToast({ message: 'نشانی صفحه را از نوار آدرس مرورگر کپی کنید.', type: 'info' });
    }
  };

  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="h-10 w-36 rounded-lg bg-gray-200 animate-pulse" />
          <div className="h-96 w-full rounded-xl bg-gray-200 animate-pulse" />
          <div className="h-64 w-full rounded-xl bg-gray-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!guide) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 py-16 px-4 flex items-center justify-center">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center max-w-md space-y-4">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto" />
          <h1 className="text-2xl font-bold text-gray-900">راهنما یافت نشد</h1>
          <p className="text-sm text-gray-500">
            راهنمای مراقبت درخواستی یافت نشد یا دیگر در دسترس نیست.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/petcareguides')}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
          >
            مشاهده همه راهنماها
          </button>
        </div>
      </div>
    );
  }

  const isSaved = Boolean(savedRecord);
  const speciesLabel = SPECIES_LABELS[guide.species] || guide.species;
  const categoryLabel =
    CATEGORY_LABELS[guide.category] || String(guide.category || '').replace(/_/g, ' ');
  const difficultyLabel = DIFFICULTY_LABELS[guide.difficulty_level] || guide.difficulty_level;

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 text-gray-900">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('/petcareguides')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به راهنماها</span>
        </button>

        {/* Hero / Header Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {guide.featured_image && (
            <div className="h-96 w-full overflow-hidden bg-gray-100">
              <ResilientImage
                src={guide.featured_image}
                alt={guide.title}
                fallbackType="guide"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                {speciesLabel}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                {categoryLabel}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                {difficultyLabel}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
              {guide.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-gray-100">
              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center">
                  {getAuthorInitials(guide.author_name)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">
                    نویسنده: {guide.author_name}
                  </div>
                  {guide.created_at && (
                    <div className="text-xs text-gray-500">
                      {formatLongGuideDate(guide.created_at)}
                    </div>
                  )}
                </div>
              </div>

              {/* Meta & Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-4 text-xs text-gray-500 ml-2 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{guide.reading_time_minutes} دقیقه مطالعه</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    <span>{guide.view_count || 0} بازدید</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    <span>{guide.save_count || 0} ذخیره</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>اشتراک‌گذاری</span>
                </button>

                <button
                  type="button"
                  disabled={savingBookmark}
                  onClick={handleToggleSave}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                    isSaved
                      ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
                      : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  <span>{isSaved ? 'ذخیره‌شده' : 'ذخیره راهنما'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Highlighted Excerpt Card */}
        {guide.excerpt && (
          <div className="bg-blue-50/70 border-r-4 border-blue-500 rounded-l-xl p-5 text-gray-800 font-medium leading-relaxed shadow-xs">
            {guide.excerpt}
          </div>
        )}

        {/* Article Body Card */}
        <article className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-10">
          <SafeMarkdown content={guide.content} />
        </article>

        {/* Tags Card */}
        {guide.tags && guide.tags.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="text-sm font-bold text-gray-900 mb-3">برچسب‌ها</h2>
            <div className="flex flex-wrap gap-2">
              {guide.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Private Personal Notes (Authenticated & Saved Only) */}
        {isAuthenticated && isSaved && (
          <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">یادداشت‌های شخصی شما</h2>
              <span className="text-xs text-gray-500">محرمانه در حساب شما</span>
            </div>
            <textarea
              value={notes ?? ''}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="مشاهدات، برنامه غذایی یا یادآوری‌های مربوط به حیوان خانگی خود را بنویسید..."
              className="w-full rounded-lg border border-gray-200 p-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingNotes}
                onClick={handleSaveNotes}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {savingNotes ? 'در حال ذخیره...' : 'ذخیره یادداشت‌ها'}
              </button>
            </div>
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
