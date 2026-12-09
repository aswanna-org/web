import { useState } from 'react';
import {
  X,
  Edit,
  FileText,
  Building2,
  Landmark,
  MapPin,
  Calendar,
  Clock,
  Phone,
  Mail,
  DollarSign,
  Shield,
  User,
  ExternalLink,
  Download,
  ZoomIn,
} from 'lucide-react';
import ImageLightbox from '../../../components/common/ImageLightbox';
import { sanitizeHtml } from '../../../utils/sanitize';
import type { AgriNoticeItem } from './types';

interface AgriNoticeViewModalProps {
  item: AgriNoticeItem | null;
  onClose: () => void;
  onEdit?: (item: AgriNoticeItem) => void;
}

export default function AgriNoticeViewModal({
  item,
  onClose,
  onEdit,
}: AgriNoticeViewModalProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'si'>('en');

  if (!item) return null;

  const isSi = lang === 'si';
  const isExpired = item.autoRemoveDate ? new Date(item.autoRemoveDate) < new Date() : false;

  const pick = (en?: string | null, si?: string | null, base?: string | null) =>
    isSi ? si || en || base || '' : en || base || si || '';

  const displayTitle = pick(item.titleEn, item.titleSi, item.title) || 'Untitled Notice';
  const displayCategory = item.category
    ? pick(item.category.nameEn, item.category.nameSi, item.category.name)
    : '';
  const displayMinistry =
    (item.department
      ? pick(item.department.nameEn, item.department.nameSi, item.department.name)
      : '') ||
    pick(item.ministryEn, item.ministrySi, item.ministry) ||
    '—';
  const displayInstitution =
    (item.institution
      ? pick(item.institution.nameEn, item.institution.nameSi, item.institution.name)
      : '') ||
    pick(item.issuingInstitutionEn, item.issuingInstitutionSi, item.issuingInstitution) ||
    '—';
  const displayRegion =
    pick(item.regionOrDistrictEn, item.regionOrDistrictSi, item.regionOrDistrict) ||
    (isSi ? 'දිවයින පුරා / සඳහන් කර නැත' : 'Island-wide / Not specified');
  const displayFee =
    pick(item.nonRefundableDocFeeEn, item.nonRefundableDocFeeSi, item.nonRefundableDocFee) || '—';
  const displayBond =
    pick(item.bidSecurityOrBondEn, item.bidSecurityOrBondSi, item.bidSecurityOrBond) || '—';
  const displayDetails = pick(
    item.fullNoticeDetailsEn,
    item.fullNoticeDetailsSi,
    item.fullNoticeDetails
  );
  const displayInstructions = pick(
    item.submissionInstructionsEn,
    item.submissionInstructionsSi,
    item.submissionInstructions
  );

  const formatDate = (iso?: string | null) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-LK', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-200 bg-gray-50/90 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {displayCategory && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {displayCategory}
                </span>
              )}
              {item.refNo && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                  Ref: {item.refNo}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  item.isActive
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-gray-100 text-gray-600 border border-gray-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    item.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                  }`}
                />
                {item.isActive ? 'Active' : 'Inactive'}
              </span>
              {isExpired && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
                  Expired / Auto-Removed
                </span>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-gray-900 leading-snug">
              {displayTitle}
            </h2>
            <p className="text-[10px] text-gray-400 font-mono truncate">{item.slug}</p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* EN / SI Preview Toggle */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white border border-gray-200">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                  lang === 'en' ? 'bg-emerald-700 text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('si')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                  lang === 'si' ? 'bg-emerald-700 text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                සිං
              </button>
            </div>

            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Edit size={13} />
                <span>Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs text-gray-700">
          {/* Notice Image Banner */}
          {item.noticeImageUrl && (
            <div
              onClick={() => setLightboxOpen(true)}
              className="relative h-56 sm:h-72 rounded-xl overflow-hidden bg-gray-900/95 border border-gray-200 group cursor-zoom-in"
            >
              <img
                src={item.noticeImageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none"
              />
              <img
                src={item.noticeImageUrl}
                alt={displayTitle}
                className="relative z-[1] w-full h-full object-contain"
              />
              <span className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold backdrop-blur-xs">
                <ZoomIn size={13} />
                Click to Enlarge
              </span>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <Landmark size={12} /> {isSi ? 'අමාත්‍යාංශය' : 'Ministry'}
              </div>
              <div className="font-semibold text-gray-900">{displayMinistry}</div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <Building2 size={12} /> {isSi ? 'නිකුත් කරන ආයතනය' : 'Issuing Institution'}
              </div>
              <div className="font-semibold text-gray-900">{displayInstitution}</div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <MapPin size={12} /> {isSi ? 'ප්‍රදේශය / දිස්ත්‍රික්කය' : 'Region / District'}
              </div>
              <div className="font-semibold text-gray-900">{displayRegion}</div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <Calendar size={12} /> {isSi ? 'ප්‍රකාශිත දිනය' : 'Published Date'}
              </div>
              <div className="font-semibold text-gray-900">{formatDate(item.publishedDate)}</div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <Clock size={12} /> {isSi ? 'අවසන් දිනය හා වේලාව' : 'Auto-Remove Date & Time'}
              </div>
              <div className={`font-semibold ${isExpired ? 'text-red-600' : 'text-emerald-700'}`}>
                {formatDate(item.autoRemoveDate)} {item.closingTime ? `• ${item.closingTime}` : ''}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <User size={12} /> Created By (Admin)
              </div>
              <div className="font-semibold text-gray-900 truncate">
                {item.user ? `${item.user.name} (${item.user.email || item.user.role || 'Admin'})` : '—'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <DollarSign size={12} /> {isSi ? 'ලේඛන ගාස්තුව' : 'Non-Refundable Doc Fee'}
              </div>
              <div className="font-semibold text-gray-900">{displayFee}</div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <Shield size={12} /> {isSi ? 'ලංසු ඇපකරය' : 'Bid Security / Bond'}
              </div>
              <div className="font-semibold text-gray-900">{displayBond}</div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-0.5">
                <Phone size={12} /> {isSi ? 'දුරකථන හා විද්‍යුත් තැපෑල' : 'Contact & Email'}
              </div>
              <div className="font-semibold text-gray-900">{item.contactPhone || '—'}</div>
              {item.officialEmail && (
                <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5 truncate">
                  <Mail size={11} /> {item.officialEmail}
                </div>
              )}
            </div>
          </div>

          {/* Full Notice Details (Rich Text HTML) */}
          <div className="p-4 rounded-xl bg-white border border-gray-200 space-y-2">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
              {isSi ? 'සම්පූර්ණ දැන්වීම් විස්තරය' : 'Full Notice Details'}
            </h3>
            {displayDetails ? (
              <div
                className="prose prose-sm max-w-none text-gray-700"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(displayDetails) }}
              />
            ) : (
              <p className="text-xs text-gray-400 italic">No details provided.</p>
            )}
          </div>

          {/* Submission Instructions (Rich Text HTML) */}
          <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-2">
            <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
              {isSi ? 'ඉදිරිපත් කිරීමේ උපදෙස්' : 'Submission Instructions'}
            </h3>
            {displayInstructions ? (
              <div
                className="prose prose-sm max-w-none text-emerald-950/90"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(displayInstructions) }}
              />
            ) : (
              <p className="text-xs text-gray-400 italic">No submission instructions provided.</p>
            )}
          </div>

          {/* Attached Documents */}
          <div className="p-4 rounded-xl bg-white border border-gray-200 space-y-2.5">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileText size={14} className="text-emerald-700" />
              {isSi ? 'අමුණා ඇති ලියකියවිලි' : 'Attached Documents'} ({item.documents?.length || 0})
            </h3>

            {!item.documents || item.documents.length === 0 ? (
              <p className="text-[11px] text-gray-400 italic">No downloadable documents attached.</p>
            ) : (
              <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden">
                {item.documents.map((doc, idx) => {
                  const docTitle = pick(doc.titleEn, doc.titleSi, doc.title) || 'Document';
                  const docTypeLabel = doc.documentType
                    ? pick(doc.documentType.nameEn, doc.documentType.nameSi, doc.documentType.name)
                    : '';
                  return (
                    <div
                      key={doc.id || idx}
                      className="flex items-center justify-between gap-3 px-3 py-2 bg-gray-50/50 hover:bg-emerald-50/40 transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 truncate">{docTitle}</span>
                          {docTypeLabel && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                              {docTypeLabel}
                            </span>
                          )}
                        </div>
                        {doc.slug && (
                          <div className="text-[10px] text-gray-400 font-mono truncate">{doc.slug}</div>
                        )}
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold shrink-0 transition"
                      >
                        <Download size={12} />
                        <span>Open</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 py-3 border-t border-gray-200 bg-gray-50/90 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 font-semibold text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {item.noticeImageUrl && (
        <ImageLightbox
          images={[{ url: item.noticeImageUrl, caption: `${item.refNo ? `${item.refNo} — ` : ''}${displayTitle}` }]}
          initialIndex={0}
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={displayTitle}
        />
      )}
    </div>
  );
}
