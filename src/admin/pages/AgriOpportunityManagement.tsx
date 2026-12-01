import { useState, useEffect, useCallback, useMemo } from 'react';
import { getDistricts } from 'sl-gnd-dsd-districts';
import {
  Briefcase,
  Layers,
  Sprout,
  Clock,
  Home,
  Award,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  X,
  Image as ImageIcon,
  ClipboardList,
} from 'lucide-react';
import Pagination from '../../components/admin/Pagination';
import { useConfirm } from '../components/ConfirmDialog';
import AgriOpportunityFormModal from '../components/agriTrainingOpportunity/AgriOpportunityFormModal';
import AgriOpportunityViewModal from '../components/agriTrainingOpportunity/AgriOpportunityViewModal';
import AgriOpportunityMasterDataTable from '../components/agriTrainingOpportunity/AgriOpportunityMasterDataTable';
import AgriOpportunityApplicationsTab from '../components/agriTrainingOpportunity/AgriOpportunityApplicationsTab';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  LOOKUP_CONFIGS,
  type AgriOpportunityItem,
  type AgriOpportunityFormOptions,
  type LookupTabKey,
} from '../components/agriTrainingOpportunity/types';

type ActiveTab = 'opportunities' | 'applications' | LookupTabKey;

const DEFAULT_OPTIONS: AgriOpportunityFormOptions = {
  sectors: [],
  fields: [],
  durations: [],
  accommodations: [],
  qualifications: [],
};

export default function AgriOpportunityManagement() {
  const { confirm } = useConfirm();
  const [activeTab, setActiveTab] = useState<ActiveTab>('opportunities');

  const [opportunities, setOpportunities] = useState<AgriOpportunityItem[]>([]);
  const [options, setOptions] = useState<AgriOpportunityFormOptions>(DEFAULT_OPTIONS);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [filterSector, setFilterSector] = useState('all');
  const [filterField, setFilterField] = useState('all');
  const [filterDistrict, setFilterDistrict] = useState('all');
  const [filterNaita, setFilterNaita] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterApproval, setFilterApproval] = useState('all');
  const [pendingApprovalCount, setPendingApprovalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 15;

  // Separate Popup Modals State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AgriOpportunityItem | null>(null);
  const [viewingItem, setViewingItem] = useState<AgriOpportunityItem | null>(null);
  const [applicationsCount, setApplicationsCount] = useState<{ total: number; pending: number }>({
    total: 0,
    pending: 0,
  });

  const slDistricts = useMemo(() => {
    try {
      return getDistricts();
    } catch {
      return [];
    }
  }, []);

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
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
    } catch (err) {
      console.error('Failed to load agri training form options:', err);
    }
  }, []);

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
      });
      if (search.trim()) params.append('search', search.trim());
      if (filterSector !== 'all') params.append('sectorId', filterSector);
      if (filterField !== 'all') params.append('fieldId', filterField);
      if (filterDistrict !== 'all') params.append('district', filterDistrict);
      if (filterNaita !== 'all') params.append('isNaitaApproved', filterNaita);
      if (filterStatus !== 'all') params.append('isActive', filterStatus);
      if (filterApproval !== 'all') params.append('approvalStatus', filterApproval);
      else params.append('approvalStatus', 'ALL');

      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities?${params.toString()}`, {
        headers: getAdminAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load training opportunities.');
      }

      const list = json.data || json.items || [];
      setOpportunities(Array.isArray(list) ? list : []);
      setTotalPages(json.pagination?.totalPages || 1);
      setTotalItems(json.pagination?.total ?? list.length ?? 0);
      if (json.stats && typeof json.stats.pendingApproval === 'number') {
        setPendingApprovalCount(json.stats.pendingApproval);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch training opportunities.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, filterSector, filterField, filterDistrict, filterNaita, filterStatus, filterApproval]);

  const fetchApplicationsSummary = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunity-applications?limit=1`, {
        headers: getAdminAuthHeaders(),
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json.stats) {
        setApplicationsCount({
          total: json.stats.total || 0,
          pending: json.stats.pending || 0,
        });
      }
    } catch {
      // ignore summary fetch error
    }
  }, []);

  useEffect(() => {
    fetchFormOptions();
    fetchApplicationsSummary();
  }, [fetchFormOptions, fetchApplicationsSummary]);

  useEffect(() => {
    if (activeTab === 'opportunities') {
      fetchOpportunities();
    }
  }, [activeTab, fetchOpportunities]);

  const handleApprovalChange = async (
    item: AgriOpportunityItem,
    approvalStatus: 'APPROVED' | 'REJECTED' | 'PENDING',
    rejectionReason?: string
  ) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities/${item.id}/approval`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({
          approvalStatus,
          ...(rejectionReason !== undefined ? { rejectionReason } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update approval status.');
      }
      showToast(json.message || `Opportunity marked as ${approvalStatus.toLowerCase()}.`);
      fetchOpportunities();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update approval status.');
    }
  };

  const handleToggleStatus = async (item: AgriOpportunityItem) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities/${item.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update status.');
      }

      showToast(`Opportunity ${!item.isActive ? 'activated' : 'deactivated'} successfully.`);
      fetchOpportunities();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (item: AgriOpportunityItem) => {
    const ok = await confirm({
      title: 'Delete Training Opportunity',
      message: `Are you sure you want to permanently delete "${item.positionTitleEn}" at "${item.instituteNameEn}"? This will also remove its curriculum modules and attached documents.`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!ok) return;

    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities/${item.id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to delete opportunity.');
      }

      showToast('Training opportunity deleted successfully.');
      fetchOpportunities();
      fetchFormOptions();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete opportunity.');
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilterSector('all');
    setFilterField('all');
    setFilterDistrict('all');
    setFilterNaita('all');
    setFilterStatus('all');
    setFilterApproval('all');
    setPage(1);
  };

  const activeCount = opportunities.filter((o) => o.isActive).length;
  const openSlotsSum = opportunities.reduce((acc, o) => acc + (o.openSlots || 0), 0);

  const tabs: { key: ActiveTab; label: string; icon: React.ReactNode; count: number; pending?: number }[] = [
    {
      key: 'opportunities',
      label: 'Training Opportunities',
      icon: <Briefcase size={14} />,
      count: totalItems,
      pending: pendingApprovalCount,
    },
    {
      key: 'applications',
      label: 'Applications',
      icon: <ClipboardList size={14} />,
      count: applicationsCount.total,
      pending: applicationsCount.pending,
    },
    { key: 'sectors', label: 'Sectors', icon: <Layers size={14} />, count: options.sectors.length },
    { key: 'fields', label: 'Fields', icon: <Sprout size={14} />, count: options.fields.length },
    { key: 'durations', label: 'Durations', icon: <Clock size={14} />, count: options.durations.length },
    { key: 'accommodations', label: 'Accommodations', icon: <Home size={14} />, count: options.accommodations.length },
    { key: 'qualifications', label: 'Qualifications', icon: <Award size={14} />, count: options.qualifications.length },
  ];

  const getTabIcon = (key: LookupTabKey) => {
    switch (key) {
      case 'sectors':
        return <Layers size={16} />;
      case 'fields':
        return <Sprout size={16} />;
      case 'durations':
        return <Clock size={16} />;
      case 'accommodations':
        return <Home size={16} />;
      case 'qualifications':
        return <Award size={16} />;
    }
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
              Agri Training Opportunities Management
            </h1>
            <p className="text-[11px] text-gray-500 font-medium">
              Manage agricultural training opportunities, NAITA approvals, curriculum modules, PDF brochures, and lookup tables.
            </p>
          </div>
        </div>

        {activeTab === 'opportunities' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                fetchOpportunities();
                fetchFormOptions();
              }}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200 transition cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-2xs transition"
            >
              <Plus size={15} />
              <span>Add Training Opportunity</span>
            </button>
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 border-b border-gray-200 bg-white px-2 pt-2 rounded-t-xl border-x overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                  : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-emerald-200/80 text-emerald-900' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {tab.count}
              </span>
              {tab.pending && tab.pending > 0 ? (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">
                  {tab.pending} new
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Main Tab: Opportunities */}
      {activeTab === 'opportunities' && (
        <div className="space-y-3">
          {/* Global Error & Success Banners */}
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
                Total Opportunities
              </span>
              <span className="text-xl font-bold text-gray-900 mt-0.5 block">{totalItems}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Active (Page)
              </span>
              <span className="text-xl font-bold text-emerald-700 mt-0.5 block">{activeCount}</span>
            </div>
            <div
              onClick={() => {
                setFilterApproval(filterApproval === 'PENDING' ? 'all' : 'PENDING');
                setPage(1);
              }}
              className={`bg-white p-3 rounded-xl border shadow-2xs cursor-pointer transition ${
                filterApproval === 'PENDING'
                  ? 'border-amber-400 ring-2 ring-amber-200'
                  : 'border-gray-200 hover:border-amber-300'
              }`}
              title="Click to filter pending user submissions"
            >
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Pending Approval
              </span>
              <span className="text-xl font-bold text-amber-600 mt-0.5 block">{pendingApprovalCount}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Open Slots (Page)
              </span>
              <span className="text-xl font-bold text-indigo-700 mt-0.5 block">{openSlotsSum}</span>
            </div>
          </div>

          {/* Search & Filter Bar */}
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
                placeholder="Search institute, title, address..."
                className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
              />
            </div>

            <select
              value={filterSector}
              onChange={(e) => {
                setFilterSector(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Sectors</option>
              {options.sectors.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameEn}
                </option>
              ))}
            </select>

            <select
              value={filterField}
              onChange={(e) => {
                setFilterField(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Fields</option>
              {options.fields.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nameEn}
                </option>
              ))}
            </select>

            <select
              value={filterDistrict}
              onChange={(e) => {
                setFilterDistrict(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Districts</option>
              {slDistricts.map((d) => (
                <option key={d.nameEn} value={d.nameEn}>
                  {d.nameEn} ({d.nameSi})
                </option>
              ))}
            </select>

            <select
              value={filterNaita}
              onChange={(e) => {
                setFilterNaita(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All NAITA</option>
              <option value="true">NAITA Approved</option>
              <option value="false">Non-NAITA</option>
            </select>

            <select
              value={filterApproval}
              onChange={(e) => {
                setFilterApproval(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Approvals</option>
              <option value="PENDING">Pending Approval</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            {(search ||
              filterSector !== 'all' ||
              filterField !== 'all' ||
              filterDistrict !== 'all' ||
              filterNaita !== 'all' ||
              filterApproval !== 'all' ||
              filterStatus !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer"
              >
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>

          {/* Ultra-Compact Data Table (Strictly compliant with AGENTS.md Rule 1) */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left border-collapse text-xs text-gray-700">
                <thead>
                  <tr className="bg-gray-50/90 border-b border-gray-200 text-gray-500 uppercase font-bold text-[11px] whitespace-nowrap">
                    <th className="px-3 py-2 w-9 text-center">#</th>
                    <th className="px-3 py-2">Opportunity &amp; Institute</th>
                    <th className="px-3 py-2">Sector / Field</th>
                    <th className="px-3 py-2">District / Duration</th>
                    <th className="px-3 py-2 text-center">Slots</th>
                    <th className="px-3 py-2">Stipend</th>
                    <th className="px-3 py-2">Deadline</th>
                    <th className="px-3 py-2 text-center">NAITA</th>
                    <th className="px-3 py-2 text-center">Approval</th>
                    <th className="px-3 py-2 text-center">Status</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {loading && opportunities.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="px-3 py-8 text-center text-gray-400">
                        <RefreshCw size={18} className="animate-spin mx-auto mb-1 text-emerald-600" />
                        <span>Loading training opportunities...</span>
                      </td>
                    </tr>
                  ) : opportunities.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="px-3 py-8 text-center text-gray-400">
                        No training opportunities found. Click &ldquo;Add Training Opportunity&rdquo; to create one.
                      </td>
                    </tr>
                  ) : (
                    opportunities.map((item, idx) => {
                      const rowNum = (page - 1) * pageSize + idx + 1;
                      const deadlineDate = item.applicationDeadline
                        ? new Date(item.applicationDeadline)
                        : null;
                      const isExpired = deadlineDate ? deadlineDate < new Date() : false;
                      const thumb = item.logoUrl || item.coverPhotoUrl;

                      return (
                        <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="px-3 py-1.5 text-center text-gray-400 font-mono text-[11px] whitespace-nowrap">
                            {rowNum}
                          </td>
                          <td className="px-3 py-1.5 max-w-[260px]">
                            <div className="flex items-center gap-2 min-w-0">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={item.instituteNameEn}
                                  className="w-7 h-7 rounded object-cover border border-gray-200 shrink-0 bg-white"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded border border-gray-200 bg-gray-50 text-gray-400 flex items-center justify-center shrink-0">
                                  <ImageIcon size={13} />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div
                                  className="font-semibold text-gray-900 truncate text-xs"
                                  title={`${item.positionTitleEn} — ${item.instituteNameEn}`}
                                >
                                  {item.positionTitleEn}
                                </div>
                                <div
                                  className="text-[10px] text-gray-400 font-mono truncate"
                                  title={`${item.instituteNameEn} (${item.slug})`}
                                >
                                  {item.instituteNameEn} · {item.slug}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-1.5 max-w-[160px]">
                            <div className="truncate font-medium text-gray-800" title={item.sector?.nameEn}>
                              {item.sector?.nameEn || '—'}
                            </div>
                            <div className="text-[10px] text-gray-400 truncate" title={item.field?.nameEn}>
                              {item.field?.nameEn || '—'}
                            </div>
                          </td>
                          <td className="px-3 py-1.5 max-w-[140px]">
                            <div className="truncate font-medium text-gray-800">
                              {item.districtEn || '—'}
                            </div>
                            <div className="text-[10px] text-gray-400 truncate">
                              {item.duration?.nameEn || '—'}
                            </div>
                          </td>
                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            <span className="font-semibold text-gray-900">
                              {item.openSlots}/{item.totalSlots}
                            </span>
                          </td>
                          <td className="px-3 py-1.5 whitespace-nowrap">
                            {item.stipend ? (
                              <span className="font-semibold text-emerald-700">
                                Rs. {Number(item.stipend).toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-gray-400">—</span>
                            )}
                          </td>
                          <td className="px-3 py-1.5 whitespace-nowrap">
                            <span className={isExpired ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                              {deadlineDate
                                ? deadlineDate.toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })
                                : '—'}
                            </span>
                          </td>
                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            {item.isNaitaApproved ? (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-700 border border-blue-200/70">
                                <ShieldCheck size={10} /> Yes
                              </span>
                            ) : (
                              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-500">
                                No
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            {(() => {
                              const st = item.approvalStatus || 'APPROVED';
                              return (
                                <span
                                  className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                    st === 'APPROVED'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                                      : st === 'REJECTED'
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                                      : 'bg-amber-50 text-amber-700 border border-amber-200/80'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      st === 'APPROVED'
                                        ? 'bg-emerald-500'
                                        : st === 'REJECTED'
                                        ? 'bg-rose-500'
                                        : 'bg-amber-500'
                                    }`}
                                  />
                                  {st}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(item)}
                              className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold cursor-pointer transition ${
                                item.isActive
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100'
                                  : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200'
                              }`}
                              title="Click to toggle status"
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  item.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                                }`}
                              />
                              {item.isActive ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td className="px-3 py-1.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {(item.approvalStatus || 'APPROVED') !== 'APPROVED' && (
                                <button
                                  type="button"
                                  onClick={() => handleApprovalChange(item, 'APPROVED')}
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                  title="Approve Opportunity"
                                >
                                  <CheckCircle2 size={14} />
                                </button>
                              )}
                              {(item.approvalStatus || 'APPROVED') === 'PENDING' && (
                                <button
                                  type="button"
                                  onClick={() => handleApprovalChange(item, 'REJECTED')}
                                  className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors cursor-pointer"
                                  title="Reject Opportunity"
                                >
                                  <XCircle size={14} />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setViewingItem(item)}
                                className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                                title="View Details"
                              >
                                <Eye size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingItem(item);
                                  setIsFormOpen(true);
                                }}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                                title="Edit Opportunity"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                title="Delete Opportunity"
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
        </div>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <AgriOpportunityApplicationsTab
          opportunities={opportunities}
          onStatsSync={setApplicationsCount}
          onApplicationMutated={fetchOpportunities}
        />
      )}

      {/* Lookup Master Data Tabs (Reusable Ultra-Compact Table + Popup) */}
      {activeTab !== 'opportunities' && activeTab !== 'applications' && (
        <AgriOpportunityMasterDataTable
          key={activeTab}
          config={LOOKUP_CONFIGS[activeTab]}
          icon={getTabIcon(activeTab)}
          onDataChanged={fetchFormOptions}
        />
      )}

      {/* Separate Create / Edit Popup Modal */}
      <AgriOpportunityFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        options={options}
        onClose={() => setIsFormOpen(false)}
        onSaved={(msg) => {
          showToast(msg);
          fetchOpportunities();
          fetchFormOptions();
        }}
        onOptionsChanged={fetchFormOptions}
      />

      {/* Separate View Details Popup Modal */}
      <AgriOpportunityViewModal
        item={viewingItem}
        onClose={() => setViewingItem(null)}
        onEdit={(item) => {
          setEditingItem(item);
          setIsFormOpen(true);
        }}
        onApprovalChange={handleApprovalChange}
      />
    </div>
  );
}
