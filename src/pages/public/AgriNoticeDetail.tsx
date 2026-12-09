import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Clock,
  Share2,
  Link as LinkIcon,
  Check,
  MessageCircle,
  ChevronRight,
  Calendar,
  Megaphone,
  Landmark,
  Building2,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  Shield,
  FileText,
  Download,
  ExternalLink,
  ZoomIn,
} from 'lucide-react';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import GoogleAd from '../../components/common/GoogleAd';
import ImageLightbox from '../../components/common/ImageLightbox';
import PageHero from '../../components/public/PageHero';
import { getShareUrl } from '../../utils/shareUrl';
import { sanitizeHtml } from '../../utils/sanitize';
import { useLocalizedPath } from '../../utils/language';
import type { AgriNoticeItem } from '../../admin/components/agriNotice/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const stripHtml = (html?: string | null): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
};

export default function AgriNoticeDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const { l } = useLocalizedPath();
  const isSinhala = i18n.language === 'si';

  const [notice, setNotice] = useState<AgriNoticeItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (shareMenuRef.current && !shareMenuRef.current.contains(event.target as Node)) {
        setShowShareMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    setError(false);

    const token = localStorage.getItem('token') || localStorage.getItem('admin_token');
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    fetch(`${API_BASE_URL}/agri-notices/slug/${encodeURIComponent(slug)}`, { headers })
      .then(async (res) => {
        if (res.ok) return res.json();
        const fallback = await fetch(`${API_BASE_URL}/agri-notices/${encodeURIComponent(slug)}`, {
          headers,
        });
        if (fallback.ok) return fallback.json();
        throw new Error('Not found');
      })
      .then((json) => {
        const data = json.data || json;
        if (!data || !data.id) throw new Error('Not found');
        setNotice(data);
      })
      .catch((err) => {
        console.error('Error fetching agri notice detail:', err);
        setError(true);
      })
      .finally(() => setIsLoading(false));
  }, [slug]);

  const pick = (en?: string | null, si?: string | null, base?: string | null): string =>
    isSinhala ? si || en || base || '' : en || base || si || '';

  const title = useMemo(() => {
    if (!notice) return isSinhala ? 'කෘෂි දැන්වීම් විස්තරය' : 'Agri Notice Detail';
    return (
      pick(notice.titleEn, notice.titleSi, notice.title) ||
      (isSinhala ? 'කෘෂි දැන්වීම' : 'Agri Notice')
    );
  }, [notice, isSinhala]);

  const categoryLabel = useMemo(() => {
    if (!notice?.category) return '';
    return pick(notice.category.nameEn, notice.category.nameSi, notice.category.name);
  }, [notice, isSinhala]);

  const ministry = useMemo(() => {
    if (!notice) return '';
    return (
      (notice.department
        ? pick(notice.department.nameEn, notice.department.nameSi, notice.department.name)
        : '') || pick(notice.ministryEn, notice.ministrySi, notice.ministry)
    );
  }, [notice, isSinhala]);

  const institution = useMemo(() => {
    if (!notice) return '';
    return (
      (notice.institution
        ? pick(notice.institution.nameEn, notice.institution.nameSi, notice.institution.name)
        : '') || pick(notice.issuingInstitutionEn, notice.issuingInstitutionSi, notice.issuingInstitution)
    );
  }, [notice, isSinhala]);

  const region = useMemo(
    () =>
      notice
        ? pick(notice.regionOrDistrictEn, notice.regionOrDistrictSi, notice.regionOrDistrict)
        : '',
    [notice, isSinhala]
  );

  const docFee = useMemo(
    () =>
      notice
        ? pick(
            notice.nonRefundableDocFeeEn,
            notice.nonRefundableDocFeeSi,
            notice.nonRefundableDocFee
          )
        : '',
    [notice, isSinhala]
  );

  const bidBond = useMemo(
    () =>
      notice
        ? pick(notice.bidSecurityOrBondEn, notice.bidSecurityOrBondSi, notice.bidSecurityOrBond)
        : '',
    [notice, isSinhala]
  );

  const detailsHtml = useMemo(() => {
    if (!notice) return '';
    const enHas = Boolean(stripHtml(notice.fullNoticeDetailsEn));
    const siHas = Boolean(stripHtml(notice.fullNoticeDetailsSi));
    if (isSinhala) {
      return (siHas ? notice.fullNoticeDetailsSi : notice.fullNoticeDetailsEn || notice.fullNoticeDetails) || '';
    }
    return (enHas ? notice.fullNoticeDetailsEn : notice.fullNoticeDetails || notice.fullNoticeDetailsSi) || '';
  }, [notice, isSinhala]);

  const instructionsHtml = useMemo(() => {
    if (!notice) return '';
    const enHas = Boolean(stripHtml(notice.submissionInstructionsEn));
    const siHas = Boolean(stripHtml(notice.submissionInstructionsSi));
    if (isSinhala) {
      return (
        (siHas
          ? notice.submissionInstructionsSi
          : notice.submissionInstructionsEn || notice.submissionInstructions) || ''
      );
    }
    return (
      (enHas
        ? notice.submissionInstructionsEn
        : notice.submissionInstructions || notice.submissionInstructionsSi) || ''
    );
  }, [notice, isSinhala]);

  const cleanDescription = useMemo(() => {
    return stripHtml(detailsHtml).slice(0, 160) || `${title} - Aswanna Agricultural Notices`;
  }, [detailsHtml, title]);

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

  const isExpired = useMemo(() => {
    if (!notice?.autoRemoveDate) return false;
    return new Date(notice.autoRemoveDate) < new Date();
  }, [notice?.autoRemoveDate]);

  const handleShare = (type: 'copy' | 'whatsapp' | 'facebook') => {
    if (!notice) return;
    const directUrl = window.location.href;
    const shareUrl = getShareUrl('agri-notices', notice.slug || notice.id);
    const targetUrl = shareUrl || directUrl;

    if (type === 'copy') {
      navigator.clipboard.writeText(directUrl);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setShowShareMenu(false);
      }, 2000);
    } else if (type === 'whatsapp') {
      window.open(
        `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} - ${targetUrl}`)}`,
        '_blank'
      );
      setShowShareMenu(false);
    } else if (type === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(targetUrl)}`,
        '_blank'
      );
      setShowShareMenu(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-white pb-20">
      <SEO
        title={`${title} | ${isSinhala ? 'අස්වැන්න කෘෂි දැන්වීම්' : 'Aswanna Agri Notices'}`}
        description={cleanDescription}
        image={notice?.noticeImageUrl || undefined}
        canonical={`/agri-notices/${notice?.slug || slug}`}
        type="article"
        breadcrumbs={[
          { name: isSinhala ? 'මුල් පිටුව' : 'Home', url: '/' },
          { name: isSinhala ? 'කෘෂි දැන්වීම් හා ටෙන්ඩර්' : 'Agri Notices', url: '/agri-notices' },
          { name: title, url: `/agri-notices/${notice?.slug || slug}` },
        ]}
      />

      {/* Page Hero Banner (Exact same style as NewsDetail.tsx) */}
      <PageHero
        title={notice ? title : isSinhala ? 'කෘෂි දැන්වීම් විස්තරය' : 'Agri Notice Detail'}
        titleClassName="text-white text-xs sm:text-sm md:text-lg lg:text-xl font-bold normal-case leading-snug drop-shadow-md max-w-4xl"
        image={notice?.noticeImageUrl || '/images/features/agri_notices.jpg'}
        gradientColor="#064e3b"
        icon={Megaphone}
        badgeBg="bg-emerald-700"
        waveColor="text-white"
      />

      <div className="container mx-auto px-4 lg:px-12 pt-6 sm:pt-8">
        {/* Breadcrumbs Bar */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6 flex-wrap">
          <Link to={l('/')} className="hover:text-emerald-700 transition-colors font-medium">
            {isSinhala ? 'මුල් පිටුව' : 'Home'}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <Link
            to={l('/agri-notices')}
            className="hover:text-emerald-700 transition-colors font-medium"
          >
            {isSinhala ? 'කෘෂි දැන්වීම්' : 'Agri Notices'}
          </Link>
          {categoryLabel && notice?.category && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <Link
                to={l(`/agri-notices?category=${encodeURIComponent(notice.category.slug)}`)}
                className="hover:text-emerald-700 transition-colors font-medium text-emerald-800"
              >
                {categoryLabel}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-gray-700 font-semibold truncate max-w-xs sm:max-w-md">
            {title}
          </span>
        </nav>

        {/* Top Back Navigation & Share Button Bar */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
          <button
            type="button"
            onClick={() => {
              if (window.history.state && window.history.state.idx > 0) {
                navigate(-1);
              } else {
                navigate(l('/agri-notices'));
              }
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full transition-all cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isSinhala ? 'සියලු දැන්වීම් වෙත ආපසු' : 'Back to All Notices'}</span>
          </button>

          {/* Share Dropdown */}
          <div className="relative" ref={shareMenuRef}>
            <button
              type="button"
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 bg-[#14532d] hover:bg-[#0e432a] text-white rounded-full text-xs sm:text-sm font-bold transition-colors shadow-2xs cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{isSinhala ? 'බෙදාගන්න' : 'Share'}</span>
            </button>

            {showShareMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20">
                <button
                  type="button"
                  onClick={() => handleShare('copy')}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-gray-50 text-xs font-medium text-gray-700 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <LinkIcon className="w-4 h-4 text-gray-500" />
                  )}
                  {copied
                    ? isSinhala
                      ? 'කොපි විය!'
                      : 'Copied!'
                    : isSinhala
                    ? 'ලින්ක් එක කොපි කරන්න'
                    : 'Copy Link'}
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('whatsapp')}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-gray-50 text-xs font-medium text-gray-700 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('facebook')}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-gray-50 text-xs font-medium text-gray-700 transition-colors cursor-pointer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-[#1877F2]"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                  <span>Facebook</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <AgroLoader
              message={
                isSinhala
                  ? 'කෘෂි දැන්වීම් තොරතුරු පූරණය වෙමින් පවතී...'
                  : 'Loading notice details...'
              }
            />
          </div>
        ) : error || !notice ? (
          <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
            <AgroLoader message="" className="scale-90 sm:scale-100" />
            <div className="space-y-1.5 pt-1">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                {isSinhala ? 'දැන්වීම සොයාගත නොහැකි විය' : 'Notice Not Found'}
              </h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
                {isSinhala
                  ? 'මෙම කෘෂි දැන්වීම ඉවත් කර හෝ කල් ඉකුත් වී තිබිය හැක.'
                  : 'The requested agricultural notice could not be found or may have been removed.'}
              </p>
            </div>
            <div className="pt-2">
              <Link
                to={l('/agri-notices')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532d] text-white font-bold text-xs sm:text-sm rounded-full hover:bg-[#0f3f22] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isSinhala ? 'සියලු දැන්වීම් වෙත' : 'Return to Agri Notices'}</span>
              </Link>
            </div>
          </div>
        ) : (
          <article className="w-full space-y-6">
            {/* Metadata Bar (Ref No, Published Date, Closing Date/Time, Region) */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-4 border-b border-gray-100 text-xs text-gray-600 font-medium">
              {notice.refNo && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[11px]">
                  {isSinhala ? 'යොමු අංකය:' : 'Ref:'} {notice.refNo}
                </span>
              )}
              {categoryLabel && (
                <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 font-bold text-[11px]">
                  {categoryLabel}
                </span>
              )}
              {(notice.publishedDate || notice.createdAt) && (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>
                    {isSinhala ? 'ප්‍රකාශිත:' : 'Published:'}{' '}
                    {formatDate(notice.publishedDate || notice.createdAt)}
                  </span>
                </span>
              )}
              {notice.autoRemoveDate && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[11px] whitespace-nowrap ${
                    isExpired
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isSinhala ? 'අවසන් දිනය:' : 'Closing:'} {formatDate(notice.autoRemoveDate)}
                    {notice.closingTime ? ` • ${notice.closingTime}` : ''}
                    {isExpired ? (isSinhala ? ' (කල් ඉකුත්)' : ' (Closed)') : ''}
                  </span>
                </span>
              )}
            </div>

            {/* Key Official Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ministry && (
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    <Landmark className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{isSinhala ? 'දෙපාර්තමේන්තුව / අමාත්‍යාංශය' : 'Department / Ministry'}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">{ministry}</p>
                </div>
              )}

              {institution && (
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{isSinhala ? 'නිකුත් කරන ආයතනය' : 'Issuing Institution'}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">{institution}</p>
                </div>
              )}

              {region && (
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{isSinhala ? 'ප්‍රදේශය / දිස්ත්‍රික්කය' : 'Region / District'}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">{region}</p>
                </div>
              )}

              {(notice.contactPhone || notice.officialEmail) && (
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{isSinhala ? 'විමසීම්' : 'Official Contact'}</span>
                  </div>
                  {notice.contactPhone && (
                    <a
                      href={`tel:${notice.contactPhone.replace(/[^0-9+]/g, '')}`}
                      className="text-xs sm:text-sm font-bold text-emerald-800 hover:underline block"
                    >
                      {notice.contactPhone}
                    </a>
                  )}
                  {notice.officialEmail && (
                    <a
                      href={`mailto:${notice.officialEmail}`}
                      className="inline-flex items-center gap-1 text-[11px] text-gray-600 hover:text-emerald-700 mt-0.5 truncate max-w-full"
                    >
                      <Mail className="w-3 h-3 shrink-0" />
                      <span className="truncate">{notice.officialEmail}</span>
                    </a>
                  )}
                </div>
              )}

              {docFee && (
                <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/70">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>{isSinhala ? 'ආපසු නොගෙවන ලේඛන ගාස්තුව' : 'Non-Refundable Doc Fee'}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">{docFee}</p>
                </div>
              )}

              {bidBond && (
                <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/70">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{isSinhala ? 'ලංසු ඇපකරය / බැඳුම්කරය' : 'Bid Security / Bond'}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">{bidBond}</p>
                </div>
              )}
            </div>

            {/* Article Content Container with Floated Zoomable Notice Image (NewsDetail layout) */}
            <div className="w-full clearfix pt-1">
              {notice.noticeImageUrl && (
                <div className="float-none md:float-left w-full md:w-[46%] lg:w-[44%] md:mr-8 lg:mr-10 mb-6">
                  <div
                    onClick={() => setLightboxOpen(true)}
                    className="w-full rounded-2xl overflow-hidden shadow-sm border border-gray-200 relative bg-gray-900/95 group cursor-zoom-in"
                  >
                    <div className="relative h-64 sm:h-80 md:h-[380px] w-full overflow-hidden">
                      <img
                        src={notice.noticeImageUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none"
                      />
                      <img
                        src={notice.noticeImageUrl}
                        alt={title}
                        className="relative z-[1] w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxOpen(true);
                        }}
                        className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-white text-xs font-semibold backdrop-blur-xs shadow transition cursor-pointer"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>{isSinhala ? 'විශාල කර බලන්න' : 'View Full Notice Image'}</span>
                      </button>
                    </div>
                    <div className="h-1 bg-[#15803d] w-full" />
                  </div>
                </div>
              )}

              {/* Full Notice Details Rich Content */}
              {detailsHtml && (
                <div
                  className="rich-content prose prose-emerald prose-base sm:prose-lg text-gray-800 leading-relaxed font-sans text-justify font-normal [&_p]:!w-auto [&_p]:!max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(detailsHtml.replace(/&nbsp;|\u00a0/g, ' ')),
                  }}
                />
              )}
            </div>

            {/* Submission Instructions Box */}
            {instructionsHtml && (
              <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2.5 clear-both">
                <h2 className="text-sm sm:text-base font-bold text-emerald-950 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>
                    {isSinhala ? 'අයදුම් / ලංසු ඉදිරිපත් කිරීමේ උපදෙස්' : 'Submission Instructions'}
                  </span>
                </h2>
                <div
                  className="rich-content prose prose-emerald prose-sm sm:prose-base max-w-none text-emerald-950/90 leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(instructionsHtml.replace(/&nbsp;|\u00a0/g, ' ')),
                  }}
                />
              </div>
            )}

            {/* Official Downloadable Documents Section */}
            {notice.documents && notice.documents.length > 0 && (
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-4 clear-both">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-gray-900 flex items-center gap-2">
                      <Download className="w-4 h-4 text-emerald-700" />
                      <span>
                        {isSinhala
                          ? 'බාගත කළ හැකි නිල ලියකියවිලි'
                          : 'Downloadable Official Documents'}
                      </span>
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {isSinhala
                        ? 'මෙම දැන්වීමට අදාළ ටෙන්ඩර් ලේඛන, අයදුම්පත් හෝ ගැසට් පත්‍ර පහතින් බාගත කරගන්න.'
                        : 'Download or open official bidding documents, forms, and specifications attached to this notice.'}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                    {notice.documents.length} {isSinhala ? 'ලේඛන' : 'Files'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {notice.documents.map((doc, idx) => {
                    const docTitle =
                      pick(doc.titleEn, doc.titleSi, doc.title) ||
                      (isSinhala ? `ලේඛනය ${idx + 1}` : `Document ${idx + 1}`);
                    const docTypeLabel = doc.documentType
                      ? pick(doc.documentType.nameEn, doc.documentType.nameSi, doc.documentType.name)
                      : '';

                    return (
                      <div
                        key={doc.id || idx}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-gray-50/80 hover:bg-emerald-50/50 border border-gray-200/80 hover:border-emerald-300 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                              {docTitle}
                            </p>
                            {docTypeLabel && (
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[10px] font-semibold text-gray-600">
                                {docTypeLabel}
                              </span>
                            )}
                          </div>
                        </div>

                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532d] hover:bg-[#0e432a] text-white text-xs font-bold shadow-2xs transition shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isSinhala ? 'බාගත කරන්න' : 'Download'}</span>
                          <ExternalLink className="w-3 h-3 opacity-80" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* In-Article Google AdSense Unit */}
            <GoogleAd
              slot="6362168210"
              format="auto"
              showLabel={true}
              className="my-8 max-w-3xl mx-auto"
            />

            {/* Bottom Social Share Bar */}
            <div className="mt-10 pt-6 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-gray-600">
                {isSinhala ? 'මෙම දැන්වීම බෙදාගන්න:' : 'Share this notice:'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleShare('whatsapp')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('facebook')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1877F2] hover:bg-[#166fe5] text-white rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                  <span>Facebook</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('copy')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <LinkIcon className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copied
                      ? isSinhala
                        ? 'කොපි විය!'
                        : 'Copied!'
                      : isSinhala
                      ? 'ලින්ක් එක'
                      : 'Copy Link'}
                  </span>
                </button>
              </div>
            </div>
          </article>
        )}
      </div>

      {/* Full-Screen Zoomable Notice Image Lightbox */}
      {notice?.noticeImageUrl && (
        <ImageLightbox
          images={[{ url: notice.noticeImageUrl, caption: title }]}
          initialIndex={0}
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={title}
        />
      )}
    </div>
  );
}
