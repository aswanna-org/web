import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Building2,
  MapPin,
  Clock,
  Calendar,
  Phone,
  Award,
  FileText,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Trash2,
  RefreshCw,
  ShieldCheck,
  MessageSquare,
  AlertCircle,
  X,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../admin/components/ConfirmDialog';
import AgroLoader from '../../components/common/AgroLoader';
import { useLocalizedPath } from '../../utils/language';
import {
  API_BASE_URL,
  type AgriOpportunityApplicationItem,
  type AgriOpportunityApplicationStatus,
} from '../../admin/components/agriTrainingOpportunity/types';

const formatMonthLabel = (ym?: string | null) => {
  if (!ym) return '—';
  const parts = ym.split('-');
  if (parts.length !== 2) return ym;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
  if (isNaN(date.getTime())) return ym;
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const formatDateTime = (iso?: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function UserTrainingApplications() {
  const { token } = useAuth();
  const { confirm } = useConfirm();
  const { l } = useLocalizedPath();

  const [applications, setApplications] = useState<AgriOpportunityApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | AgriOpportunityApplicationStatus>('ALL');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const authToken = token || localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunity-applications/my`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load your training applications.');
      }
      const list = json.data || json.items || [];
      setApplications(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load training applications.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleWithdraw = async (app: AgriOpportunityApplicationItem) => {
    const ok = await confirm({
      title: 'Withdraw Training Application',
      message: `Are you sure you want to withdraw your application for "${app.opportunity?.positionTitleEn || 'this training opportunity'}"? You can apply again later if slots remain open.`,
      confirmText: 'Withdraw',
      type: 'danger',
    });
    if (!ok) return;

    setWithdrawingId(app.id);
    setErrorMsg(null);
    try {
      const authToken = token || localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunity-applications/${app.id}`, {
        method: 'DELETE',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to withdraw application.');
      }
      setSuccessMsg('Application withdrawn successfully.');
      setTimeout(() => setSuccessMsg(null), 4000);
      fetchApplications();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to withdraw application.');
    } finally {
      setWithdrawingId(null);
    }
  };

  const totalCount = applications.length;
  const pendingCount = applications.filter((a) => a.status === 'PENDING').length;
  const approvedCount = applications.filter((a) => a.status === 'APPROVED').length;
  const rejectedCount = applications.filter((a) => a.status === 'REJECTED').length;

  const filtered =
    statusFilter === 'ALL'
      ? applications
      : applications.filter((a) => a.status === statusFilter);

  const renderStatusBadge = (status: AgriOpportunityApplicationStatus) => {
    if (status === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 size={12} />
          Approved
        </span>
      );
    }
    if (status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle size={12} />
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock size={12} />
        Pending Review
      </span>
    );
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
              My Training Applications
            </h2>
            <p className="text-[11px] text-gray-500 font-medium">
              ඔබ යොමු කළ කෘෂිකාර්මික පුහුණු අයදුම්පත් සහ අනුමැති තත්ත්වයන් මෙතැනින් බලන්න.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchApplications}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200 transition cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link
            to={l('/agri-training-opportunities')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006837] hover:bg-[#00532c] text-white text-xs font-bold transition shadow-2xs"
          >
            <span>Browse Opportunities</span>
            <ExternalLink size={13} />
          </Link>
        </div>
      </div>

      {/* Banners */}
      {errorMsg && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="p-0.5 hover:bg-red-100 rounded cursor-pointer">
            <X size={13} />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button type="button" onClick={() => setSuccessMsg(null)} className="p-0.5 hover:bg-emerald-100 rounded cursor-pointer">
            <X size={13} />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Total Submitted
          </span>
          <span className="text-xl font-black text-gray-900 mt-0.5 block">{totalCount}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Pending Review
          </span>
          <span className="text-xl font-black text-amber-600 mt-0.5 block">{pendingCount}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Approved
          </span>
          <span className="text-xl font-black text-emerald-700 mt-0.5 block">{approvedCount}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Rejected
          </span>
          <span className="text-xl font-black text-rose-600 mt-0.5 block">{rejectedCount}</span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-[#006837] text-white shadow-2xs'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {st === 'ALL'
                ? `All (${totalCount})`
                : st === 'PENDING'
                ? `Pending (${pendingCount})`
                : st === 'APPROVED'
                ? `Approved (${approvedCount})`
                : `Rejected (${rejectedCount})`}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 flex items-center justify-center">
          <AgroLoader message="Loading your training applications..." />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
          <AgroLoader message="" className="scale-90 sm:scale-100" />
          <div className="space-y-1.5 pt-1">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">
              {statusFilter === 'ALL'
                ? 'No Training Applications Yet'
                : `No ${statusFilter.toLowerCase()} applications found`}
            </h3>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
              {statusFilter === 'ALL'
                ? 'Explore NAITA-approved and institutional agricultural training programs across Sri Lanka and submit your online application.'
                : 'Try switching to another status filter to view your submitted applications.'}
            </p>
          </div>
          {statusFilter === 'ALL' && (
            <div className="pt-2">
              <Link
                to={l('/agri-training-opportunities')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#006837] hover:bg-[#00532c] text-white font-bold text-xs sm:text-sm transition"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Explore Training Opportunities</span>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((app) => {
            const opp = app.opportunity;
            return (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden flex flex-col justify-between"
              >
                {/* Card Header */}
                <div className="p-4 sm:p-5 border-b border-gray-100 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {renderStatusBadge(app.status)}
                      {opp?.isNaitaApproved && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          <ShieldCheck size={10} />
                          NAITA
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400 font-medium">
                        Applied {formatDateTime(app.createdAt)}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-extrabold text-gray-900 leading-snug">
                      {opp?.positionTitleEn || 'Training Opportunity'}
                    </h3>
                    {opp?.instituteNameEn && (
                      <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                        <Building2 size={13} className="shrink-0" />
                        <span className="truncate">{opp.instituteNameEn}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 pt-0.5">
                      {opp?.districtEn && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} className="text-emerald-600" />
                          {opp.districtEn}
                        </span>
                      )}
                      {opp?.duration?.nameEn && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} className="text-emerald-600" />
                          {opp.duration.nameEn}
                        </span>
                      )}
                    </div>
                  </div>

                  {opp?.slug && (
                    <Link
                      to={l(`/agri-training-opportunities/${opp.slug}`)}
                      className="p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg border border-gray-200 transition shrink-0"
                      title="View Opportunity Page"
                    >
                      <ExternalLink size={15} />
                    </Link>
                  )}
                </div>

                {/* Submitted Details Grid */}
                <div className="p-4 sm:p-5 space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                        <User size={11} className="text-emerald-600" />
                        Student Full Name
                      </span>
                      <p className="font-bold text-gray-900 mt-0.5">{app.studentFullName}</p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                        <Building2 size={11} className="text-emerald-600" />
                        Educational Institute
                      </span>
                      <p className="font-bold text-gray-900 mt-0.5">{app.educationalInstitute}</p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                        <Award size={11} className="text-emerald-600" />
                        Qualification Level
                      </span>
                      <p className="font-bold text-gray-900 mt-0.5">{app.qualificationLevel}</p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                        <Phone size={11} className="text-emerald-600" />
                        Phone / WhatsApp
                      </span>
                      <p className="font-bold text-gray-900 mt-0.5">{app.phoneWhatsapp}</p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100 sm:col-span-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                        <Calendar size={11} className="text-emerald-600" />
                        Available Start Month
                      </span>
                      <p className="font-bold text-gray-900 mt-0.5">
                        {formatMonthLabel(app.availableStartMonth)} ({app.availableStartMonth})
                      </p>
                    </div>
                  </div>

                  {app.cvUrl && (
                    <a
                      href={app.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-50/60 hover:bg-emerald-50 border border-emerald-200/80 transition group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                          <FileText size={15} />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                            Attached CV / Resume
                          </span>
                          <p className="font-bold text-gray-900 truncate group-hover:text-emerald-800">
                            {app.cvFileName || 'View / Download CV'}
                          </p>
                        </div>
                      </div>
                      <ExternalLink size={14} className="text-emerald-700 shrink-0" />
                    </a>
                  )}

                  {app.specialNotes && (
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1 mb-1">
                        <FileText size={11} className="text-emerald-600" />
                        Special Notes
                      </span>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {app.specialNotes}
                      </p>
                    </div>
                  )}

                  {app.adminNote && (
                    <div
                      className={`rounded-xl p-3 border ${
                        app.status === 'APPROVED'
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : app.status === 'REJECTED'
                          ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                          : 'bg-blue-50/70 border-blue-200 text-blue-950'
                      }`}
                    >
                      <span className="text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 mb-1">
                        <MessageSquare size={11} />
                        Admin Review Note {app.reviewedAt ? `(${formatDateTime(app.reviewedAt)})` : ''}
                      </span>
                      <p className="leading-relaxed whitespace-pre-line">{app.adminNote}</p>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="px-4 sm:px-5 py-3 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-gray-500">
                    {app.status === 'PENDING'
                      ? 'Awaiting admin review & confirmation'
                      : app.status === 'APPROVED'
                      ? `Approved${app.reviewedAt ? ` on ${formatDateTime(app.reviewedAt)}` : ''}`
                      : `Reviewed${app.reviewedAt ? ` on ${formatDateTime(app.reviewedAt)}` : ''}`}
                  </span>

                  {app.status === 'PENDING' && (
                    <button
                      type="button"
                      disabled={withdrawingId === app.id}
                      onClick={() => handleWithdraw(app)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200/80 transition cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                      <span>{withdrawingId === app.id ? 'Withdrawing...' : 'Withdraw'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
