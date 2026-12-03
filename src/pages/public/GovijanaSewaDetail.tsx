import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Building,
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  Copy,
  Check,
  Search,
  X,
  PhoneCall,
  ChevronRight,
  Home,
  ArrowLeft,
  Hash
} from 'lucide-react';
import ManIcon from '@mui/icons-material/Man';
import WomanIcon from '@mui/icons-material/Woman';
import PageHero from '../../components/public/PageHero';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import { sanitizeHtml } from '../../utils/sanitize';
import { getShareUrl } from '../../utils/shareUrl';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface AscOfficer {
  id?: string;
  name: string;
  nameSi?: string | null;
  position: string;
  positionSi?: string | null;
  departmentName?: string | null;
  departmentNameSi?: string | null;
  phone?: string | null;
  email?: string | null;
  avatar?: string | null;
  gender?: string | null;
  isPrimary?: boolean;
  order?: number;
}

interface GNDivision {
  id?: string;
  serialNo?: string | null;
  divisionCode?: string | null;
  divisionName: string;
  arpaOfficerName?: string | null;
  contactNumber?: string | null;
  order?: number;
}

interface CenterDetail {
  id: string;
  ascId: string;
  name: string;
  nameSi?: string | null;
  province: string;
  district: string;
  address?: string | null;
  addressSi?: string | null;
  officePhone?: string | null;
  mobilePhone?: string | null;
  email?: string | null;
  officerInCharge?: string | null;
  officerInChargeSi?: string | null;
  officerDesignation?: string | null;
  officerDesignationSi?: string | null;
  googleMapsUrl?: string | null;
  specialNote?: string | null;
  specialNoteSi?: string | null;
  officers?: AscOfficer[];
  gnDivisions?: GNDivision[];
}

export default function GovijanaSewaDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  const [center, setCenter] = useState<CenterDetail | null>(null);
  const [districtCenters, setDistrictCenters] = useState<CenterDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [officerSearch, setOfficerSearch] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!id) return;

    setIsLoading(true);
    fetch(`${API_BASE_URL}/asc/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch center');
        return res.json();
      })
      .then((data: CenterDetail) => {
        setCenter(data);
        // Fetch other centers in the same district for sidebar navigation
        if (data.district) {
          fetch(`${API_BASE_URL}/asc?district=${encodeURIComponent(data.district)}`)
            .then(r => r.ok ? r.json() : [])
            .then((list: CenterDetail[]) => {
              setDistrictCenters(list.filter(c => c.id !== data.id && c.ascId !== data.ascId).slice(0, 6));
            })
            .catch(() => {});
        }
      })
      .catch(err => {
        console.error('Error fetching ASC detail:', err);
        setCenter(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleShare = () => {
    const identifier = center?.ascId || center?.id || id;
    const shareUrl = identifier
      ? getShareUrl('govijana-sewa', identifier, isSinhala ? 'si' : 'en')
      : window.location.href;

    if (navigator.share) {
      navigator.share({
        title: center ? (isSinhala ? (center.nameSi || center.name) : center.name) : 'Govijana Sewa Center',
        url: shareUrl
      }).catch(() => {});
    } else {
      copyToClipboard(shareUrl, 'share');
    }
  };

  // Extract Officers list
  const extractAllOfficers = () => {
    if (!center) return { primary: null, allOfficers: [] };

    let list: AscOfficer[] = [];
    if (Array.isArray(center.officers) && center.officers.length > 0) {
      list = center.officers.map(o => {
        const isFemale = /මිය|මෙනවිය|Mrs\.?|Ms\.?|Miss/i.test(`${o.name || ''} ${o.nameSi || ''}`);
        return {
          ...o,
          gender: o.gender || (isFemale ? 'FEMALE' : 'MALE')
        };
      });
    } else if (center.officerInCharge) {
      const isFemale = /මිය|මෙනවිය|Mrs\.?|Ms\.?|Miss/i.test(`${center.officerInCharge || ''} ${center.officerInChargeSi || ''}`);
      list = [{
        name: center.officerInCharge,
        nameSi: center.officerInChargeSi || null,
        position: center.officerDesignation || 'Agrarian Development Officer (ADO)',
        positionSi: center.officerDesignationSi || 'ගොවිජන සංවර්ධන නිලධාරී',
        phone: center.mobilePhone || center.officePhone || null,
        email: center.email || null,
        gender: isFemale ? 'FEMALE' : 'MALE',
        isPrimary: true
      }];
    }

    const primary = list.find(o => o.isPrimary) || (list.length > 0 ? list[0] : null);
    return { primary, allOfficers: list };
  };

  const { primary, allOfficers } = extractAllOfficers();

  // Filter staff by officer search query
  const filteredStaff = allOfficers.filter(o => {
    if (!officerSearch.trim()) return true;
    const q = officerSearch.toLowerCase();
    return (
      (o.name && o.name.toLowerCase().includes(q)) ||
      (o.nameSi && o.nameSi.toLowerCase().includes(q)) ||
      (o.position && o.position.toLowerCase().includes(q)) ||
      (o.positionSi && o.positionSi.toLowerCase().includes(q)) ||
      (o.phone && o.phone.includes(q)) ||
      (o.email && o.email.toLowerCase().includes(q))
    );
  });

  const centerName = center
    ? (isSinhala ? (center.nameSi || center.name) : center.name)
    : '';
  const secondaryName = center
    ? (isSinhala ? center.name : (center.nameSi || ''))
    : '';

  const primaryPhone = primary?.phone || center?.mobilePhone || center?.officePhone;
  const primaryEmail = primary?.email || center?.email;

  const dynamicKeywords = useMemo(() => {
    if (!center) return '';
    const list: string[] = [
      center.name,
      center.nameSi || '',
      center.district,
      center.province,
      center.ascId,
      'Govijana Sewa',
      'Agrarian Services Center',
      'ගොවිජන සේවා මධ්‍යස්ථානය',
      'Aswanna'
    ];

    if (center.officerInCharge) list.push(center.officerInCharge);
    if (center.officerInChargeSi) list.push(center.officerInChargeSi);

    // Extract GN Divisions loaded from database
    if (center.gnDivisions && center.gnDivisions.length > 0) {
      center.gnDivisions.forEach(gn => {
        if (gn.divisionName) list.push(gn.divisionName);
        if (gn.arpaOfficerName) list.push(gn.arpaOfficerName);
      });
    }

    // Extract ASC Officers loaded from database
    if (center.officers && center.officers.length > 0) {
      center.officers.forEach(o => {
        if (o.name) list.push(o.name);
        if (o.nameSi) list.push(o.nameSi);
        if (o.position) list.push(o.position);
      });
    }

    return Array.from(new Set(list.filter(Boolean))).join(', ');
  }, [center]);

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-[#f8faf9] flex items-center justify-center py-32">
        <AgroLoader message={isSinhala ? 'මධ්‍යස්ථාන තොරතුරු පූරණය වෙමින් පවතී...' : 'Loading agrarian service center details...'} />
      </div>
    );
  }

  if (!center) {
    return (
      <div className="w-full min-h-screen bg-[#f8faf9] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-amber-50 text-amber-700 rounded-3xl flex items-center justify-center mb-4 border border-amber-200">
          <Building size={36} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {isSinhala ? 'මධ්‍යස්ථානය හමු නොවීය' : 'Agrarian Service Center Not Found'}
        </h2>
        <p className="text-gray-500 text-sm max-w-md mb-6">
          {isSinhala
            ? 'ඔබ සොයන ගොවිජන සේවා මධ්‍යස්ථාන තොරතුරු ලබාගත නොහැක හෝ ඉවත් කර ඇත.'
            : 'The agrarian service center details you requested are not available or may have been removed.'}
        </p>
        <button
          onClick={() => navigate('/govijana-sewa')}
          className="glass-btn-green px-6 py-3 text-sm font-bold cursor-pointer"
        >
          <span>{isSinhala ? 'ගොවිජන සේවා නාමාවලියට' : 'Back to ASC Directory'}</span>
        </button>
      </div>
    );
  }

  const pageTitle = isSinhala
    ? `${center.nameSi || center.name} ගොවිජන සේවා මධ්‍යස්ථානය (${center.district}) | Aswanna`
    : `${center.name} Agrarian Service Center (${center.district}) | Aswanna`;
  const pageDesc = isSinhala
    ? `${center.district} දිස්ත්‍රික්කයේ ${center.nameSi || center.name} ගොවිජන සේවා මධ්‍යස්ථානයේ නිල තොරතුරු, දුරකථන අංක, ලිපිනය සහ නිලධාරීන්ගේ විස්තර.`
    : `Official contact information, telephone, address, and officers list for ${center.name} Agrarian Service Center in ${center.district} district.`;

  return (
    <div className="w-full min-h-screen bg-[#f8faf9] pb-24 font-roboto">
      <SEO 
        title={pageTitle}
        description={pageDesc}
        keywords={dynamicKeywords}
        canonical={`/govijana-sewa/${center.id || center.ascId}`}
        breadcrumbs={[
          { name: isSinhala ? 'මුල් පිටුව' : 'Home', url: '/' },
          { name: isSinhala ? 'ගොවිජන සේවා මධ්‍යස්ථාන' : 'Govijana Sewa', url: '/govijana-sewa' },
          { name: isSinhala ? (center.nameSi || center.name) : center.name, url: `/govijana-sewa/${center.id || center.ascId}` }
        ]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "GovernmentOffice",
          "name": pageTitle,
          "description": pageDesc,
          "telephone": center.officePhone || center.mobilePhone || undefined,
          "address": {
            "@type": "PostalAddress",
            "streetAddress": center.address || undefined,
            "addressLocality": center.district,
            "addressCountry": "LK"
          }
        }}
      />
      {/* ── Page Hero ── */}
      <PageHero
        title={centerName}
        description={
          isSinhala
            ? `${center.district} දිස්ත්‍රික්කයේ ${center.name} ගොවිජන සේවා මධ්‍යස්ථානයේ නිල තොරතුරු සහ සම්බන්ධතා ජාලය`
            : `Official directory and contact information for ${center.name} Agrarian Service Center in ${center.district} district.`
        }
        image="https://images.unsplash.com/photo-1592982537447-6f232490287b?w=1600&q=80"
        gradientColor="#854d0e"
        icon={Building}
        badgeBg="bg-[#a16207]"
        waveColor="text-white"
      />

      {/* ── Breadcrumb & Quick Actions Bar ── */}
      <div className="bg-white border-b border-gray-200/80 sticky top-0 z-20 shadow-2xs">
        <div className="container mx-auto px-4 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-3">
          {/* Breadcrumb Links */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-500 font-medium overflow-x-auto hide-scrollbar whitespace-nowrap py-0.5 min-w-0">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-emerald-800 transition-colors shrink-0 group">
              <Home className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-800 transition-colors shrink-0" />
              <span>{isSinhala ? 'මුල් පිටුව' : 'Home'}</span>
            </Link>
            <ChevronRight className="w-3 h-3 text-gray-300 shrink-0" />
            <Link to="/govijana-sewa" className="hover:text-emerald-800 transition-colors shrink-0">
              {isSinhala ? 'ගොවිජන සේවා' : 'Agrarian Services'}
            </Link>
            <ChevronRight className="w-3 h-3 text-gray-300 shrink-0" />
            <span className="text-emerald-900 font-bold truncate max-w-[160px] sm:max-w-[280px] lg:max-w-none shrink-0">
              {centerName}
            </span>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="glass-btn-light px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
              title="Share Center Details"
            >
              {copiedField === 'share' ? (
                <span className="text-emerald-800 font-bold">{isSinhala ? 'පිටපත් විය' : 'Link Copied'}</span>
              ) : (
                <span>{isSinhala ? 'බෙදාගන්න' : 'Share'}</span>
              )}
            </button>

            <Link
              to="/govijana-sewa"
              className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1 rounded-full bg-white/70 hover:bg-white/95 backdrop-blur-xl border border-gray-200/80 hover:border-emerald-300 text-gray-800 font-bold text-xs shadow-2xs hover:shadow-xs transition-all duration-300 group"
            >
              <span>{isSinhala ? 'නැවත නාමාවලියට' : 'Back to Directory'}</span>
              <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center shadow-2xs shrink-0 group-hover:-translate-x-0.5 transition-transform">
                <ArrowLeft className="w-3 h-3 stroke-[2.5]" />
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main Content Container ── */}
      <div className="container mx-auto px-4 lg:px-8 mt-8">
        
        {/* ── Center Header Overview Card ── */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 relative overflow-hidden mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div>
              {/* Metadata Bar */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 font-medium mb-3">
                <span className="font-mono text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  {center.ascId}
                </span>
                <span>•</span>
                <span className="font-semibold text-gray-700">{center.district} District</span>
                <span>•</span>
                <span className="text-gray-500">{center.province} Province</span>
              </div>

              {/* Title & Secondary Title */}
              <h1 className="text-xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight leading-tight">
                {centerName}
              </h1>
              {secondaryName && secondaryName !== centerName && (
                <p className="text-sm sm:text-base font-normal text-gray-500 mt-1">
                  {secondaryName}
                </p>
              )}
            </div>

            {/* Quick Action Contact Hub */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {primaryPhone && (
                <a
                  href={`tel:${primaryPhone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-all shadow-sm hover:shadow-md cursor-pointer"
                >
                  <PhoneCall size={15} />
                  <span>{primaryPhone}</span>
                </a>
              )}

              {center.mobilePhone && (
                <a
                  href={`https://wa.me/94${center.mobilePhone.replace(/\D/g, '').replace(/^0/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs sm:text-sm transition-all shadow-sm hover:shadow-md cursor-pointer"
                >
                  <MessageSquare size={15} />
                  <span>WhatsApp</span>
                </a>
              )}

              {primaryEmail && (
                <a
                  href={`mailto:${primaryEmail}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-xs sm:text-sm transition-all cursor-pointer"
                >
                  <Mail size={15} />
                  <span>{isSinhala ? 'විද්‍යුත් තැපෑල' : 'Email Office'}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* ── Grid: Left Main Section (Officers & Info) + Right Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* ── Left 2-Column Content Area ── */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Special Notice Alert (If Available - Rich Content Supported) */}
            {(center.specialNote || center.specialNoteSi) && (
              <div className="p-5 sm:p-6 rounded-3xl bg-amber-50/90 border border-amber-200/90 shadow-2xs flex items-start gap-3.5">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-amber-950 text-sm sm:text-base mb-1.5 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
                    <span>{isSinhala ? 'විශේෂ නිවේදනය / දැනුම්දීම' : 'Official Special Notice'}</span>
                  </h3>
                  {(() => {
                    const noteContent = isSinhala
                      ? (center.specialNoteSi || center.specialNote)
                      : (center.specialNote || center.specialNoteSi);
                    if (!noteContent) return null;
                    const hasHtml = /<[a-z][\s\S]*>/i.test(noteContent);
                    if (hasHtml) {
                      return (
                        <div
                          className="text-amber-950 text-xs sm:text-sm leading-relaxed rich-content prose prose-sm max-w-none font-medium"
                          dangerouslySetInnerHTML={{ __html: sanitizeHtml(noteContent) }}
                        />
                      );
                    }
                    return (
                      <p className="text-amber-950/90 text-xs sm:text-sm leading-relaxed whitespace-pre-line font-medium">
                        {noteContent}
                      </p>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* In-Charge Head Officer Spotlight Card */}
            <div className="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-sm">
              <div className="text-emerald-800 font-bold text-xs uppercase tracking-wider mb-4 pb-3 border-b border-gray-100">
                <span>{isSinhala ? 'ප්‍රධාන භාරකාර නිලධාරී' : 'Officer In-Charge (Head of Center)'}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  {/* Officer Avatar / Badge */}
                  {primary?.avatar ? (
                    <img
                      src={primary.avatar}
                      alt={primary.name}
                      loading="eager"
                      decoding="async"
                      className="w-16 h-16 rounded-full object-cover shadow-sm border-2 border-emerald-500/30 shrink-0 bg-gray-100"
                    />
                  ) : (
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm border-2 border-white ring-2 ${
                      primary?.gender === 'FEMALE'
                        ? 'ring-pink-200 bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400'
                        : 'ring-emerald-200 bg-gradient-to-tr from-emerald-600 via-teal-600 to-sky-500'
                    }`}>
                      {primary?.gender === 'FEMALE' ? (
                        <WomanIcon style={{ fontSize: 38 }} />
                      ) : (
                        <ManIcon style={{ fontSize: 38 }} />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                      {isSinhala ? 'භාරකාර නිලධාරී' : 'Officer In-Charge'}
                    </span>
                    <h2 className="text-xl font-bold text-gray-900 truncate">
                      {primary
                        ? (isSinhala ? (primary.nameSi || primary.name) : primary.name)
                        : (center.officerInCharge || (isSinhala ? 'පත් කර නොමැත' : 'Not Assigned'))}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 font-normal">
                      {primary
                        ? (isSinhala ? (primary.positionSi || primary.position) : primary.position)
                        : (center.officerDesignation || 'Agrarian Development Officer (ADO)')}
                    </p>
                  </div>
                </div>

                {/* Direct Connect Quick Buttons */}
                <div className="flex flex-wrap sm:flex-col gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
                  {primaryPhone && (
                    <a
                      href={`tel:${primaryPhone.replace(/\D/g, '')}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-xl text-xs font-bold border border-emerald-200 transition-colors"
                    >
                      <Phone size={13} />
                      <span>{primaryPhone}</span>
                    </a>
                  )}

                  {primaryEmail && (
                    <a
                      href={`mailto:${primaryEmail}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold border border-gray-200 transition-colors"
                      title={primaryEmail}
                    >
                      <Mail size={13} />
                      <span>{isSinhala ? 'Email යවන්න' : 'Send Email'}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* ── Complete Appointed Officers & Staff Directory ── */}
            <div className="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    {isSinhala ? 'නිලධාරී හා කාර්ය මණ්ඩල ලැයිස්තුව' : 'Officers & Agricultural Staff'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {isSinhala ? 'මධ්‍යස්ථානයට අනුයුක්ත සියලුම නිලධාරීන්ගේ තොරතුරු' : 'All officers and staff attached to this Agrarian Center'}
                  </p>
                </div>

                {allOfficers.length > 3 && (
                  <div className="relative w-full sm:w-72 group">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-emerald-700">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder={isSinhala ? "නිලධාරී නම, තනතුර සොයන්න..." : "Search officer or position..."}
                      value={officerSearch}
                      onChange={e => setOfficerSearch(e.target.value)}
                      className="w-full pl-10 pr-10 py-2 sm:py-2.5 rounded-xl sm:rounded-full border border-gray-200/90 bg-gray-50/70 hover:bg-white focus:bg-white hover:border-emerald-500/60 focus:border-[#006837] focus:ring-3 focus:ring-[#006837]/15 outline-none transition-all duration-200 text-xs text-gray-800 shadow-xs"
                    />
                    {officerSearch && (
                      <button
                        type="button"
                        onClick={() => setOfficerSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-200/80 hover:bg-gray-300 text-gray-600 flex items-center justify-center transition-all cursor-pointer hover:scale-105"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {filteredStaff.length === 0 ? (
                <div className="py-12 text-center text-gray-400">
                  <p className="text-xs">
                    {officerSearch
                      ? (isSinhala ? 'සෙවුමට ගැලපෙන නිලධාරීන් හමු නොවීය.' : 'No officers found matching your search.')
                      : (isSinhala ? 'අමතර නිලධාරීන්ගේ තොරතුරු ඇතුළත් කර නොමැත.' : 'No additional staff listed for this center.')}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredStaff.map((officer, idx) => {
                    const offName = isSinhala ? (officer.nameSi || officer.name) : officer.name;
                    const offPosition = isSinhala ? (officer.positionSi || officer.position) : officer.position;

                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
                          officer.isPrimary
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-gray-50/70 hover:bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          {/* Officer Avatar / Gender Icon */}
                          {officer.avatar ? (
                            <img
                              src={officer.avatar}
                              alt={offName}
                              loading="lazy"
                              decoding="async"
                              className="w-11 h-11 rounded-full object-cover shadow-2xs border border-gray-200 shrink-0 bg-gray-100"
                            />
                          ) : (
                            <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0 shadow-2xs border border-white ring-1 ${
                              officer.gender === 'FEMALE'
                                ? 'ring-pink-200 bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400'
                                : 'ring-emerald-200 bg-gradient-to-tr from-emerald-600 via-teal-600 to-sky-500'
                            }`}>
                              {officer.gender === 'FEMALE' ? (
                                <WomanIcon style={{ fontSize: 28 }} />
                              ) : (
                                <ManIcon style={{ fontSize: 28 }} />
                              )}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-gray-900 text-sm truncate">
                                {offName}
                              </h4>
                              {officer.isPrimary && (
                                <span className="text-[10px] font-bold text-emerald-800">
                                  ({isSinhala ? 'ප්‍රධාන නිලධාරී' : 'Primary'})
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                              <p className="text-xs text-gray-600 font-normal truncate">
                                {offPosition}
                              </p>
                              {(officer.departmentNameSi || officer.departmentName) && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 bg-emerald-50 text-emerald-800 rounded border border-emerald-200">
                                  {isSinhala ? (officer.departmentNameSi || officer.departmentName) : (officer.departmentName || officer.departmentNameSi)}
                                </span>
                              )}
                            </div>
                            {officer.email && (
                              <a
                                href={`mailto:${officer.email}`}
                                className="text-xs text-emerald-800 hover:underline break-all block mt-0.5 font-medium"
                              >
                                {officer.email}
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Officer Contact Buttons */}
                        {officer.phone && (
                          <div className="shrink-0 pt-1 sm:pt-0">
                            <a
                              href={`tel:${officer.phone.replace(/\D/g, '')}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-gray-200 hover:border-emerald-300 rounded-xl text-xs font-semibold transition-colors"
                              title={`Call ${officer.phone}`}
                            >
                              <Phone size={12} />
                              <span>{officer.phone}</span>
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── GN Divisions Table ── */}
            {center.gnDivisions && center.gnDivisions.length > 0 && (
              <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm overflow-hidden">
                {/* Header — matches the officers card style */}
                <div className="flex items-center gap-3 px-6 sm:px-7 py-4 border-b border-gray-100">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                    <Hash size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                      {isSinhala ? 'ග්‍රාම නිලධාරී වසම්' : 'Gramaniladari (GN) Divisions'}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {isSinhala
                        ? `මෙම මධ්‍යස්ථානය යටතේ ග්‍රාම නිලධාරී වසම් ${center.gnDivisions.length}ක් ඇත`
                        : `${center.gnDivisions.length} GN Division${center.gnDivisions.length !== 1 ? 's' : ''} under this Agrarian Service Center`}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                    {center.gnDivisions.length}
                  </span>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gray-50/80 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                        <th className="px-5 py-3 text-center w-12">
                          {isSinhala ? 'අනු' : 'No.'}
                        </th>
                        <th className="px-5 py-3 text-left">
                          {isSinhala ? 'වසම් අංකය' : 'Division Code'}
                        </th>
                        <th className="px-5 py-3 text-left">
                          {isSinhala ? 'ග්‍රාම නිලධාරී වසම' : 'GN Division Name'}
                        </th>
                        <th className="px-5 py-3 text-left">
                          {isSinhala ? 'ARPA නිලධාරි නම' : 'ARPA Officer Name'}
                        </th>
                        <th className="px-5 py-3 text-left">
                          {isSinhala ? 'දුරකථන අංකය' : 'Contact'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {center.gnDivisions.map((gn, idx) => (
                        <tr
                          key={gn.id || idx}
                          className="hover:bg-emerald-50/30 transition-colors group"
                        >
                          {/* Serial No */}
                          <td className="px-5 py-3.5 text-center">
                            <span className="w-7 h-7 rounded-full bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-center mx-auto">
                              {gn.serialNo || idx + 1}
                            </span>
                          </td>

                          {/* Division Code */}
                          <td className="px-5 py-3.5">
                            {gn.divisionCode ? (
                              <span className="font-mono font-bold text-emerald-800 text-xs bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                                {gn.divisionCode}
                              </span>
                            ) : (
                              <span className="text-gray-300 text-xs">—</span>
                            )}
                          </td>

                          {/* Division Name */}
                          <td className="px-5 py-3.5">
                            <span className="font-semibold text-gray-900">
                              {gn.divisionName}
                            </span>
                          </td>

                          {/* ARPA Officer Name */}
                          <td className="px-5 py-3.5">
                            <span className="text-gray-600">
                              {gn.arpaOfficerName || <span className="text-gray-300">—</span>}
                            </span>
                          </td>

                          {/* Contact Number */}
                          <td className="px-5 py-3.5">
                            {gn.contactNumber ? (
                              <a
                                href={`tel:${gn.contactNumber.replace(/\D/g, '')}`}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-600 transition-colors"
                              >
                                <Phone size={12} className="shrink-0" />
                                {gn.contactNumber}
                              </a>
                            ) : (
                              <span className="text-gray-300 text-xs">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Footer note */}
                <div className="px-5 sm:px-7 py-3 border-t border-gray-100 bg-gray-50/60">
                  <p className="text-[10px] text-gray-400 font-medium">
                    {isSinhala
                      ? 'ARPA — කෘෂිකර්ම පර්යේෂණ නිෂ්පාදන සහකාර නිලධාරී'
                      : 'ARPA — Agricultural Research and Production Assistant Officer'}
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* ── Right Sidebar ── */}
          <div className="space-y-6">
            
            {/* Quick Contact & Info Card */}
            <div className="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 text-base mb-4 pb-3 border-b border-gray-100">
                <span>{isSinhala ? 'සම්බන්ධතා විස්තර' : 'Direct Contacts'}</span>
              </h3>

              <div className="space-y-4 text-xs">
                {/* Office Phone */}
                {center.officePhone && (
                  <div className="flex items-start justify-between gap-2 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                    <div className="min-w-0">
                      <span className="text-gray-400 font-medium block text-[10px] uppercase">
                        {isSinhala ? 'කාර්යාල දුරකථන' : 'Office Landline'}
                      </span>
                      <a
                        href={`tel:${center.officePhone.replace(/\D/g, '')}`}
                        className="font-bold text-gray-900 hover:text-emerald-800 text-sm block mt-0.5"
                      >
                        {center.officePhone}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(center.officePhone!, 'officePhone')}
                      className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      title="Copy Number"
                    >
                      {copiedField === 'officePhone' ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                    </button>
                  </div>
                )}

                {/* Mobile Phone */}
                {center.mobilePhone && (
                  <div className="flex items-start justify-between gap-2 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                    <div className="min-w-0">
                      <span className="text-gray-400 font-medium block text-[10px] uppercase">
                        {isSinhala ? 'ජංගම දුරකථන / WhatsApp' : 'Mobile / WhatsApp'}
                      </span>
                      <a
                        href={`tel:${center.mobilePhone.replace(/\D/g, '')}`}
                        className="font-bold text-gray-900 hover:text-emerald-800 text-sm block mt-0.5"
                      >
                        {center.mobilePhone}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(center.mobilePhone!, 'mobilePhone')}
                      className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      title="Copy Number"
                    >
                      {copiedField === 'mobilePhone' ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                    </button>
                  </div>
                )}

                {/* Email Address - Fully Displayed */}
                {center.email && (
                  <div className="flex items-start justify-between gap-2 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                    <div className="min-w-0 flex-1">
                      <span className="text-gray-400 font-medium block text-[10px] uppercase">
                        {isSinhala ? 'විද්‍යුත් තැපෑල' : 'Email Address'}
                      </span>
                      <a
                        href={`mailto:${center.email}`}
                        className="font-semibold text-emerald-800 hover:text-emerald-950 hover:underline text-xs break-all block mt-0.5"
                      >
                        {center.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(center.email!, 'email')}
                      className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200 transition-colors shrink-0"
                      title="Copy Email"
                    >
                      {copiedField === 'email' ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Location & Map Card */}
            <div className="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 text-base mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
                <MapPin size={16} className="text-emerald-700" />
                <span>{isSinhala ? 'ලිපිනය සහ පිහිටීම' : 'Address & Location'}</span>
              </h3>

              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <span className="text-gray-400 font-medium block text-[10px] uppercase mb-1">
                    {isSinhala ? 'නිල ලිපිනය' : 'Official Postal Address'}
                  </span>
                  <p className="font-semibold text-gray-800 leading-relaxed text-xs sm:text-sm">
                    {isSinhala
                      ? (center.addressSi || center.address || 'ලිපිනය ඇතුළත් කර නොමැත')
                      : (center.address || 'Address not listed')}
                  </p>
                </div>

                {center.googleMapsUrl ? (
                  <a
                    href={center.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-btn-green w-full py-3 text-xs font-bold"
                  >
                    <span>{isSinhala ? 'Google Maps හි බලන්න' : 'Open in Google Maps'}</span>
                  </a>
                ) : (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${center.name} Agrarian Service Center, ${center.district}, Sri Lanka`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-btn-light w-full py-3 text-xs font-bold"
                  >
                    <span>{isSinhala ? 'Google Maps හි සොයන්න' : 'Search on Google Maps'}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Other Centers in District */}
            {districtCenters.length > 0 && (
              <div className="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 text-xs sm:text-sm">
                    {isSinhala ? `${center.district} දිස්ත්‍රික්කයේ වෙනත් මධ්‍යස්ථාන` : `Other Centers in ${center.district}`}
                  </h3>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {districtCenters.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {districtCenters.map(dc => (
                    <button
                      key={dc.id}
                      type="button"
                      onClick={() => navigate(`/govijana-sewa/${dc.ascId || dc.id}`)}
                      className="w-full p-2.5 rounded-xl bg-gray-50 hover:bg-emerald-50/70 border border-gray-200 hover:border-emerald-300 text-left transition-all flex items-center justify-between gap-2 cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono font-bold text-emerald-800 block">
                          {dc.ascId}
                        </span>
                        <h4 className="font-bold text-gray-900 group-hover:text-emerald-950 text-xs truncate">
                          {isSinhala ? (dc.nameSi || dc.name) : dc.name}
                        </h4>
                      </div>
                      <ChevronRight size={14} className="text-gray-400 group-hover:text-emerald-700 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
