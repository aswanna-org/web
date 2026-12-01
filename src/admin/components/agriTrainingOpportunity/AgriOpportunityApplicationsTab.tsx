import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  RotateCcw,
  AlertCircle,
  X,
  FileText,
} from 'lucide-react';
import Pagination from '../../../components/admin/Pagination';
import { useConfirm } from '../ConfirmDialog';
import AgriOpportunityApplicationViewModal from './AgriOpportunityApplicationViewModal';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  type AgriOpportunityItem,
  type AgriOpportunityApplicationItem,
  type AgriOpportunityApplicationStatus,
} from './types';

interface AgriOpportunityApplicationsTabProps {
  opportunities: AgriOpportunityItem[];
  onStatsSync: (stats: { total: number; pending: number }) => void;
  onApplicationMutated: () => void;
}

export default function AgriOpportunityApplicationsTab({
  opportunities,
  onStatsSync,
  onApplicationMutated,
}: AgriOpportunityApplicationsTabProps) {
  const { confirm } = useConfirm();
  const onStatsSyncRef = useRef(onStatsSync);
  onStatsSyncRef.current = onStatsSync;

  const [applications, setApplications] = useState<AgriOpportunityApplicationItem[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterOpportunity, setFilterOpportunity] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 15;

  // Separate Review Modal State
  const [viewingApp, setViewingApp] = useState<AgriOpportunityApplicationItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
      });
      if (search.trim()) params.append('search', search.trim());
      if (filterStatus !== 'ALL') params.append('status', filterStatus);
      if (filterOpportunity !== 'all') params.append('opportunityId', filterOpportunity);

      const res = await fetch(
        `${API_BASE_URL}/agri-training-opportunity-applications?${params.toString()}`,
        {
          headers: getAdminAuthHeaders(),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load training applications.');
      }

      const list = json.data || json.items || [];
      setApplications(Array.isArray(list) ? list : []);
      setTotalPages(json.pagination?.totalPages || 1);
      setTotalItems(json.pagination?.total ?? list.length ?? 0);

      if (json.stats) {
        setStats(json.stats);
        onStatsSyncRef.current({ total: json.stats.total, pending: json.stats.pending });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch training applications.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, filterStatus, filterOpportunity]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleQuickStatus = async (
    app: AgriOpportunityApplicationItem,
    status: AgriOpportunityApplicationStatus
  ) => {
    setBusyId(app.id);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `${API_BASE_URL}/agri-training-opportunity-applications/${app.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...getAdminAuthHeaders(),
          },
          body: JSON.stringify({ status }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update status.');
      }

      showToast(json.message || `Application ${status.toLowerCase()} successfully.`);
      fetchApplications();
      onApplicationMutated();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (app: AgriOpportunityApplicationItem) => {
    const ok = await confirm({
      title: 'Delete Training Application',
      message: `Are you sure you want to permanently delete the application by "${app.studentFullName}"? If it was approved, the slot will be restored automatically.`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!ok) return;

    setBusyId(app.id);
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunity-applications/${app.id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to delete application.');
      }

      showToast('Application deleted successfully.');
      fetchApplications();
      onApplicationMutated();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete application.');
    } finally {
      setBusyId(null);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilterStatus('ALL');
    setFilterOpportunity('all');
    setPage(1);
  };

  return (
    <div className="space-y-3">
      {/* Error & Success Banners */}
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
            Total Applications
          </span>
          <span className="text-xl font-bold text-gray-900 mt-0.5 block">{stats.total}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Pending Review
          </span>
          <span className="text-xl font-bold text-amber-600 mt-0.5 block">{stats.pending}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Approved
          </span>
          <span className="text-xl font-bold text-emerald-700 mt-0.5 block">{stats.approved}</span>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Rejected
          </span>
          <span className="text-xl font-bold text-rose-600 mt-0.5 block">{stats.rejected}</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search student, institute, phone, opportunity..."
            className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
        >
          <option value="ALL">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          value={filterOpportunity}
          onChange={(e) => {
            setFilterOpportunity(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none max-w-[240px]"
        >
          <option value="all">All Training Opportunities</option>
          {opportunities.map((opp) => (
            <option key={opp.id} value={opp.id}>
              {opp.positionTitleEn} — {opp.instituteNameEn}
            </option>
          ))}
        </select>

        {(search || filterStatus !== 'ALL' || filterOpportunity !== 'all') && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer"
          >
            <RotateCcw size={12} /> Reset
          </button>
        )}

        <button
          type="button"
          onClick={fetchApplications}
          className="ml-auto p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200 transition cursor-pointer"
          title="Refresh Applications"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Ultra-Compact Applications Table (Strictly compliant with AGENTS.md Rule 1) */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left border-collapse text-xs text-gray-700">
            <thead>
              <tr className="bg-gray-50/90 border-b border-gray-200 text-gray-500 uppercase font-bold text-[11px] whitespace-nowrap">
                <th className="px-3 py-2 w-9 text-center">#</th>
                <th className="px-3 py-2">Applicant</th>
                <th className="px-3 py-2">Institute / Qualification</th>
                <th className="px-3 py-2">Training Opportunity</th>
                <th className="px-3 py-2 text-center">CV</th>
                <th className="px-3 py-2 whitespace-nowrap">Start Month</th>
                <th className="px-3 py-2 whitespace-nowrap">Applied</th>
                <th className="px-3 py-2 text-center">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading && applications.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-gray-400">
                    <RefreshCw size={18} className="animate-spin mx-auto mb-1 text-emerald-600" />
                    <span>Loading training applications...</span>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-gray-400">
                    No training applications found matching your criteria.
                  </td>
                </tr>
              ) : (
                applications.map((app, idx) => {
                  const rowNum = (page - 1) * pageSize + idx + 1;
                  const isBusy = busyId === app.id;

                  return (
                    <tr key={app.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-3 py-1.5 text-center text-gray-400 font-mono text-[11px] whitespace-nowrap">
                        {rowNum}
                      </td>
                      <td className="px-3 py-1.5 max-w-[200px]">
                        <div className="font-semibold text-gray-900 truncate text-xs" title={app.studentFullName}>
                          {app.studentFullName}
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono truncate" title={app.phoneWhatsapp}>
                          {app.phoneWhatsapp}
                        </div>
                      </td>
                      <td className="px-3 py-1.5 max-w-[210px]">
                        <div className="truncate font-medium text-gray-800" title={app.educationalInstitute}>
                          {app.educationalInstitute}
                        </div>
                        <div className="text-[10px] text-gray-400 truncate" title={app.qualificationLevel}>
                          {app.qualificationLevel}
                        </div>
                      </td>
                      <td className="px-3 py-1.5 max-w-[230px]">
                        <div
                          className="font-semibold text-gray-900 truncate text-xs"
                          title={app.opportunity?.positionTitleEn}
                        >
                          {app.opportunity?.positionTitleEn || '—'}
                        </div>
                        <div
                          className="text-[10px] text-gray-400 truncate"
                          title={app.opportunity?.instituteNameEn}
                        >
                          {app.opportunity?.instituteNameEn || '—'}
                        </div>
                      </td>
                      <td className="px-3 py-1.5 text-center whitespace-nowrap">
                        {app.cvUrl ? (
                          <a
                            href={app.cvUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={app.cvFileName || 'Open CV'}
                            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100 transition"
                          >
                            <FileText size={11} />
                            CV
                          </a>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap font-mono text-[11px] text-gray-700">
                        {app.availableStartMonth}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-gray-500 text-[11px]">
                        {new Date(app.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-3 py-1.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                            app.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                              : app.status === 'REJECTED'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                              : 'bg-amber-50 text-amber-700 border border-amber-200/80'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              app.status === 'APPROVED'
                                ? 'bg-emerald-500'
                                : app.status === 'REJECTED'
                                ? 'bg-rose-500'
                                : 'bg-amber-500'
                            }`}
                          />
                          {app.status}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setViewingApp(app)}
                            className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                            title="View & Review Application"
                          >
                            <Eye size={14} />
                          </button>
                          {app.status !== 'APPROVED' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuickStatus(app, 'APPROVED')}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer disabled:opacity-40"
                              title="Quick Approve"
                            >
                              <CheckCircle2 size={14} />
                            </button>
                          )}
                          {app.status !== 'REJECTED' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuickStatus(app, 'REJECTED')}
                              className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors cursor-pointer disabled:opacity-40"
                              title="Quick Reject"
                            >
                              <XCircle size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(app)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer disabled:opacity-40"
                            title="Delete Application"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={totalItems}
            pageSize={pageSize}
          />
        )}
      </div>

      {/* Separate Review / Approve / Reject Popup Modal */}
      <AgriOpportunityApplicationViewModal
        application={viewingApp}
        onClose={() => setViewingApp(null)}
        onUpdated={(_updated, message) => {
          showToast(message);
          fetchApplications();
          onApplicationMutated();
        }}
      />
    </div>
  );
}
