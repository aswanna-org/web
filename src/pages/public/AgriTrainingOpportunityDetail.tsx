import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  GraduationCap,
  MapPin,
  Clock,
  Layers,
  Sprout,
  Home,
  Users,
  Coins,
  Calendar,
  ShieldCheck,
  Award,
  BookOpen,
  FileText,
  ExternalLink,
  Phone,
  Mail,
  MessageCircle,
  Share2,
  Check,
  Building2,
  UserCheck,
  Send,
  Lock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import PageHero from '../../components/public/PageHero';
import SEO from '../../components/common/SEO';
import AgroLoader from '../../components/common/AgroLoader';
import AgriTrainingApplyModal from '../../components/public/AgriTrainingApplyModal';
import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import { sanitizeHtml } from '../../utils/sanitize';
import { useLocalizedPath } from '../../utils/language';
import { getShareUrl } from '../../utils/shareUrl';
import type {
  AgriOpportunityItem,
  AgriOpportunityApplicationStatus,
} from '../../admin/components/agriTrainingOpportunity/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1600&q=80';

const formatWhatsAppHref = (rawPhone: string, text: string) => {
  const digits = rawPhone.replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
};

export default function AgriTrainingOpportunityDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const { l } = useLocalizedPath();
  const { isAuthenticated, token } = useAuth();
  const { openLoginModal, openRegisterModal } = useAuthModal();
  const isSinhala = i18n.language.startsWith('si');

  const [item, setItem] = useState<AgriOpportunityItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [pendingApplyAfterAuth, setPendingApplyAfterAuth] = useState(false);
  const [checkingApplied, setCheckingApplied] = useState(false);
  const [myApplication, setMyApplication] = useState<{
    id: string;
    status: AgriOpportunityApplicationStatus;
    adminNote?: string | null;
    createdAt?: string;
  } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(false);

    fetch(`${API_BASE_URL}/agri-training-opportunities/slug/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((json) => {
        setItem(json.data || json);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!isAuthenticated || !token || !item?.id) {
      setMyApplication(null);
      return;
    }

    let cancelled = false;
    setCheckingApplied(true);
    fetch(`${API_BASE_URL}/agri-training-opportunity-applications/check/${encodeURIComponent(item.id)}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled) return;
        if (json?.applied && json?.data) {
          setMyApplication(json.data);
          setPendingApplyAfterAuth(false);
        } else {
          setMyApplication(null);
          if (pendingApplyAfterAuth) {
            setIsApplyModalOpen(true);
            setPendingApplyAfterAuth(false);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setMyApplication(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingApplied(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token, item?.id, pendingApplyAfterAuth]);

  const title = useMemo(() => {
    if (!item) return isSinhala ? 'පුහුණු අවස්ථා විස්තරය' : 'Training Opportunity';
    return isSinhala
      ? item.positionTitleSi || item.positionTitleEn
      : item.positionTitleEn || item.positionTitleSi;
  }, [item, isSinhala]);

  const instituteName = useMemo(() => {
    if (!item) return '';
    return isSinhala
      ? item.instituteNameSi || item.instituteNameEn
      : item.instituteNameEn || item.instituteNameSi;
  }, [item, isSinhala]);

  const address = useMemo(() => {
    if (!item) return '';
    return isSinhala ? item.addressSi || item.addressEn : item.addressEn || item.addressSi;
  }, [item, isSinhala]);

  const supervisor = useMemo(() => {
    if (!item) return '';
    return isSinhala
      ? item.supervisorTitleSi || item.supervisorTitleEn || ''
      : item.supervisorTitleEn || item.supervisorTitleSi || '';
  }, [item, isSinhala]);

  const descriptionHtml = useMemo(() => {
    if (!item) return '';
    return isSinhala
      ? item.descriptionSi || item.descriptionEn || ''
      : item.descriptionEn || item.descriptionSi || '';
  }, [item, isSinhala]);

  const cleanDesc = useMemo(
    () =>
      descriptionHtml
        .replace(/<[^>]*>?/gm, '')
        .replace(/&nbsp;|\u00a0/g, ' ')
        .trim()
        .slice(0, 160),
    [descriptionHtml]
  );

  const handleCopyLink = async () => {
    const shareUrl = item?.slug
      ? getShareUrl('agri-training-opportunities', item.slug, isSinhala ? 'si' : 'en')
      : window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center py-28">
        <AgroLoader
          message={
            isSinhala
              ? 'පුහුණු අවස්ථා විස්තර පූරණය වෙමින් පවතී...'
              : 'Loading training opportunity details...'
          }
        />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="w-full min-h-screen bg-gray-50 pt-32 pb-20 px-4">
        <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
          <AgroLoader message="" className="scale-90 sm:scale-100" />
          <div className="space-y-1.5 pt-1">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              {isSinhala ? 'පුහුණු අවස්ථාව හමු නොවීය' : 'Training Opportunity Not Found'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-md mx-auto">
              {isSinhala
                ? 'මෙම පුහුණු අවස්ථාව ඉවත් කර හෝ වලංගු කාලය අවසන් වී ඇත.'
                : 'The requested training opportunity does not exist or is no longer available.'}
            </p>
          </div>
          <div className="pt-2">
            <Link
              to={l('/agri-training-opportunities')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#006837] hover:bg-[#00532c] text-white font-bold text-xs sm:text-sm transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isSinhala ? 'සියලු පුහුණු අවස්ථා වෙත' : 'Back to Opportunities'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const districtLabel = isSinhala ? item.districtSi || item.districtEn : item.districtEn || item.districtSi;
  const sectorLabel = isSinhala ? item.sector?.nameSi || item.sector?.nameEn : item.sector?.nameEn || item.sector?.nameSi;
  const fieldLabel = isSinhala ? item.field?.nameSi || item.field?.nameEn : item.field?.nameEn || item.field?.nameSi;
  const durationLabel = isSinhala ? item.duration?.nameSi || item.duration?.nameEn : item.duration?.nameEn || item.duration?.nameSi;
  const accommodationLabel = isSinhala
    ? item.accommodation?.nameSi || item.accommodation?.nameEn
    : item.accommodation?.nameEn || item.accommodation?.nameSi;

  const deadlineDate = item.applicationDeadline ? new Date(item.applicationDeadline) : null;
  const isExpired = deadlineDate ? deadlineDate < new Date() : false;
  const deadlineFormatted = deadlineDate
    ? deadlineDate.toLocaleDateString(isSinhala ? 'si-LK' : 'en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
    : 'N/A';

  return (
    <div className="w-full min-h-screen bg-gray-50 pb-24 font-sans">
      <SEO
        title={`${title} - ${instituteName} | Aswanna`}
        description={cleanDesc || `${title} at ${instituteName}, ${districtLabel}`}
        image={item.coverPhotoUrl || item.logoUrl || undefined}
        canonical={`/agri-training-opportunities/${item.slug}`}
      />

      <PageHero
        title={title}
        subtitle={instituteName}
        image={item.coverPhotoUrl || DEFAULT_COVER}
        gradientColor="#006837"
        icon={item.logoUrl ? undefined : GraduationCap}
        iconUrl={item.logoUrl || undefined}
        badgeBg="bg-[#006837]"
        waveColor="text-gray-50"
      />

      <div className="container mx-auto px-4 lg:px-12 mt-6 sm:mt-8">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={() => {
              if (window.history.state && window.history.state.idx > 0) {
                navigate(-1);
              } else {
                navigate(l('/agri-training-opportunities'));
              }
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-4 py-2 rounded-full transition cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isSinhala ? 'සියලු පුහුණු අවස්ථා වෙත' : 'Back to All Opportunities'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-100 border border-gray-200 px-3.5 py-2 rounded-full transition cursor-pointer shadow-2xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? (isSinhala ? 'පිටපත් විය!' : 'Copied!') : isSinhala ? 'බෙදාගන්න' : 'Share'}</span>
          </button>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Main Content (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Highlight Stats Bar */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {item.isNaitaApproved && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    {isSinhala ? 'NAITA අනුමත පුහුණු වැඩසටහනකි' : 'NAITA Approved Program'}
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${item.openSlots > 0 && !isExpired
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  {item.openSlots} / {item.totalSlots}{' '}
                  {isSinhala ? 'පුරප්පාඩු විවෘතයි' : 'Open Slots'}
                </span>
                {item.stipend && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                    <Coins className="w-3.5 h-3.5" />
                    Rs. {Number(item.stipend).toLocaleString()} {isSinhala ? '(මාසික දීමනාව)' : '/ month stipend'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-emerald-700" />
                    {isSinhala ? 'අංශය (Sector)' : 'Sector'}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-1">{sectorLabel || '—'}</p>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                    <Sprout className="w-3.5 h-3.5 text-emerald-700" />
                    {isSinhala ? 'ක්ෂේත්‍රය (Field)' : 'Field'}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-1">{fieldLabel || '—'}</p>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    {isSinhala ? 'කාලසීමාව' : 'Duration'}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-1">{durationLabel || '—'}</p>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    {isSinhala ? 'දිස්ත්‍රික්කය' : 'District'}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-1">{districtLabel}</p>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                    <Home className="w-3.5 h-3.5 text-emerald-700" />
                    {isSinhala ? 'නවාතැන් පහසුකම්' : 'Accommodation'}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-1">
                    {accommodationLabel || (isSinhala ? 'සඳහන් කර නැත' : 'Not Specified')}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    {isSinhala ? 'අයදුම් අවසන් දිනය' : 'Deadline'}
                  </span>
                  <p className={`text-xs sm:text-sm font-bold mt-1 ${isExpired ? 'text-red-600' : 'text-gray-900'}`}>
                    {deadlineFormatted}
                  </p>
                </div>
              </div>
            </div>

            {/* Program Description */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs p-5 sm:p-7">
              <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 pb-2 border-b border-gray-100">
                {isSinhala ? 'පුහුණු වැඩසටහන පිළිබඳ විස්තරය' : 'About This Training Opportunity'}
              </h2>
              <div
                className="rich-content prose prose-emerald prose-sm sm:prose-base max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(descriptionHtml.replace(/&nbsp;|\u00a0/g, ' ')),
                }}
              />
            </div>

            {/* Required Qualifications */}
            {item.qualifications && item.qualifications.length > 0 && (
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs p-5 sm:p-7">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#006837]" />
                  <span>{isSinhala ? 'අවශ්‍ය සුදුසුකම්' : 'Required Qualifications'}</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {item.qualifications.map((q) => (
                    <span
                      key={q.id}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs sm:text-sm font-semibold"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      {isSinhala
                        ? q.qualification?.nameSi || q.qualification?.nameEn
                        : q.qualification?.nameEn || q.qualification?.nameSi}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Curriculum Modules */}
            {item.curriculumModules && item.curriculumModules.length > 0 && (
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs p-5 sm:p-7">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#006837]" />
                  <span>{isSinhala ? 'පුහුණු විෂය නිර්දේශය' : 'Training Curriculum Modules'}</span>
                </h2>
                <div className="space-y-2.5">
                  {item.curriculumModules.map((mod, idx) => (
                    <div
                      key={mod.id || idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-gray-50/90 border border-gray-100"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#006837] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-gray-800 leading-snug">
                        {isSinhala ? mod.titleSi || mod.titleEn : mod.titleEn || mod.titleSi}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Attached PDF Documents */}
            {item.documents && item.documents.length > 0 && (
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs p-5 sm:p-7">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#006837]" />
                  <span>{isSinhala ? 'ලේඛන සහ අත්පත්‍රිකා (PDF)' : 'Documents & Brochures'}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {item.documents.map((doc, idx) => (
                    <a
                      key={doc.id || idx}
                      href={doc.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-200/80 hover:border-emerald-400 transition group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-[#006837] truncate">
                          {isSinhala ? doc.nameSi || doc.nameEn : doc.nameEn || doc.nameSi}
                        </span>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#006837] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Contact & Apply Sidebar (4 cols) */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                {item.logoUrl ? (
                  <img
                    src={item.logoUrl}
                    alt={instituteName}
                    className="w-12 h-12 rounded-xl object-contain border border-gray-200 p-1 bg-white shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#006837] flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    {isSinhala ? 'පුහුණු ආයතනය' : 'Training Institute'}
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-snug">
                    {instituteName}
                  </h3>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-gray-700">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#006837] shrink-0 mt-0.5" />
                  <span>{address}</span>
                </div>

                {supervisor && (
                  <div className="flex items-start gap-2.5">
                    <UserCheck className="w-4 h-4 text-[#006837] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isSinhala ? 'අධීක්ෂක:' : 'Supervisor:'}</strong> {supervisor}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-[#006837] shrink-0" />
                  <span>
                    <strong>{isSinhala ? 'අවසන් දිනය:' : 'Apply Before:'}</strong>{' '}
                    <span className={isExpired ? 'text-red-600 font-bold' : ''}>
                      {deadlineFormatted}
                    </span>
                  </span>
                </div>
              </div>

              {/* Online Application CTA (Requires Registered & Logged-in User) */}
              <div className="pt-3 border-t border-gray-100 space-y-2.5">
                {myApplication ? (
                  <div
                    className={`rounded-xl p-3.5 border space-y-2 ${myApplication.status === 'APPROVED'
                        ? 'bg-emerald-50 border-emerald-200'
                        : myApplication.status === 'REJECTED'
                          ? 'bg-rose-50 border-rose-200'
                          : 'bg-amber-50 border-amber-200'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-gray-900">
                        {myApplication.status === 'APPROVED' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        ) : myApplication.status === 'REJECTED' ? (
                          <XCircle className="w-4 h-4 text-rose-600" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-600" />
                        )}
                        <span>
                          {isSinhala ? 'ඔබ දැනටමත් අයදුම් කර ඇත' : 'Application Submitted'}
                        </span>
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${myApplication.status === 'APPROVED'
                            ? 'bg-emerald-600 text-white'
                            : myApplication.status === 'REJECTED'
                              ? 'bg-rose-600 text-white'
                              : 'bg-amber-500 text-white'
                          }`}
                      >
                        {myApplication.status}
                      </span>
                    </div>

                    {myApplication.adminNote && (
                      <p className="text-[11px] text-gray-700 bg-white/75 rounded-lg p-2 border border-gray-200/70">
                        <strong>{isSinhala ? 'පරිපාලක සටහන:' : 'Admin Note:'}</strong>{' '}
                        {myApplication.adminNote}
                      </p>
                    )}

                    <Link
                      to="/dashboard/training-applications"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 font-bold text-xs transition"
                    >
                      <span>{isSinhala ? 'මගේ Dashboard හි විස්තර බලන්න' : 'View in My Dashboard'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : isExpired || item.openSlots <= 0 ? (
                  <div className="w-full px-4 py-3 rounded-xl bg-gray-100 border border-gray-200 text-gray-500 text-center font-bold text-xs">
                    {isExpired
                      ? isSinhala
                        ? 'අයදුම්පත් භාරගැනීමේ අවසන් දිනය පසුවී ඇත'
                        : 'Application Deadline Has Passed'
                      : isSinhala
                        ? 'දැනට පුරප්පාඩු අවසන් වී ඇත'
                        : 'No Open Slots Currently Available'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={checkingApplied}
                      onClick={() => {
                        if (!isAuthenticated) {
                          setPendingApplyAfterAuth(true);
                          openLoginModal();
                        } else {
                          setIsApplyModalOpen(true);
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#008f5d] hover:bg-[#00734b] text-white font-extrabold text-xs sm:text-sm transition shadow-sm cursor-pointer disabled:opacity-60"
                    >
                      {isAuthenticated ? (
                        <Send className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      <span>
                        {isSinhala
                          ? 'ඔන්ලයින් අයදුම් කරන්න'
                          : 'Apply Online Now'}
                      </span>
                    </button>

                    {!isAuthenticated && (
                      <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 px-3 py-2 text-[11px] text-emerald-900 leading-relaxed text-center">
                        <span>
                          {isSinhala
                            ? 'අයදුම් කිරීමට ගිණුමට පිවිසෙන්න හෝ නව ගිණුමක් සාදන්න. '
                            : 'Sign in or create an account to apply. '}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingApplyAfterAuth(true);
                            openRegisterModal();
                          }}
                          className="font-extrabold underline text-[#006837] hover:text-emerald-950 cursor-pointer"
                        >
                          {isSinhala ? 'ලියාපදිංචි වන්න' : 'Register now'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Direct Contact Actions */}
              <div className="space-y-2.5 pt-3 border-t border-gray-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  {isSinhala ? 'සෘජු සම්බන්ධතා' : 'Direct Contact'}
                </p>
                {item.whatsappNumber && (
                  <a
                    href={formatWhatsAppHref(
                      item.whatsappNumber,
                      `Hello, I am interested in the "${item.positionTitleEn}" training opportunity listed on Aswanna.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white font-bold text-xs sm:text-sm transition shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isSinhala ? 'WhatsApp හරහා අමතන්න' : 'Inquire via WhatsApp'}</span>
                  </a>
                )}

                {item.phone && (
                  <a
                    href={`tel:${item.phone}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006837] hover:bg-[#00532c] text-white font-bold text-xs sm:text-sm transition shadow-xs"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{item.phone}</span>
                  </a>
                )}

                {item.email && (
                  <a
                    href={`mailto:${item.email}?subject=${encodeURIComponent(`Application: ${item.positionTitleEn}`)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs sm:text-sm transition"
                  >
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{item.email}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Online Training Application Popup Modal */}
      {item && (
        <AgriTrainingApplyModal
          isOpen={isApplyModalOpen}
          opportunity={item}
          onClose={() => setIsApplyModalOpen(false)}
          onSubmitted={(created) => {
            setMyApplication({
              id: created.id,
              status: created.status,
              adminNote: created.adminNote,
              createdAt: created.createdAt,
            });
          }}
        />
      )}
    </div>
  );
}
