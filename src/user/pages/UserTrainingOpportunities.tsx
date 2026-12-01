import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  RefreshCw,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  Eye,
  Edit,
  Trash2,
  ExternalLink,
  AlertCircle,
  X,
  Phone,
  MessageCircle,
  Award,
  Building2,
  FileText,
  User,
  Search,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../admin/components/ConfirmDialog';
import AgroLoader from '../../components/common/AgroLoader';
import { useLocalizedPath } from '../../utils/language';
import AgriOpportunityFormModal from '../../admin/components/agriTrainingOpportunity/AgriOpportunityFormModal';
import AgriOpportunityViewModal from '../../admin/components/agriTrainingOpportunity/AgriOpportunityViewModal';
import AgriOpportunityApplicationViewModal from '../../admin/components/agriTrainingOpportunity/AgriOpportunityApplicationViewModal';
import {
  API_BASE_URL,
  type AgriOpportunityItem,
  type AgriOpportunityFormOptions,
  type AgriOpportunityApplicationItem,
  type AgriOpportunityApplicationStatus,
} from '../../admin/components/agriTrainingOpportunity/types';

const DEFAULT_OPTIONS: AgriOpportunityFormOptions = {
  sectors: [],
  fields: [],
  durations: [],
  accommodations: [],
  qualifications: [],
};

const formatMonthLabel = (ym?: string | null) => {
  if (!ym) return '—';
  const parts = ym.split('-');
  if (parts.length !== 2) return ym;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
  if (isNaN(d.getTime())) return ym;
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const formatDate = (iso?: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatWhatsAppHref = (rawPhone: string) => {
  const digits = rawPhone.replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
};

export default function UserTrainingOpportunities() {
  const { user, token } = useAuth();
  const { confirm } = useConfirm();
  const { l } = useLocalizedPath();

  const [activeTab, setActiveTab] = useState<'posts' | 'received'>('posts');
  const [options, setOptions] = useState<AgriOpportunityFormOptions>(DEFAULT_OPTIONS);

  // My Posted Opportunities state
  const [opportunities, setOpportunities] = useState<AgriOpportunityItem[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postFilter, setPostFilter] = useState<'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'>('ALL');

  // Received Applications state
  const [receivedApps, setReceivedApps] = useState<AgriOpportunityApplicationItem[]>([]);
  const [receivedStats, setReceivedStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loadingReceived, setLoadingReceived] = useState(true);
  const [receivedOppFilter, setReceivedOppFilter] = useState('all');
  const [receivedStatusFilter, setReceivedStatusFilter] = useState<'ALL' | AgriOpportunityApplicationStatus>('ALL');
  const [receivedSearch, setReceivedSearch] = useState('');

  // Banners
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Separate Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<AgriOpportunityItem | null>(null);
  const [viewingOpp, setViewingOpp] = useState<AgriOpportunityItem | null>(null);
  const [reviewingApp, setReviewingApp] = useState<AgriOpportunityApplicationItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const authHeaders = useCallback((): Record<string, string> => {
    const t = token || localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
    return t ? { Authorization: `Bearer ${t}` } : {};
  }, [token]);

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  const fetchFormOptions = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities/form-options`);
      if (!res.ok) return;
      const json = await res.json();
      const data = json.data || json;
      setOptions({
        sectors: Array.isArray(data.sectors) ? data.sectors : [],
        fields: Array.isArray(data.fields) ? data.fields : [],
        durations: Array.isArray(data.durations) ? data.durations : [],
        accommodations: Array.isArray(data.accommodations) ? data.accommodations : [],
        qualifications: Array.isArray(data.qualifications) ? data.qualifications : [],
      });
    } catch {
      // ignore
    }
  }, []);

  const fetchMyOpportunities = useCallback(async () => {
    setLoadingPosts(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities/my/listings?limit=100`, {
        headers: authHeaders(),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load your posted training opportunities.');
      const list = json.data || json.items || [];
      setOpportunities(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load your posted opportunities.');
    } finally {
      setLoadingPosts(false);
    }
  }, [authHeaders]);

  const fetchReceivedApplications = useCallback(async () => {
    setLoadingReceived(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (receivedOppFilter !== 'all') params.append('opportunityId', receivedOppFilter);
      if (receivedStatusFilter !== 'ALL') params.append('status', receivedStatusFilter);
      if (receivedSearch.trim()) params.append('search', receivedSearch.trim());

      const res = await fetch(
        `${API_BASE_URL}/agri-training-opportunity-applications/received?${params.toString()}`,
        {
          headers: authHeaders(),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load received applications.');
      const list = json.data || json.items || [];
      setReceivedApps(Array.isArray(list) ? list : []);
      if (json.stats) {
        setReceivedStats(json.stats);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load received applications.');
    } finally {
      setLoadingReceived(false);
    }
  }, [authHeaders, receivedOppFilter, receivedStatusFilter, receivedSearch]);

  useEffect(() => {
    fetchFormOptions();
    fetchMyOpportunities();
  }, [fetchFormOptions, fetchMyOpportunities]);

  useEffect(() => {
    fetchReceivedApplications();
  }, [fetchReceivedApplications]);

  const handleDeleteOpportunity = async (opp: AgriOpportunityItem) => {
    const ok = await confirm({
      title: 'Delete Training Opportunity',
      message: `Are you sure you want to permanently delete "${opp.positionTitleEn}"? Any received applications for this post will also be removed.`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!ok) return;

    setBusyId(opp.id);
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities/${opp.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete opportunity.');
      showToast('Training opportunity deleted successfully.');
      fetchMyOpportunities();
      fetchReceivedApplications();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete opportunity.');
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickAppStatus = async (
    app: AgriOpportunityApplicationItem,
    status: AgriOpportunityApplicationStatus
  ) => {
    setBusyId(app.id);
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunity-applications/${app.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update application status.');
      showToast(json.message || `Application marked as ${status.toLowerCase()}.`);
      fetchReceivedApplications();
      fetchMyOpportunities();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update application status.');
    } finally {
      setBusyId(null);
    }
  };

  const approvedPosts = opportunities.filter((o) => (o.approvalStatus || 'APPROVED') === 'APPROVED').length;
  const pendingPosts = opportunities.filter((o) => o.approvalStatus === 'PENDING').length;
  const rejectedPosts = opportunities.filter((o) => o.approvalStatus === 'REJECTED').length;

  const filteredPosts =
    postFilter === 'ALL'
      ? opportunities
      : opportunities.filter((o) => (o.approvalStatus || 'APPROVED') === postFilter);

  const renderApprovalBadge = (status?: string) => {
    const st = status || 'APPROVED';
    if (st === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 size={11} />
          Approved &amp; Live
        </span>
      );
    }
    if (st === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle size={11} />
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock size={11} />
        Pending Admin Approval
      </span>
    );
  };

  const renderAppStatusBadge = (status: AgriOpportunityApplicationStatus) => {
    if (status === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 size={11} />
          Approved
        </span>
      );
    }
    if (status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle size={11} />
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock size={11} />
        Pending Review
      </span>
    );
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
              My Training Opportunities &amp; Applicants
            </h2>
            <p className="text-[11px] text-gray-500 font-medium">
              ඔබ පළ කළ පුහුණු අවස්ථා කළමනාකරණය කරන්න සහ ඒවාට ලැබෙන ශිෂ්‍ය අයදුම්පත් පරීක්ෂා කරන්න.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              fetchMyOpportunities();
              fetchReceivedApplications();
            }}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200 transition cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={15} className={loadingPosts || loadingReceived ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingOpp(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006837] hover:bg-[#00532c] text-white text-xs font-bold transition shadow-2xs cursor-pointer"
          >
            <Plus size={15} />
            <span>Post New Opportunity</span>
          </button>
        </div>
      </div>

      {/* Global Alerts */}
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
            My Posted Opportunities
          </span>
          <span className="text-xl font-black text-gray-900 mt-0.5 block">{opportunities.length}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Approved &amp; Live
          </span>
          <span className="text-xl font-black text-emerald-700 mt-0.5 block">{approvedPosts}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Pending Approval
          </span>
          <span className="text-xl font-black text-amber-600 mt-0.5 block">{pendingPosts}</span>
        </div>
        <div
          onClick={() => setActiveTab('received')}
          className="bg-white p-3 rounded-xl border border-gray-200 hover:border-emerald-300 shadow-2xs cursor-pointer transition"
        >
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Received Applications
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-black text-indigo-700">{receivedStats.total}</span>
            {receivedStats.pending > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                {receivedStats.pending} new
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main View Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200 bg-white px-2 pt-2 rounded-t-xl border-x overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('posts')}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-t-lg border-b-2 transition whitespace-nowrap cursor-pointer ${
            activeTab === 'posts'
              ? 'border-[#006837] text-[#006837] bg-emerald-50/60'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
          }`}
        >
          <BookOpen size={14} />
          <span>My Posted Opportunities</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-700 font-bold">
            {opportunities.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('received')}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-t-lg border-b-2 transition whitespace-nowrap cursor-pointer ${
            activeTab === 'received'
              ? 'border-[#006837] text-[#006837] bg-emerald-50/60'
              : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
          }`}
        >
          <ClipboardList size={14} />
          <span>Received Applications</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-700 font-bold">
            {receivedStats.total}
          </span>
          {receivedStats.pending > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
              {receivedStats.pending} pending
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: MY POSTED OPPORTUNITIES */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'APPROVED', 'PENDING', 'REJECTED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPostFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  postFilter === st
                    ? 'bg-[#006837] text-white shadow-2xs'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {st === 'ALL'
                  ? `All (${opportunities.length})`
                  : st === 'APPROVED'
                  ? `Approved (${approvedPosts})`
                  : st === 'PENDING'
                  ? `Pending (${pendingPosts})`
                  : `Rejected (${rejectedPosts})`}
              </button>
            ))}
          </div>

          {loadingPosts ? (
            <div className="py-16 flex justify-center">
              <AgroLoader message="Loading your posted training opportunities..." />
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
              <AgroLoader message="" className="scale-90 sm:scale-100" />
              <div className="space-y-1.5 pt-1">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                  {postFilter === 'ALL'
                    ? 'No Posted Training Opportunities Yet'
                    : `No ${postFilter.toLowerCase()} opportunities found`}
                </h3>
                <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
                  Share agricultural internship or industrial training placements from your farm or institute. Once approved by an Admin, students can apply online and you can manage applicants right here.
                </p>
              </div>
              {postFilter === 'ALL' && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingOpp(null);
                      setIsFormOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#006837] hover:bg-[#00532c] text-white font-bold text-xs sm:text-sm transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Post Your First Opportunity</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredPosts.map((opp) => {
                const appCount = opp._count?.applications ?? 0;
                const isApproved = (opp.approvalStatus || 'APPROVED') === 'APPROVED';

                return (
                  <div
                    key={opp.id}
                    className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden flex flex-col justify-between"
                  >
                    <div className="p-4 sm:p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {renderApprovalBadge(opp.approvalStatus)}
                            {opp.isNaitaApproved && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                <ShieldCheck size={10} /> NAITA
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm sm:text-base font-extrabold text-gray-900 leading-snug">
                            {opp.positionTitleEn}
                          </h3>
                          <p className="text-xs font-semibold text-emerald-700 truncate">
                            {opp.instituteNameEn}
                          </p>
                        </div>

                        {isApproved && (
                          <Link
                            to={l(`/agri-training-opportunities/${opp.slug}`)}
                            className="p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg border border-gray-200 transition shrink-0"
                            title="View Live Public Page"
                          >
                            <ExternalLink size={15} />
                          </Link>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-emerald-600" />
                          {opp.districtEn}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users size={13} className="text-emerald-600" />
                          Slots: <strong>{opp.openSlots}/{opp.totalSlots}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} className="text-emerald-600" />
                          Deadline: {formatDate(opp.applicationDeadline)}
                        </span>
                      </div>

                      {opp.approvalStatus === 'PENDING' && (
                        <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900">
                          Waiting for Admin review. Once approved, this opportunity will automatically appear on the public Training Opportunities page.
                        </div>
                      )}

                      {opp.approvalStatus === 'REJECTED' && (
                        <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-[11px] text-rose-900">
                          <strong>Not Approved:</strong>{' '}
                          {opp.rejectionReason || 'Please edit and update your details to resubmit for review.'}
                        </div>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div className="px-4 sm:px-5 py-3 bg-gray-50/80 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReceivedOppFilter(opp.id);
                          setActiveTab('received');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/80 text-xs font-bold transition cursor-pointer"
                      >
                        <ClipboardList size={13} />
                        <span>
                          {appCount} {appCount === 1 ? 'Application' : 'Applications'}
                        </span>
                      </button>

                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingOpp(opp)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-semibold transition cursor-pointer"
                        >
                          <Eye size={13} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingOpp(opp);
                            setIsFormOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold transition cursor-pointer"
                        >
                          <Edit size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === opp.id}
                          onClick={() => handleDeleteOpportunity(opp)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RECEIVED APPLICATIONS FOR MY POSTED OPPORTUNITIES */}
      {activeTab === 'received' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="text"
                value={receivedSearch}
                onChange={(e) => setReceivedSearch(e.target.value)}
                placeholder="Search applicant name, institute, phone..."
                className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>

            <select
              value={receivedOppFilter}
              onChange={(e) => setReceivedOppFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none max-w-[260px]"
            >
              <option value="all">All My Opportunities</option>
              {opportunities.map((opp) => (
                <option key={opp.id} value={opp.id}>
                  {opp.positionTitleEn}
                </option>
              ))}
            </select>

            <select
              value={receivedStatusFilter}
              onChange={(e) => setReceivedStatusFilter(e.target.value as any)}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="ALL">All Status ({receivedStats.total})</option>
              <option value="PENDING">Pending ({receivedStats.pending})</option>
              <option value="APPROVED">Approved ({receivedStats.approved})</option>
              <option value="REJECTED">Rejected ({receivedStats.rejected})</option>
            </select>
          </div>

          {loadingReceived ? (
            <div className="py-16 flex justify-center">
              <AgroLoader message="Loading received applications..." />
            </div>
          ) : receivedApps.length === 0 ? (
            <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
              <AgroLoader message="" className="scale-90 sm:scale-100" />
              <div className="space-y-1.5 pt-1">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                  No Received Applications Yet
                </h3>
                <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
                  When students apply to any of your approved training opportunities, their full application details and attached CV will appear right here.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {receivedApps.map((app) => (
                <div
                  key={app.id}
                  className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-4 sm:p-5 border-b border-gray-100 flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {renderAppStatusBadge(app.status)}
                        <span className="text-[11px] text-gray-400 font-medium">
                          Applied {formatDate(app.createdAt)}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-gray-900 leading-snug flex items-center gap-1.5">
                        <User size={15} className="text-emerald-700 shrink-0" />
                        <span className="truncate">{app.studentFullName}</span>
                      </h3>
                      <p className="text-xs font-semibold text-emerald-700 truncate">
                        For: {app.opportunity?.positionTitleEn || 'Training Opportunity'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${app.phoneWhatsapp}`}
                        className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition"
                        title={`Call ${app.phoneWhatsapp}`}
                      >
                        <Phone size={14} />
                      </a>
                      <a
                        href={formatWhatsAppHref(app.phoneWhatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 text-emerald-800 border border-[#25D366]/40 transition"
                        title="Message on WhatsApp"
                      >
                        <MessageCircle size={14} />
                      </a>
                    </div>
                  </div>

                  {/* Applicant Details */}
                  <div className="p-4 sm:p-5 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                        <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                          <Building2 size={11} className="text-emerald-600" /> Educational Institute
                        </span>
                        <p className="font-bold text-gray-900 mt-0.5">{app.educationalInstitute}</p>
                      </div>

                      <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                        <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                          <Award size={11} className="text-emerald-600" /> Qualification Level
                        </span>
                        <p className="font-bold text-gray-900 mt-0.5">{app.qualificationLevel}</p>
                      </div>

                      <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                        <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                          <Phone size={11} className="text-emerald-600" /> Phone / WhatsApp
                        </span>
                        <p className="font-bold text-gray-900 mt-0.5">{app.phoneWhatsapp}</p>
                      </div>

                      <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                        <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                          <Calendar size={11} className="text-emerald-600" /> Start Month
                        </span>
                        <p className="font-bold text-gray-900 mt-0.5">
                          {formatMonthLabel(app.availableStartMonth)}
                        </p>
                      </div>
                    </div>

                    {app.cvUrl && (
                      <a
                        href={app.cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 transition group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                            <FileText size={15} />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase text-emerald-700 block">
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
                      <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                        <span className="text-[10px] font-bold uppercase text-gray-400 block mb-0.5">
                          Applicant Notes
                        </span>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                          {app.specialNotes}
                        </p>
                      </div>
                    )}

                    {app.adminNote && (
                      <div className="bg-blue-50/60 rounded-xl p-2.5 border border-blue-100 text-blue-950">
                        <span className="text-[10px] font-bold uppercase flex items-center gap-1 mb-0.5">
                          <MessageSquare size={11} /> Review Note
                        </span>
                        <p className="leading-relaxed whitespace-pre-line">{app.adminNote}</p>
                      </div>
                    )}
                  </div>

                  {/* Action Footer */}
                  <div className="px-4 sm:px-5 py-3 bg-gray-50/80 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setReviewingApp(app)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold transition cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>Full Review &amp; Note</span>
                    </button>

                    <div className="inline-flex items-center gap-1.5">
                      {app.status !== 'APPROVED' && (
                        <button
                          type="button"
                          disabled={busyId === app.id}
                          onClick={() => handleQuickAppStatus(app, 'APPROVED')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 size={13} />
                          <span>Approve</span>
                        </button>
                      )}
                      {app.status !== 'REJECTED' && (
                        <button
                          type="button"
                          disabled={busyId === app.id}
                          onClick={() => handleQuickAppStatus(app, 'REJECTED')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                        >
                          <XCircle size={13} />
                          <span>Reject</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Separate Post / Edit Opportunity Modal */}
      <AgriOpportunityFormModal
        isOpen={isFormOpen}
        editingItem={editingOpp}
        options={options}
        mode={user?.role === 'ADMIN' ? 'admin' : 'user'}
        onClose={() => setIsFormOpen(false)}
        onSaved={(msg) => {
          showToast(msg);
          fetchMyOpportunities();
        }}
        onOptionsChanged={fetchFormOptions}
      />

      {/* Separate Opportunity Details Preview Modal */}
      <AgriOpportunityViewModal
        item={viewingOpp}
        onClose={() => setViewingOpp(null)}
        onEdit={(opp) => {
          setEditingOpp(opp);
          setIsFormOpen(true);
        }}
      />

      {/* Separate Application Review Modal (allows poster to add note & Approve/Reject) */}
      <AgriOpportunityApplicationViewModal
        application={reviewingApp}
        onClose={() => setReviewingApp(null)}
        onUpdated={(_updated, message) => {
          showToast(message);
          fetchReceivedApplications();
          fetchMyOpportunities();
        }}
      />
    </div>
  );
}
