import { useState, useEffect } from 'react';
import {
  X,
  User,
  Building2,
  Award,
  Phone,
  Calendar,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  MessageCircle,
  Mail,
  MapPin,
  Briefcase,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  type AgriOpportunityApplicationItem,
  type AgriOpportunityApplicationStatus,
} from './types';

interface AgriOpportunityApplicationViewModalProps {
  application: AgriOpportunityApplicationItem | null;
  onClose: () => void;
  onUpdated: (updated: AgriOpportunityApplicationItem, message: string) => void;
}

const formatMonthLabel = (ym?: string | null) => {
  if (!ym) return '—';
  const parts = ym.split('-');
  if (parts.length !== 2) return ym;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
  if (isNaN(d.getTime())) return ym;
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const formatWhatsApp = (rawPhone: string) => {
  const digits = rawPhone.replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
};

export default function AgriOpportunityApplicationViewModal({
  application,
  onClose,
  onUpdated,
}: AgriOpportunityApplicationViewModalProps) {
  const [adminNote, setAdminNote] = useState('');
  const [savingStatus, setSavingStatus] = useState<AgriOpportunityApplicationStatus | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (application) {
      setAdminNote(application.adminNote || '');
      setErrorMsg(null);
      setSavingStatus(null);
    }
  }, [application]);

  useEffect(() => {
    if (!application) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingStatus) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [application, savingStatus, onClose]);

  if (!application) return null;

  const handleUpdateStatus = async (status: AgriOpportunityApplicationStatus) => {
    setSavingStatus(status);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `${API_BASE_URL}/agri-training-opportunity-applications/${application.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...getAdminAuthHeaders(),
          },
          body: JSON.stringify({
            status,
            adminNote: adminNote.trim() || null,
          }),
        }
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update application status.');
      }

      onUpdated(json.data || json, json.message || `Application marked as ${status.toLowerCase()}.`);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update application status.');
    } finally {
      setSavingStatus(null);
    }
  };

  const opp = application.opportunity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !savingStatus) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden my-auto text-xs">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-gray-50/80 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  application.status === 'APPROVED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : application.status === 'REJECTED'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    application.status === 'APPROVED'
                      ? 'bg-emerald-500'
                      : application.status === 'REJECTED'
                      ? 'bg-rose-500'
                      : 'bg-amber-500'
                  }`}
                />
                {application.status}
              </span>
              <span className="text-[11px] text-gray-500">
                Submitted{' '}
                {new Date(application.createdAt).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <h3 className="text-base font-bold text-gray-900 truncate">
              {application.studentFullName}
            </h3>
            <p className="text-[11px] text-emerald-700 font-semibold truncate">
              {opp?.positionTitleEn || 'Training Opportunity'} — {opp?.instituteNameEn || ''}
            </p>
          </div>

          <button
            type="button"
            disabled={Boolean(savingStatus)}
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Student Application Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <User size={11} className="text-emerald-600" /> Student Full Name
              </span>
              <p className="font-bold text-gray-900 mt-1">{application.studentFullName}</p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <Building2 size={11} className="text-emerald-600" /> Educational Institute / University
              </span>
              <p className="font-bold text-gray-900 mt-1">{application.educationalInstitute}</p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <Award size={11} className="text-emerald-600" /> Qualification Level
              </span>
              <p className="font-bold text-gray-900 mt-1">{application.qualificationLevel}</p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                <Calendar size={11} className="text-emerald-600" /> Available Start Month
              </span>
              <p className="font-bold text-gray-900 mt-1">
                {formatMonthLabel(application.availableStartMonth)} ({application.availableStartMonth})
              </p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                  <Phone size={11} className="text-emerald-600" /> Phone / WhatsApp
                </span>
                <p className="font-bold text-gray-900 mt-1">{application.phoneWhatsapp}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${application.phoneWhatsapp}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200 transition"
                >
                  <Phone size={12} /> Call
                </a>
                <a
                  href={formatWhatsApp(application.phoneWhatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 text-emerald-900 font-semibold border border-[#25D366]/40 transition"
                >
                  <MessageCircle size={12} /> WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Attached CV / Resume */}
          <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                <FileText size={15} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                  Attached CV / Resume
                </span>
                <p className="font-bold text-gray-900 truncate">
                  {application.cvUrl ? application.cvFileName || 'Applicant CV Document' : 'No CV attached'}
                </p>
              </div>
            </div>

            {application.cvUrl && (
              <a
                href={application.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition shrink-0"
              >
                <ExternalLink size={12} />
                <span>View / Download CV</span>
              </a>
            )}
          </div>

          {/* Special Notes */}
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1 mb-1">
              <FileText size={11} className="text-emerald-600" /> Special Notes
            </span>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {application.specialNotes || 'No special notes provided.'}
            </p>
          </div>

          {/* Registered Account & Opportunity Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 space-y-1">
              <span className="text-[10px] font-bold uppercase text-blue-700 block">
                Registered User Account
              </span>
              <p className="font-bold text-gray-900">{application.user?.name || '—'}</p>
              {application.user?.email && (
                <p className="text-[11px] text-gray-600 flex items-center gap-1 truncate">
                  <Mail size={11} /> {application.user.email}
                </p>
              )}
              {application.user?.phone && (
                <p className="text-[11px] text-gray-600 flex items-center gap-1">
                  <Phone size={11} /> {application.user.phone}
                </p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1">
              <span className="text-[10px] font-bold uppercase text-emerald-700 flex items-center gap-1">
                <Briefcase size={11} /> Applied Opportunity
              </span>
              <p className="font-bold text-gray-900">{opp?.positionTitleEn || '—'}</p>
              <p className="text-[11px] text-gray-600 truncate">{opp?.instituteNameEn || '—'}</p>
              <div className="flex items-center gap-3 text-[11px] text-gray-600 pt-0.5">
                {opp?.districtEn && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={11} /> {opp.districtEn}
                  </span>
                )}
                {opp && (
                  <span className="font-bold text-emerald-800">
                    Slots: {opp.openSlots}/{opp.totalSlots}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Admin Note & Decision */}
          <div className="pt-2 border-t border-gray-200 space-y-2">
            <label className="block text-xs font-bold text-gray-800">
              Admin Review Note (Visible to Applicant in User Dashboard)
            </label>
            <textarea
              rows={2}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Optional: e.g., Please report to the training coordinator on the 1st Monday with your NIC & college letter..."
              className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-800 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
            />
          </div>
        </div>

        {/* Footer Decision Actions */}
        <div className="px-5 py-3.5 border-t border-gray-200 bg-gray-50/80 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={Boolean(savingStatus)}
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 font-semibold text-xs transition cursor-pointer"
          >
            Close
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {application.status !== 'PENDING' && (
              <button
                type="button"
                disabled={Boolean(savingStatus)}
                onClick={() => handleUpdateStatus('PENDING')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs transition cursor-pointer disabled:opacity-50"
              >
                {savingStatus === 'PENDING' ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <RotateCcw size={13} />
                )}
                <span>Reset to Pending</span>
              </button>
            )}

            <button
              type="button"
              disabled={Boolean(savingStatus)}
              onClick={() => handleUpdateStatus('REJECTED')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {savingStatus === 'REJECTED' ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <XCircle size={13} />
              )}
              <span>Reject</span>
            </button>

            <button
              type="button"
              disabled={Boolean(savingStatus)}
              onClick={() => handleUpdateStatus('APPROVED')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50 shadow-2xs"
            >
              {savingStatus === 'APPROVED' ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <CheckCircle2 size={13} />
              )}
              <span>Approve Application</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
