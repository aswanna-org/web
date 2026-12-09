import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  X,
  Megaphone,
  Layers,
  Image as ImageIcon,
  ArrowRight,
  ChevronDown,
  Search,
  Calendar,
  Clock,
  FileText,
  Landmark,
  MapPin,
} from 'lucide-react';
import PageHero from '../../components/public/PageHero';
import AgroLoader from '../../components/common/AgroLoader';
import Pagination from '../../components/admin/Pagination';
import SEO from '../../components/common/SEO';
import GoogleAd from '../../components/common/GoogleAd';
import { useLocalizedPath } from '../../utils/language';
import { agriNoticeService } from '../../services/agriNotice.service';
import type {
  AgriNoticeItem,
  AgriNoticeCategoryItem,
} from '../../admin/components/agriNotice/types';

const stripHtml = (html?: string | null): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
};

export default function AgriNotices() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { i18n } = useTranslation();
  const { l } = useLocalizedPath();
  const isSinhala = i18n.language === 'si';

  const [notices, setNotices] = useState<AgriNoticeItem[]>([]);
  const [categories, setCategories] = useState<AgriNoticeCategoryItem[]>([]);
  const [totalNotices, setTotalNotices] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  const selectedCategorySlug = searchParams.get('category') || '';
  const urlSearchQuery = searchParams.get('q') || '';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const [searchInput, setSearchInput] = useState(urlSearchQuery);
  const [prevUrlSearchQuery, setPrevUrlSearchQuery] = useState(urlSearchQuery);
  if (urlSearchQuery !== prevUrlSearchQuery) {
    setPrevUrlSearchQuery(urlSearchQuery);
    setSearchInput(urlSearchQuery);
  }
  const [isMobileCategoryOpen, setIsMobileCategoryOpen] = useState(false);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);

  // Close mobile category dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (mobileDropdownRef.current && !mobileDropdownRef.current.contains(event.target as Node)) {
        setIsMobileCategoryOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch Notice Categories with counts
  useEffect(() => {
    const controller = new AbortController();
    agriNoticeService
      .getCategories(controller.signal)
      .then((list) => setCategories(list))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        console.error('Error fetching agri notice categories:', err);
      });
    return () => controller.abort();
  }, []);

  // Fetch Active Agri Notices
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const loadNotices = async () => {
      setIsLoading(true);
      try {
        const result = await agriNoticeService.getNotices({
          page: currentPage,
          limit: 10,
          activeOnly: true,
          categorySlug: selectedCategorySlug || undefined,
          search: urlSearchQuery.trim() || undefined,
          signal: controller.signal,
        });
        if (!cancelled) {
          setNotices(result.items);
          setTotalNotices(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        console.error('Error fetching agri notices:', err);
        if (!cancelled) {
          setNotices([]);
          setTotalNotices(0);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void loadNotices();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [currentPage, selectedCategorySlug, urlSearchQuery]);

  const pick = useCallback(
    (en?: string | null, si?: string | null, base?: string | null): string =>
      isSinhala ? si || en || base || '' : en || base || si || '',
    [isSinhala]
  );

  const getTitle = (item: AgriNoticeItem) =>
    pick(item.titleEn, item.titleSi, item.title) || (isSinhala ? 'කෘෂි දැන්වීම' : 'Agri Notice');

  const getExcerpt = (item: AgriNoticeItem) =>
    stripHtml(pick(item.fullNoticeDetailsEn, item.fullNoticeDetailsSi, item.fullNoticeDetails));

  const getCategoryLabel = useCallback(
    (cat?: AgriNoticeCategoryItem | null) => (cat ? pick(cat.nameEn, cat.nameSi, cat.name) : ''),
    [pick]
  );

  const getMinistry = (item: AgriNoticeItem) =>
    (item.department
      ? pick(item.department.nameEn, item.department.nameSi, item.department.name)
      : '') || pick(item.ministryEn, item.ministrySi, item.ministry);

  const getInstitution = (item: AgriNoticeItem) =>
    (item.institution
      ? pick(item.institution.nameEn, item.institution.nameSi, item.institution.name)
      : '') || pick(item.issuingInstitutionEn, item.issuingInstitutionSi, item.issuingInstitution);

  const getRegion = (item: AgriNoticeItem) =>
    pick(item.regionOrDistrictEn, item.regionOrDistrictSi, item.regionOrDistrict) ||
    (isSinhala ? 'දිවයින පුරා' : 'Island-wide');

  const formatDate = (dateStr?: string | null): string => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString(isSinhala ? 'si-LK' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const handleSelectCategory = (slug: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (!slug || slug === selectedCategorySlug) {
      newParams.delete('category');
    } else {
      newParams.set('category', slug);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchInput.trim()) {
      newParams.set('q', searchInput.trim());
    } else {
      newParams.delete('q');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleClearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug) || null,
    [categories, selectedCategorySlug]
  );

  const activeCategoryLabel = useMemo(() => {
    if (!selectedCategorySlug) {
      return isSinhala ? 'සියලු ප්‍රවර්ග' : 'All Categories';
    }
    if (activeCategoryObj) {
      return getCategoryLabel(activeCategoryObj);
    }
    return selectedCategorySlug;
  }, [selectedCategorySlug, activeCategoryObj, isSinhala, getCategoryLabel]);

  const totalAcrossCategories = useMemo(() => {
    const sum = categories.reduce((acc, c) => acc + (c._count?.notices || 0), 0);
    return sum || totalNotices;
  }, [categories, totalNotices]);

  // Featured (Latest) Notice is the first card on page 1 (matching News.tsx layout)
  const featuredNotice = currentPage === 1 && notices.length > 0 ? notices[0] : null;
  const regularNotices = currentPage === 1 && notices.length > 0 ? notices.slice(1) : notices;

  return (
    <div className="w-full min-h-screen bg-white">
      <SEO
        title={
          isSinhala
            ? 'කෘෂි දැන්වීම් හා ටෙන්ඩර් | Aswanna'
            : 'Agricultural Notices & Tenders | Aswanna'
        }
        description={
          isSinhala
            ? 'ශ්‍රී ලංකාවේ කෘෂිකර්ම අමාත්‍යාංශය, දෙපාර්තමේන්තු හා ආයතන මගින් නිකුත් කරන නිල කෘෂි දැන්වීම්, ටෙන්ඩර්, ගැසට් සහ ලියකියවිලි බාගත කරගන්න.'
            : 'Official Sri Lankan agricultural tenders, procurement notices, gazettes, ministry announcements, and downloadable bidding documents.'
        }
        canonical="/agri-notices"
      />

      {/* Hero Banner (Same PageHero style as News.tsx) */}
      <PageHero
        title={isSinhala ? 'කෘෂි දැන්වීම් හා ටෙන්ඩර්' : 'AGRI NOTICES & TENDERS'}
        description={
          isSinhala
            ? 'කෘෂිකර්ම අමාත්‍යාංශය සහ රාජ්‍ය ආයතන මගින් නිකුත් කරන නිල දැන්වීම්, ටෙන්ඩර් සහ අදාළ ලේඛන එකම තැනකින්.'
            : 'Official agricultural notices, procurement tenders, gazettes, and downloadable tender documents from Sri Lankan agricultural institutions.'
        }
        image="/images/features/agri_notices.jpg"
        gradientColor="#064e3b"
        icon={Megaphone}
        badgeBg="bg-emerald-700"
        waveColor="text-white"
      />

      {/* Main Container */}
      <div className="container mx-auto px-4 lg:px-12 py-8 lg:py-12">
        {/* Top Header Row with Notices Count, Search & Clear Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-3 border-b border-gray-100">
          <div className="flex items-center flex-wrap gap-2">
            <p className="text-xs sm:text-sm font-medium text-gray-500 tracking-wide">
              {totalNotices} {isSinhala ? 'දැන්වීම්' : 'notices'}
              {selectedCategorySlug && (
                <span className="ml-2 font-bold text-emerald-800">— {activeCategoryLabel}</span>
              )}
              {urlSearchQuery && (
                <span className="ml-2 font-semibold text-gray-700">
                  &ldquo;{urlSearchQuery}&rdquo;
                </span>
              )}
            </p>

            {(selectedCategorySlug || urlSearchQuery) && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
              >
                <span>{isSinhala ? 'පෙරහන් ඉවත් කරන්න' : 'Clear filters'}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={
                isSinhala
                  ? 'අංකය, ශීර්ෂය හෝ ආයතනය සොයන්න...'
                  : 'Search ref no, title, ministry...'
              }
              className="w-full pl-9 pr-8 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  const newParams = new URLSearchParams(searchParams);
                  newParams.delete('q');
                  newParams.set('page', '1');
                  setSearchParams(newParams);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>

        {/* Mobile Categories Dropdown (Visible on Mobile/Tablet, Hidden on Desktop lg) */}
        <div className="block lg:hidden mb-6" ref={mobileDropdownRef}>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMobileCategoryOpen(!isMobileCategoryOpen)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl shadow-2xs hover:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                  <Megaphone className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    {isSinhala ? 'දැන්වීම් ප්‍රවර්ගය' : 'Notice Category'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                    {activeCategoryLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full font-mono">
                  {totalNotices}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                    isMobileCategoryOpen ? 'rotate-180 text-emerald-700' : ''
                  }`}
                />
              </div>
            </button>

            {isMobileCategoryOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-30 max-h-80 overflow-y-auto divide-y divide-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    handleSelectCategory('');
                    setIsMobileCategoryOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer ${
                    !selectedCategorySlug
                      ? 'bg-emerald-50 text-emerald-900 font-bold'
                      : 'hover:bg-gray-50 text-gray-800 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Megaphone className="w-4 h-4 text-emerald-700" />
                    <span className="text-xs sm:text-sm">
                      {isSinhala ? 'සියලු ප්‍රවර්ග' : 'All Categories'}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400 font-mono">{totalAcrossCategories}</span>
                </button>

                {categories.map((cat) => {
                  const label = getCategoryLabel(cat);
                  const isSelected = selectedCategorySlug === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        handleSelectCategory(isSelected ? '' : cat.slug);
                        setIsMobileCategoryOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 text-emerald-900 font-bold'
                          : 'hover:bg-gray-50 text-gray-800 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-xs sm:text-sm">{label}</span>
                      </div>
                      <span className="text-xs text-gray-400 font-mono">
                        {cat._count?.notices ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 2-Column Newspaper Layout (EXACT same layout as News.tsx) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Notices Feed (9 cols on lg) */}
          <div className="lg:col-span-9 space-y-6">
            {isLoading ? (
              <div className="py-20 flex justify-center">
                <AgroLoader
                  message={
                    isSinhala
                      ? 'කෘෂි දැන්වීම් පූරණය වෙමින් පවතී...'
                      : 'Loading agricultural notices...'
                  }
                />
              </div>
            ) : notices.length === 0 ? (
              <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
                <AgroLoader message="" className="scale-90 sm:scale-100" />
                <div className="space-y-1.5 pt-1">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    {isSinhala ? 'දැන්වීම් කිසිවක් හමු නොවීය' : 'No Agricultural Notices Found'}
                  </h3>
                  <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
                    {isSinhala
                      ? 'ඔබ සෙවූ නිර්ණායක වලට ගැලපෙන කෘෂි දැන්වීම් දැනට නොමැත. කරුණාකර වෙනත් ප්‍රවර්ගයක් තෝරන්න හෝ පසුව පරීක්ෂා කරන්න.'
                      : 'No notices matched your active filter or search terms. Try clearing filters or check back soon.'}
                  </p>
                </div>
                {(selectedCategorySlug || urlSearchQuery) && (
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="mt-2 px-4 py-2 bg-emerald-700 text-white rounded-full text-xs font-bold hover:bg-emerald-800 transition cursor-pointer"
                  >
                    {isSinhala ? 'සියලු දැන්වීම් බලන්න' : 'View All Notices'}
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* 1. Featured / Latest Notice Card (Top, matching News.tsx) */}
                {featuredNotice &&
                  (() => {
                    const featuredUrl = l(
                      `/agri-notices/${encodeURIComponent(featuredNotice.slug || featuredNotice.id)}`
                    );
                    const featuredTitle = getTitle(featuredNotice);
                    const featuredExcerpt = getExcerpt(featuredNotice);
                    const catLabel = getCategoryLabel(featuredNotice.category);
                    const docsCount = featuredNotice.documents?.length || 0;
                    const closingDateFormatted = formatDate(featuredNotice.autoRemoveDate);

                    return (
                      <article className="group">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start">
                          {/* Left: Featured Image with Bottom Green Accent Line */}
                          <div className="md:col-span-6 w-full relative overflow-hidden rounded-xs bg-gray-100 shadow-2xs">
                            <Link
                              to={featuredUrl}
                              className="block aspect-[16/10] w-full overflow-hidden bg-gray-900/95 relative"
                            >
                              {featuredNotice.noticeImageUrl ? (
                                <>
                                  <img
                                    src={featuredNotice.noticeImageUrl}
                                    alt=""
                                    aria-hidden="true"
                                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none"
                                  />
                                  <img
                                    src={featuredNotice.noticeImageUrl}
                                    alt={featuredTitle}
                                    className="relative z-[1] w-full h-full object-contain group-hover:scale-103 transition-transform duration-500 ease-out"
                                  />
                                </>
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                                  <ImageIcon className="w-12 h-12" />
                                </div>
                              )}
                            </Link>
                            <div className="h-1 bg-[#15803d] w-full" />
                          </div>

                          {/* Right: Featured Headline, Metadata Badges & Excerpt */}
                          <div className="md:col-span-6 flex flex-col justify-between h-full pt-1">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                                {featuredNotice.refNo && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[10px] font-mono font-bold">
                                    {featuredNotice.refNo}
                                  </span>
                                )}
                                {docsCount > 0 && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[10px] font-bold">
                                    <FileText className="w-3 h-3" />
                                    {docsCount}{' '}
                                    {isSinhala ? 'ලේඛන' : docsCount === 1 ? 'Document' : 'Documents'}
                                  </span>
                                )}
                              </div>

                              <Link
                                to={featuredUrl}
                                className="block group-hover:text-emerald-700 transition-colors"
                              >
                                <h2 className="font-bold text-xl sm:text-2xl lg:text-[25px] text-gray-900 leading-tight tracking-tight hover:text-emerald-700 transition-colors">
                                  {featuredTitle}
                                </h2>
                              </Link>

                              {(getMinistry(featuredNotice) || getInstitution(featuredNotice)) && (
                                <p className="text-xs font-semibold text-emerald-800 mt-2 flex items-center gap-1.5">
                                  <Landmark className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                                  <span className="truncate">
                                    {[getMinistry(featuredNotice), getInstitution(featuredNotice)]
                                      .filter(Boolean)
                                      .join(' • ')}
                                  </span>
                                </p>
                              )}

                              {featuredExcerpt && (
                                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2 line-clamp-3">
                                  {featuredExcerpt}
                                </p>
                              )}

                              {closingDateFormatted && (
                                <div className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200/80 text-amber-900 text-[11px] font-semibold">
                                  <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                  <span>
                                    {isSinhala ? 'අවසන් දිනය:' : 'Closing:'} {closingDateFormatted}
                                    {featuredNotice.closingTime
                                      ? ` (${featuredNotice.closingTime})`
                                      : ''}
                                  </span>
                                </div>
                              )}

                              <div>
                                <Link
                                  to={featuredUrl}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 mt-3 transition-colors group/link"
                                >
                                  <span>
                                    {isSinhala
                                      ? 'සම්පූර්ණ දැන්වීම හා ලේඛන බලන්න'
                                      : 'View Full Notice & Documents'}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                                </Link>
                              </div>
                            </div>

                            {/* Meta Line: Published Date | Region | Category */}
                            <div className="text-[11px] sm:text-xs text-gray-500 flex flex-wrap items-center gap-2 mt-4 pt-1 font-medium">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-gray-400" />
                                {formatDate(
                                  featuredNotice.publishedDate || featuredNotice.createdAt
                                )}
                              </span>
                              <span className="text-gray-300">|</span>
                              <span className="inline-flex items-center gap-1 text-gray-600">
                                <MapPin className="w-3 h-3 text-gray-400" />
                                {getRegion(featuredNotice)}
                              </span>
                              {catLabel && featuredNotice.category && (
                                <>
                                  <span className="text-gray-300">|</span>
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectCategory(featuredNotice.category!.slug);
                                    }}
                                    className="text-[#15803d] font-bold hover:underline cursor-pointer"
                                  >
                                    {catLabel}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <hr className="border-gray-200 my-6 sm:my-8" />
                      </article>
                    );
                  })()}

                {/* 2. List of Subsequent Notice Cards (EXACT News.tsx horizontal card style) */}
                <div className="space-y-6 sm:space-y-7">
                  {regularNotices.map((item) => {
                    const itemUrl = l(
                      `/agri-notices/${encodeURIComponent(item.slug || item.id)}`
                    );
                    const itemTitle = getTitle(item);
                    const excerpt = getExcerpt(item);
                    const catLabel = getCategoryLabel(item.category);
                    const docsCount = item.documents?.length || 0;
                    const closingFormatted = formatDate(item.autoRemoveDate);

                    return (
                      <article
                        key={item.id}
                        className="group border-b border-gray-200 pb-6 sm:pb-7 last:border-b-0"
                      >
                        <div className="flex gap-4 sm:gap-6 items-start">
                          {/* Thumbnail on Left */}
                          <Link
                            to={itemUrl}
                            className="w-28 h-20 sm:w-48 sm:h-28 md:w-56 md:h-32 shrink-0 rounded-xs overflow-hidden bg-gray-900/95 border border-gray-100 shadow-2xs relative block"
                          >
                            {item.noticeImageUrl ? (
                              <>
                                <img
                                  src={item.noticeImageUrl}
                                  alt=""
                                  aria-hidden="true"
                                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                                />
                                <img
                                  src={item.noticeImageUrl}
                                  alt={itemTitle}
                                  className="relative z-[1] w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                />
                              </>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                                <ImageIcon className="w-8 h-8" />
                              </div>
                            )}
                          </Link>

                          {/* Content on Right */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                {item.refNo && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[10px] font-mono font-bold">
                                    {item.refNo}
                                  </span>
                                )}
                                {docsCount > 0 && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[10px] font-bold">
                                    <FileText className="w-2.5 h-2.5" />
                                    {docsCount} {isSinhala ? 'ලේඛන' : 'Docs'}
                                  </span>
                                )}
                                {closingFormatted && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/70 text-[10px] font-semibold">
                                    <Clock className="w-2.5 h-2.5" />
                                    {isSinhala ? 'අවසන්:' : 'Closes:'} {closingFormatted}
                                  </span>
                                )}
                              </div>

                              <Link
                                to={itemUrl}
                                className="block group-hover:text-emerald-700 transition-colors"
                              >
                                <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 leading-snug line-clamp-2 hover:text-emerald-700 transition-colors">
                                  {itemTitle}
                                </h3>
                              </Link>

                              {(getMinistry(item) || getInstitution(item)) && (
                                <p className="text-[11px] font-semibold text-emerald-800/90 mt-0.5 truncate">
                                  {[getMinistry(item), getInstitution(item)]
                                    .filter(Boolean)
                                    .join(' • ')}
                                </p>
                              )}

                              {excerpt && (
                                <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 mt-1 leading-relaxed">
                                  {excerpt}
                                </p>
                              )}

                              <Link
                                to={itemUrl}
                                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-emerald-700 hover:text-emerald-900 mt-2 transition-colors group/read"
                              >
                                <span>
                                  {isSinhala ? 'විස්තර හා බාගත කිරීම්' : 'View Details & Download'}
                                </span>
                                <ArrowRight className="w-3 h-3 group-hover/read:translate-x-1 transition-transform" />
                              </Link>
                            </div>

                            {/* Meta Line: Date | Region | Category */}
                            <div className="text-[10px] sm:text-xs text-gray-500 flex flex-wrap items-center gap-2 mt-2.5 font-medium">
                              <span>{formatDate(item.publishedDate || item.createdAt)}</span>
                              <span className="text-gray-300">|</span>
                              <span className="text-gray-600">{getRegion(item)}</span>
                              {catLabel && item.category && (
                                <>
                                  <span className="text-gray-300">|</span>
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectCategory(item.category!.slug);
                                    }}
                                    className="text-[#15803d] font-bold hover:underline cursor-pointer"
                                  >
                                    {catLabel}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Google AdSense Placement (English-only enforced inside GoogleAd) */}
                <GoogleAd
                  slot="6362168210"
                  format="horizontal"
                  showLabel={true}
                  className="my-6"
                />

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pt-6 sm:pt-8 flex justify-center">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={(page) => {
                        const newParams = new URLSearchParams(searchParams);
                        newParams.set('page', page.toString());
                        setSearchParams(newParams);
                        window.scrollTo({ top: 400, behavior: 'smooth' });
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Column: Sidebar Categories (3 cols on lg, matching News.tsx) */}
          <aside className="hidden lg:block lg:col-span-3 space-y-6 lg:pl-2">
            <div className="border-t-[3px] border-[#14532d] pt-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-base sm:text-lg text-gray-900 tracking-tight">
                  {isSinhala ? 'දැන්වීම් ප්‍රවර්ග' : 'Categories'}
                </h3>
                {selectedCategorySlug && (
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('')}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    {isSinhala ? 'සියල්ල' : 'Show all'}
                  </button>
                )}
              </div>

              <div className="space-y-1 divide-y divide-gray-100">
                <button
                  type="button"
                  onClick={() => handleSelectCategory('')}
                  className={`w-full flex items-center justify-between py-2 px-2.5 rounded transition-colors text-left cursor-pointer ${
                    !selectedCategorySlug
                      ? 'bg-emerald-50/80 text-emerald-900 font-bold'
                      : 'hover:bg-gray-50 text-gray-700 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <Megaphone className="w-4 h-4 text-emerald-700" />
                    </div>
                    <span className="text-xs sm:text-sm">
                      {isSinhala ? 'සියලු දැන්වීම්' : 'All Notices'}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400 font-mono">{totalAcrossCategories}</span>
                </button>

                {categories.map((cat) => {
                  const label = getCategoryLabel(cat);
                  const isSelected = selectedCategorySlug === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(isSelected ? '' : cat.slug)}
                      className={`w-full flex items-center justify-between py-2.5 px-2.5 rounded transition-colors text-left cursor-pointer group ${
                        isSelected
                          ? 'bg-emerald-50 text-emerald-900 font-bold'
                          : 'hover:bg-gray-50 text-gray-800 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                          <Layers className="w-4 h-4 text-emerald-600" />
                        </div>
                        <span className="text-xs sm:text-sm group-hover:text-emerald-700 transition-colors truncate">
                          {label}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 font-mono ml-2">
                        {cat._count?.notices ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <GoogleAd
                slot="6362168210"
                format="rectangle"
                showLabel={true}
                className="w-full flex flex-col items-center"
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
