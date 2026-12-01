import { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Users,
  ShieldCheck,
  Clock,
  Layers,
  Sprout,
  Home,
  Award,
  BookOpen,
  FileText,
  ExternalLink,
  User as UserIcon,
  Coins,
  MessageCircle,
  Edit,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { sanitizeHtml } from '../../../utils/sanitize';
import type { AgriOpportunityItem } from './types';

interface AgriOpportunityViewModalProps {
  item: AgriOpportunityItem | null;
  onClose: () => void;
  onEdit?: (item: AgriOpportunityItem) => void;
  onApprovalChange?: (
    item: AgriOpportunityItem,
    status: 'APPROVED' | 'REJECTED' | 'PENDING',
    rejectionReason?: string
  ) => Promise<void> | void;
}

export default function AgriOpportunityViewModal({
  item,
  onClose,
  onEdit,
  onApprovalChange,
}: AgriOpportunityViewModalProps) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [busyStatus, setBusyStatus] = useState<string | null>(null);

  useEffect(() => {
    setRejectionReason(item?.rejectionReason || '');
    setBusyStatus(null);
  }, [item]);

  if (!item) return null;

  const approvalStatus = item.approvalStatus || 'APPROVED';

  const handleApproval = async (status: 'APPROVED' | 'REJECTED' | 'PENDING') => {
    if (!onApprovalChange) return;
    setBusyStatus(status);
    try {
      await onApprovalChange(item, status, status === 'REJECTED' ? rejectionReason.trim() : undefined);
      onClose();
    } finally {
      setBusyStatus(null);
    }
  };

  const deadlineStr = item.applicationDeadline
    ? new Date(item.applicationDeadline).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'N/A';

  const isExpired = item.applicationDeadline
    ? new Date(item.applicationDeadline) < new Date()
    : false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-5">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Banner Header */}
        <div className="relative h-36 sm:h-44 bg-gradient-to-r from-emerald-900 to-teal-800 shrink-0 overflow-hidden">
          {item.coverPhotoUrl && (
            <img
              src={item.coverPhotoUrl}
              alt={item.positionTitleEn}
              className="w-full h-full object-cover opacity-55"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 bg-black/40 hover:bg-black/60 text-white rounded-lg transition cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3">
            {item.logoUrl && (
              <div className="w-14 h-14 rounded-xl bg-white p-1.5 border border-white/80 shadow-md shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src={item.logoUrl}
                  alt={item.instituteNameEn}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div className="min-w-0 flex-1 text-white">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    approvalStatus === 'APPROVED'
                      ? 'bg-emerald-500/90 text-white'
                      : approvalStatus === 'REJECTED'
                      ? 'bg-rose-600/90 text-white'
                      : 'bg-amber-500/95 text-white'
                  }`}
                >
                  {approvalStatus === 'APPROVED'
                    ? 'Approved'
                    : approvalStatus === 'REJECTED'
                    ? 'Rejected'
                    : 'Pending Approval'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    item.isActive
                      ? 'bg-teal-600/90 text-white'
                      : 'bg-gray-600/90 text-gray-100'
                  }`}
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
                {item.isNaitaApproved && (
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-blue-600/90 text-white">
                    <ShieldCheck size={11} /> NAITA Approved
                  </span>
                )}
                {isExpired && (
                  <span className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-bold bg-red-600/90 text-white">
                    Deadline Passed
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-bold leading-tight truncate">
                {item.positionTitleEn}
              </h2>
              <p className="text-xs text-emerald-100 truncate">
                {item.instituteNameEn} — {item.positionTitleSi}
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Details */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Meta Chips Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                <Users size={11} /> Slots (Open / Total)
              </span>
              <p className="font-bold text-gray-900 mt-0.5 text-sm">
                {item.openSlots} / {item.totalSlots}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                <Coins size={11} /> Monthly Stipend
              </span>
              <p className="font-bold text-emerald-700 mt-0.5 text-sm">
                {item.stipend ? `Rs. ${Number(item.stipend).toLocaleString()}` : 'Not Specified'}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                <Calendar size={11} /> Deadline
              </span>
              <p className={`font-bold mt-0.5 text-sm ${isExpired ? 'text-red-600' : 'text-gray-900'}`}>
                {deadlineStr}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                <UserIcon size={11} /> Posted By
              </span>
              <p className="font-bold text-gray-900 mt-0.5 truncate" title={item.user?.email || item.user?.name || ''}>
                {item.user?.name || 'System / Admin'}
              </p>
            </div>
          </div>

          {/* Bilingual Summary & Slug */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-gray-50/70 border border-gray-200">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-gray-400">English Details</p>
              <p className="font-semibold text-gray-900">{item.instituteNameEn}</p>
              <p className="text-gray-600">{item.addressEn}</p>
              {item.supervisorTitleEn && (
                <p className="text-gray-500">Supervisor: {item.supervisorTitleEn}</p>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-gray-400">Sinhala Details (සිංහල)</p>
              <p className="font-semibold text-gray-900">{item.instituteNameSi}</p>
              <p className="text-gray-600">{item.addressSi}</p>
              {item.supervisorTitleSi && (
                <p className="text-gray-500">අධීක්ෂක: {item.supervisorTitleSi}</p>
              )}
            </div>
            <div className="md:col-span-2 pt-2 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-gray-500">
                Slug: <strong className="text-gray-800">{item.slug}</strong>
              </span>
              <div className="flex flex-wrap items-center gap-3 text-gray-700">
                <span className="inline-flex items-center gap-1">
                  <Phone size={12} className="text-emerald-700" /> {item.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageCircle size={12} className="text-green-600" /> {item.whatsappNumber}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail size={12} className="text-blue-600" /> {item.email}
                </span>
              </div>
            </div>
          </div>

          {/* Classifications */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <div className="p-2.5 rounded-lg border border-gray-200 bg-white">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <Layers size={11} /> Sector
              </span>
              <p className="font-semibold text-gray-800 mt-0.5">{item.sector?.nameEn || '—'}</p>
              <p className="text-[10px] text-gray-500">{item.sector?.nameSi}</p>
            </div>
            <div className="p-2.5 rounded-lg border border-gray-200 bg-white">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <Sprout size={11} /> Field
              </span>
              <p className="font-semibold text-gray-800 mt-0.5">{item.field?.nameEn || '—'}</p>
              <p className="text-[10px] text-gray-500">{item.field?.nameSi}</p>
            </div>
            <div className="p-2.5 rounded-lg border border-gray-200 bg-white">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <Clock size={11} /> Duration
              </span>
              <p className="font-semibold text-gray-800 mt-0.5">{item.duration?.nameEn || '—'}</p>
              <p className="text-[10px] text-gray-500">{item.duration?.nameSi}</p>
            </div>
            <div className="p-2.5 rounded-lg border border-gray-200 bg-white">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <MapPin size={11} /> District
              </span>
              <p className="font-semibold text-gray-800 mt-0.5">{item.districtEn || '—'}</p>
              <p className="text-[10px] text-gray-500">{item.districtSi}</p>
            </div>
            <div className="p-2.5 rounded-lg border border-gray-200 bg-white">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <Home size={11} /> Accommodation
              </span>
              <p className="font-semibold text-gray-800 mt-0.5">{item.accommodation?.nameEn || 'Not Provided'}</p>
              <p className="text-[10px] text-gray-500">{item.accommodation?.nameSi}</p>
            </div>
          </div>

          {/* Qualifications */}
          {item.qualifications && item.qualifications.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="font-bold text-gray-800 inline-flex items-center gap-1.5">
                <Award size={14} className="text-emerald-700" /> Required Qualifications
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {item.qualifications.map((q) => (
                  <span
                    key={q.id}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold"
                  >
                    {q.qualification?.nameEn} ({q.qualification?.nameSi})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Curriculum Modules */}
          {item.curriculumModules && item.curriculumModules.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="font-bold text-gray-800 inline-flex items-center gap-1.5">
                <BookOpen size={14} className="text-emerald-700" /> Curriculum Modules
              </h4>
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                {item.curriculumModules.map((mod, idx) => (
                  <div key={mod.id || idx} className="px-3 py-2 bg-white flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">{mod.titleEn}</p>
                      <p className="text-[11px] text-gray-500">{mod.titleSi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {item.documents && item.documents.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="font-bold text-gray-800 inline-flex items-center gap-1.5">
                <FileText size={14} className="text-emerald-700" /> Attached Documents
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {item.documents.map((doc, idx) => (
                  <a
                    key={doc.id || idx}
                    href={doc.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-300 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{doc.nameEn}</p>
                      <p className="text-[11px] text-gray-500 truncate">{doc.nameSi}</p>
                    </div>
                    <ExternalLink size={14} className="text-emerald-700 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Descriptions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl border border-gray-200 bg-white space-y-1.5">
              <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-1">
                Description (English)
              </h4>
              <div
                className="prose prose-xs max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.descriptionEn || '') }}
              />
            </div>

            <div className="p-3.5 rounded-xl border border-gray-200 bg-white space-y-1.5">
              <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-1">
                Description (Sinhala / සිංහල)
              </h4>
              <div
                className="prose prose-xs max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.descriptionSi || '') }}
              />
            </div>
          </div>
          {/* Admin Approval Controls (if handler provided) */}
          {onApprovalChange && (
            <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-gray-900">
                  Admin Approval Review ({approvalStatus})
                </h4>
                <div className="flex flex-wrap items-center gap-1.5">
                  {approvalStatus !== 'APPROVED' && (
                    <button
                      type="button"
                      disabled={Boolean(busyStatus)}
                      onClick={() => handleApproval('APPROVED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 size={13} />
                      <span>{busyStatus === 'APPROVED' ? 'Approving...' : 'Approve & Publish'}</span>
                    </button>
                  )}
                  {approvalStatus !== 'REJECTED' && (
                    <button
                      type="button"
                      disabled={Boolean(busyStatus)}
                      onClick={() => handleApproval('REJECTED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
                    >
                      <XCircle size={13} />
                      <span>{busyStatus === 'REJECTED' ? 'Rejecting...' : 'Reject'}</span>
                    </button>
                  )}
                </div>
              </div>
              <input
                type="text"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Optional rejection reason (visible to the user in their dashboard if rejected)..."
                className="w-full px-3 py-1.5 rounded-lg border border-amber-200 bg-white text-xs text-gray-800 outline-none focus:border-amber-400"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-200 bg-gray-50 shrink-0 text-xs">
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition cursor-pointer"
            >
              <Edit size={14} />
              <span>Edit Opportunity</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
