import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getDistricts } from 'sl-gnd-dsd-districts';
import {
  Search,
  X,
  RotateCcw,
  MapPin,
  Clock,
  Layers,
  Sprout,
  Users,
  Calendar,
  ShieldCheck,
  Coins,
  ArrowUpRight,
  GraduationCap,
  Plus,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import PageHero from '../../components/public/PageHero';
import SEO from '../../components/common/SEO';
import AgroLoader from '../../components/common/AgroLoader';
import CustomDropdown from '../../components/ui/CustomDropdown';
import Pagination from '../../components/admin/Pagination';
import { CardWaveDivider, AswannaLeafBadge } from '../../components/ui/Card';
import { useLocalizedPath } from '../../utils/language';
import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import AgriOpportunityFormModal from '../../admin/components/agriTrainingOpportunity/AgriOpportunityFormModal';
import type {
  AgriOpportunityItem,
  AgriOpportunityFormOptions,
} from '../../admin/components/agriTrainingOpportunity/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80';

const DEFAULT_OPTIONS: AgriOpportunityFormOptions = {
  sectors: [],
  fields: [],
  durations: [],
  accommodations: [],
  qualifications: [],
};

export default function AgriTrainingOpportunities() {
  const { i18n } = useTranslation();
  const { l } = useLocalizedPath();
  const { user, isAuthenticated } = useAuth();
  const { openLoginModal } = useAuthModal();
  const isSinhala = i18n.language.startsWith('si');

  const [items, setItems] = useState<AgriOpportunityItem[]>([]);
  const [options, setOptions] = useState<AgriOpportunityFormOptions>(DEFAULT_OPTIONS);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 12;

  // Post Opportunity Modal (for public/logged-in users)
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [pendingPostAfterAuth, setPendingPostAfterAuth] = useState(false);
  const [postSuccessBanner, setPostSuccessBanner] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [selectedField, setSelectedField] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState('all');
  const [naitaOnly, setNaitaOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setCurrentPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load lookup filter options
  const fetchFilterOptions = useCallback(() => {
    fetch(`${API_BASE_URL}/agri-training-opportunities/form-options`)
      .then((res) => res.json())
      .then((json) => {
        const data = json.data || json;
        setOptions({
          sectors: Array.isArray(data.sectors) ? data.sectors : [],
          fields: Array.isArray(data.fields) ? data.fields : [],
          durations: Array.isArray(data.durations) ? data.durations : [],
          accommodations: Array.isArray(data.accommodations) ? data.accommodations : [],
          qualifications: Array.isArray(data.qualifications) ? data.qualifications : [],
        });
      })
      .catch((err) => console.error('Failed to fetch training filter options:', err));
  }, []);

  useEffect(() => {
    fetchFilterOptions();
  }, [fetchFilterOptions]);

  useEffect(() => {
    if (isAuthenticated && pendingPostAfterAuth) {
      setPendingPostAfterAuth(false);
      setIsPostModalOpen(true);
    }
  }, [isAuthenticated, pendingPostAfterAuth]);

  // Fetch active opportunities
  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(limit),
        isActive: 'true',
      });
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (selectedDistrict !== 'all') params.append('district', selectedDistrict);
      if (selectedSector !== 'all') params.append('sectorId', selectedSector);
      if (selectedField !== 'all') params.append('fieldId', selectedField);
      if (selectedDuration !== 'all') params.append('durationId', selectedDuration);
      if (naitaOnly) params.append('isNaitaApproved', 'true');
      if (openOnly) params.append('onlyOpen', 'true');

      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load training opportunities');

      const list = json.data || json.items || [];
      setItems(Array.isArray(list) ? list : []);
      setTotalCount(json.pagination?.total ?? list.length ?? 0);
      setTotalPages(json.pagination?.totalPages || 1);
    } catch (err) {
      console.error('Error fetching training opportunities:', err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    limit,
    debouncedSearch,
    selectedDistrict,
    selectedSector,
    selectedField,
    selectedDuration,
    naitaOnly,
    openOnly,
  ]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  // District options from sl-gnd-dsd-districts
  const districtOptions = useMemo(() => {
    try {
      const list = getDistricts();
      return [
        { value: 'all', label: isSinhala ? 'සියලු දිස්ත්‍රික්ක' : 'All Districts' },
        ...list.map((d) => ({
          value: d.nameEn,
          label: isSinhala ? `${d.nameSi} (${d.nameEn})` : d.nameEn,
        })),
      ];
    } catch {
      return [{ value: 'all', label: isSinhala ? 'සියලු දිස්ත්‍රික්ක' : 'All Districts' }];
    }
  }, [isSinhala]);

  const sectorOptions = useMemo(
    () => [
      { value: 'all', label: isSinhala ? 'සියලු අංශ (Sectors)' : 'All Sectors' },
      ...options.sectors.map((s) => ({
        value: s.id,
        label: isSinhala ? s.nameSi || s.nameEn : s.nameEn || s.nameSi,
      })),
    ],
    [options.sectors, isSinhala]
  );

  const fieldOptions = useMemo(
    () => [
      { value: 'all', label: isSinhala ? 'සියලු ක්ෂේත්‍ර (Fields)' : 'All Fields' },
      ...options.fields.map((f) => ({
        value: f.id,
        label: isSinhala ? f.nameSi || f.nameEn : f.nameEn || f.nameSi,
      })),
    ],
    [options.fields, isSinhala]
  );

  const durationOptions = useMemo(
    () => [
      { value: 'all', label: isSinhala ? 'සියලු කාලසීමාවන්' : 'All Durations' },
      ...options.durations.map((d) => ({
        value: d.id,
        label: isSinhala ? d.nameSi || d.nameEn : d.nameEn || d.nameSi,
      })),
    ],
    [options.durations, isSinhala]
  );

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      selectedDistrict !== 'all' ||
      selectedSector !== 'all' ||
      selectedField !== 'all' ||
      selectedDuration !== 'all' ||
      naitaOnly ||
      openOnly
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedDistrict('all');
    setSelectedSector('all');
    setSelectedField('all');
    setSelectedDuration('all');
    setNaitaOnly(false);
    setOpenOnly(false);
    setCurrentPage(1);
  };

  const pageTitle = isSinhala
    ? 'කෘෂිකාර්මික පුහුණු අවස්ථා සහ ප්‍රායෝගික පුහුණුව | Aswanna'
    : 'Agricultural Training Opportunities & Internships | Aswanna';

  const pageDesc = isSinhala
    ? 'ශ්‍රී ලංකාවේ කෘෂිකාර්මික ආයතන, ගොවිපොළ සහ පර්යේෂණ මධ්‍යස්ථානවල පවතින NAITA අනුමත සහ ප්‍රායෝගික පුහුණු අවස්ථා සොයාගන්න.'
    : 'Discover practical agricultural training opportunities, NAITA-approved internships, and field placements across Sri Lanka.';

  return (
    <div className="w-full min-h-screen bg-gray-50 pb-28 sm:pb-32 lg:pb-16 font-sans">
      <SEO title={pageTitle} description={pageDesc} canonical="/agri-training-opportunities" />

      <PageHero
        title={isSinhala ? 'කෘෂිකාර්මික පුහුණු අවස්ථා' : 'Agri Training Opportunities'}
        description={
          isSinhala
            ? 'ශ්‍රී ලංකාව පුරා ප්‍රමුඛ කෘෂි ආයතන, පර්යේෂණ මධ්‍යස්ථාන සහ නවීන ගොවිපොළවල ප්‍රායෝගික පුහුණු අවස්ථා සහ අභ්‍යාසලාභී වැඩසටහන් සොයාගන්න.'
            : 'Find verified agricultural internships, NAITA-approved training programs, and hands-on field placements across Sri Lanka.'
        }
        image="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1600&q=80"
        gradientColor="#006837"
        icon={GraduationCap}
        badgeBg="bg-[#006837]"
        waveColor="text-gray-50"
      />

      <div className="container mx-auto px-4 lg:px-12 mt-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="text-base sm:text-2xl font-bold text-gray-900 truncate">
              {isSinhala ? 'පවතින පුහුණු අවස්ථා' : 'Available Training Opportunities'}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#006837] text-[11px] sm:text-xs font-bold shrink-0">
              {totalCount}
            </span>
          </div>

          {/* Quick Toggle Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setNaitaOnly((v) => !v);
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                naitaOnly
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-blue-400 hover:text-blue-700'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isSinhala ? 'NAITA අනුමත පමණි' : 'NAITA Approved'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenOnly((v) => !v);
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                openOnly
                  ? 'bg-[#006837] text-white border-[#006837] shadow-xs'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-400 hover:text-[#006837]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{isSinhala ? 'විවෘත අවස්ථා පමණි' : 'Open Slots Only'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  setPendingPostAfterAuth(true);
                  openLoginModal();
                } else {
                  setIsPostModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#006837] hover:bg-[#00532c] text-white border border-[#006837] shadow-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>
                {isSinhala ? 'පුහුණු අවස්ථාවක් එක් කරන්න' : 'Post Opportunity'}
              </span>
            </button>
          </div>
        </div>

        {/* Submission Success Banner */}
        {postSuccessBanner && (
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs shadow-2xs">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#006837] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">{postSuccessBanner}</p>
                <p className="text-[11px] text-emerald-800/90">
                  {isSinhala
                    ? 'ඔබගේ User Dashboard හරහා අනුමැති තත්ත්වය සහ ලැබෙන අයදුම්පත් බලාගත හැක.'
                    : 'Track approval status and view incoming student applications anytime in your User Dashboard.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/dashboard/training-opportunities"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#006837] hover:bg-[#00532c] text-white font-bold text-[11px] transition"
              >
                <span>{isSinhala ? 'මගේ Dashboard බලන්න' : 'Go to My Dashboard'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
              <button
                type="button"
                onClick={() => setPostSuccessBanner(null)}
                className="p-1 text-emerald-700 hover:bg-emerald-100 rounded-full cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="space-y-3 mb-8">
          <div className="relative group">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-emerald-700">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder={
                isSinhala
                  ? 'ආයතනයේ නම, තනතුර, දිස්ත්‍රික්කය හෝ ලිපිනය අනුව සොයන්න...'
                  : 'Search by institute, training title, district, or location...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 sm:py-3 rounded-xl sm:rounded-full border border-gray-200/90 bg-white hover:border-emerald-500/60 focus:border-[#006837] focus:ring-2 focus:ring-[#006837]/15 outline-none transition-all text-xs sm:text-sm text-gray-800 shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-200/80 hover:bg-gray-300 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
                title={isSinhala ? 'සෙවීම ඉවත් කරන්න' : 'Clear search'}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            <CustomDropdown
              value={selectedDistrict}
              onChange={(val) => {
                setSelectedDistrict(val);
                setCurrentPage(1);
              }}
              options={districtOptions}
              placeholder={isSinhala ? 'සියලු දිස්ත්‍රික්ක' : 'All Districts'}
            />

            <CustomDropdown
              value={selectedSector}
              onChange={(val) => {
                setSelectedSector(val);
                setCurrentPage(1);
              }}
              options={sectorOptions}
              placeholder={isSinhala ? 'සියලු අංශ' : 'All Sectors'}
            />

            <CustomDropdown
              value={selectedField}
              onChange={(val) => {
                setSelectedField(val);
                setCurrentPage(1);
              }}
              options={fieldOptions}
              placeholder={isSinhala ? 'සියලු ක්ෂේත්‍ර' : 'All Fields'}
            />

            <CustomDropdown
              value={selectedDuration}
              onChange={(val) => {
                setSelectedDuration(val);
                setCurrentPage(1);
              }}
              options={durationOptions}
              placeholder={isSinhala ? 'සියලු කාලසීමාවන්' : 'All Durations'}
            />
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-gray-500 font-medium">
                {isSinhala ? 'ක්‍රියාකාරී පෙරහන්' : 'Active filters'} ({totalCount})
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1 rounded-full bg-white hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 text-gray-800 font-bold text-xs shadow-xs transition-all group cursor-pointer"
              >
                <span>{isSinhala ? 'පෙරහන් ඉවත් කරන්න' : 'Clear All Filters'}</span>
                <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center group-hover:-rotate-180 transition-transform duration-300">
                  <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Content: Loader / Empty / Opportunity Cards Grid */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <AgroLoader
              message={
                isSinhala
                  ? 'කෘෂි පුහුණු අවස්ථා පූරණය වෙමින් පවතී...'
                  : 'Loading training opportunities...'
              }
            />
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
            <AgroLoader message="" className="scale-90 sm:scale-100" />
            <div className="space-y-1.5 pt-1">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                {isSinhala ? 'පුහුණු අවස්ථා හමු නොවීය' : 'No Training Opportunities Found'}
              </h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
                {isSinhala
                  ? 'ඔබ තෝරාගත් පෙරහන් වලට ගැළපෙන පුහුණු අවස්ථා දැනට නොමැත. පෙරහන් ඉවත් කර නැවත පරීක්ෂා කරන්න.'
                  : 'No matching training programs were found for your current filters. Try clearing your filters or checking back soon.'}
              </p>
            </div>
            {hasActiveFilters && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center justify-between gap-2.5 pl-5 pr-2 py-2 rounded-full bg-white/70 hover:bg-white/95 backdrop-blur-xl border border-gray-200/80 hover:border-emerald-300 text-gray-900 font-bold text-xs sm:text-sm shadow-[0_4px_16px_rgba(0,0,0,0.05),inset_0_1px_1.5px_rgba(255,255,255,1)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 group cursor-pointer"
                >
                  <span className="truncate">{isSinhala ? 'සියලු පෙරහන් ඉවත් කරන්න' : 'Clear All Filters'}</span>
                  <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100/80 flex items-center justify-center group-hover:-rotate-180 transition-transform duration-300 shadow-2xs shrink-0">
                    <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
              {items.map((item, index) => {
                const title = isSinhala
                  ? item.positionTitleSi || item.positionTitleEn
                  : item.positionTitleEn || item.positionTitleSi;
                const institute = isSinhala
                  ? item.instituteNameSi || item.instituteNameEn
                  : item.instituteNameEn || item.instituteNameSi;
                const districtLabel = isSinhala
                  ? item.districtSi || item.districtEn
                  : item.districtEn || item.districtSi;
                const sectorLabel = isSinhala
                  ? item.sector?.nameSi || item.sector?.nameEn
                  : item.sector?.nameEn || item.sector?.nameSi;
                const fieldLabel = isSinhala
                  ? item.field?.nameSi || item.field?.nameEn
                  : item.field?.nameEn || item.field?.nameSi;
                const durationLabel = isSinhala
                  ? item.duration?.nameSi || item.duration?.nameEn
                  : item.duration?.nameEn || item.duration?.nameSi;

                const deadlineDate = item.applicationDeadline
                  ? new Date(item.applicationDeadline)
                  : null;
                const isExpired = deadlineDate ? deadlineDate < new Date() : false;
                const deadlineFormatted = deadlineDate
                  ? deadlineDate.toLocaleDateString(isSinhala ? 'si-LK' : 'en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '';

                return (
                  <div
                    key={item.id}
                    style={{ animationDelay: `${Math.min(index * 45, 500)}ms` }}
                    className="animate-card-pop h-full"
                  >
                    <Link
                      to={l(`/agri-training-opportunities/${item.slug}`)}
                      className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_16px_36px_rgba(0,0,0,0.12)] transition-all duration-300 border border-gray-100 flex flex-col h-full overflow-hidden group hover:-translate-y-1.5 cursor-pointer"
                    >
                      {/* Top Cover Photo + Floating Logo Badge + Wave */}
                      <div className="relative">
                        <div className="relative h-28 sm:h-40 w-full overflow-hidden bg-emerald-950">
                          <img
                            src={item.coverPhotoUrl || DEFAULT_COVER}
                            alt={title}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              if (!target.dataset.fallbackTried) {
                                target.dataset.fallbackTried = 'true';
                                target.src = DEFAULT_COVER;
                              }
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />

                          {/* Top Corner Badges */}
                          <div className="absolute top-2 sm:top-3 left-2 sm:left-3 right-2 sm:right-3 flex items-center justify-between gap-1 sm:gap-2 z-10 pointer-events-none">
                            {sectorLabel && (
                              <span className="h-5 sm:h-6 inline-flex items-center gap-1 bg-white/90 backdrop-blur-md text-gray-900 text-[9px] sm:text-[11px] font-bold px-1.5 sm:px-2.5 rounded-full shadow-xs max-w-[60%]">
                                <Layers className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#006837] shrink-0" />
                                <span className="truncate">{sectorLabel}</span>
                              </span>
                            )}

                            {item.isNaitaApproved && (
                              <span className="h-5 sm:h-6 inline-flex items-center gap-0.5 sm:gap-1 bg-blue-600/95 backdrop-blur-md text-white text-[9px] sm:text-[11px] font-bold px-1.5 sm:px-2.5 rounded-full shadow-xs ml-auto shrink-0">
                                <ShieldCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                                <span>NAITA</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <CardWaveDivider />

                        {/* Floating Round Institute Logo / Icon Badge */}
                        <div className="absolute -bottom-3 sm:-bottom-4 left-2.5 sm:left-4 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white border-[2px] sm:border-[3px] border-white shadow-md flex items-center justify-center overflow-hidden group-hover:scale-110 transition-transform">
                          {item.logoUrl ? (
                            <img
                              src={item.logoUrl}
                              alt={institute}
                              className="w-full h-full object-contain p-0.5 sm:p-1"
                            />
                          ) : (
                            <div className="w-full h-full bg-[#006837] text-white flex items-center justify-center">
                              <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                          )}
                        </div>

                        {/* Open Slots Pill on Right Side of Wave */}
                        <div className="absolute -bottom-2 sm:-bottom-2.5 right-2 sm:right-3.5 z-20">
                          <span
                            className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-bold border shadow-2xs ${
                              item.openSlots > 0 && !isExpired
                                ? 'bg-emerald-50 text-[#006837] border-emerald-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            <Users className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span>
                              {item.openSlots}/{item.totalSlots}
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="pt-4 sm:pt-6 px-2.5 sm:px-4 pb-2.5 sm:pb-4 flex flex-col flex-1">
                        <div className="mb-1.5 sm:mb-2">
                          <h3 className="text-xs sm:text-sm font-bold text-[#143d4d] group-hover:text-[#006837] transition-colors leading-snug line-clamp-2 mb-0.5 sm:mb-1">
                            {title}
                          </h3>
                          <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium line-clamp-1">
                            {institute}
                          </p>
                        </div>

                        {/* Meta Chips */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 sm:gap-y-1.5 gap-x-2 my-1.5 sm:my-2 text-[10px] sm:text-xs text-gray-600">
                          <div className="flex items-center gap-1 min-w-0">
                            <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-700 shrink-0" />
                            <span className="truncate font-medium">{districtLabel}</span>
                          </div>
                          {durationLabel && (
                            <div className="flex items-center gap-1 min-w-0">
                              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-700 shrink-0" />
                              <span className="truncate font-medium">{durationLabel}</span>
                            </div>
                          )}
                          {fieldLabel && (
                            <div className="hidden sm:flex items-center gap-1.5 min-w-0 sm:col-span-2">
                              <Sprout className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                              <span className="truncate font-medium">{fieldLabel}</span>
                            </div>
                          )}
                        </div>

                        {/* Stipend & Deadline Row */}
                        <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2 my-1.5 sm:my-2 pt-1.5 sm:pt-2 border-t border-gray-100/80 text-[9.5px] sm:text-[11px]">
                          {item.stipend ? (
                            <span className="inline-flex items-center gap-0.5 sm:gap-1 font-bold text-emerald-800 bg-emerald-50 px-1.5 sm:px-2 py-0.5 rounded-full truncate">
                              <Coins className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                              Rs. {Number(item.stipend).toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-gray-400 font-medium truncate">
                              {isSinhala ? 'ප්‍රායෝගික පුහුණුව' : 'Training'}
                            </span>
                          )}

                          {deadlineFormatted && (
                            <span
                              className={`hidden sm:inline-flex items-center gap-1 font-semibold ${
                                isExpired ? 'text-red-600' : 'text-gray-500'
                              }`}
                            >
                              <Calendar className="w-3 h-3" />
                              <span>{deadlineFormatted}</span>
                            </span>
                          )}
                        </div>

                        {/* Card Footer */}
                        <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-gray-100 mt-auto">
                          <span className="bg-[#006837] group-hover:bg-[#00532c] text-white text-[10px] sm:text-xs font-semibold px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full inline-flex items-center gap-1 transition-all shadow-xs">
                            <span>{isSinhala ? 'වැඩි විස්තර' : 'Details'}</span>
                            <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </span>

                          <AswannaLeafBadge />
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 rounded-2xl overflow-hidden border border-gray-200/80 shadow-xs">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(p) => {
                    setCurrentPage(p);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  totalItems={totalCount}
                  pageSize={limit}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Post New Opportunity Popup Modal (For Logged-in Users / Admins) */}
      <AgriOpportunityFormModal
        isOpen={isPostModalOpen}
        editingItem={null}
        options={options}
        mode={user?.role === 'ADMIN' ? 'admin' : 'user'}
        onClose={() => setIsPostModalOpen(false)}
        onSaved={(msg) => {
          setPostSuccessBanner(msg);
          fetchOpportunities();
        }}
        onOptionsChanged={fetchFilterOptions}
      />
    </div>
  );
}
