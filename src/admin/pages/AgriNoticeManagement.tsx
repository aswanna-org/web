import { useState, useEffect, useCallback } from 'react';
import {
  Megaphone,
  Layers,
  Landmark,
  Building2,
  FileType2,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  X,
  Image as ImageIcon,
  FileText,
} from 'lucide-react';
import Pagination from '../../components/admin/Pagination';
import { useConfirm } from '../components/ConfirmDialog';
import AgriNoticeFormModal from '../components/agriNotice/AgriNoticeFormModal';
import AgriNoticeViewModal from '../components/agriNotice/AgriNoticeViewModal';
import AgriNoticeMasterDataTable from '../components/agriNotice/AgriNoticeMasterDataTable';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  NOTICE_LOOKUP_CONFIGS,
  type AgriNoticeItem,
  type AgriNoticeFormOptions,
  type NoticeLookupTabKey,
} from '../components/agriNotice/types';

type ActiveTab = 'notices' | NoticeLookupTabKey;

const DEFAULT_OPTIONS: AgriNoticeFormOptions = {
  categories: [],
  departments: [],
  institutions: [],
  documentTypes: [],
};

export default function AgriNoticeManagement() {
  const { confirm } = useConfirm();
  const [activeTab, setActiveTab] = useState<ActiveTab>('notices');

  const [notices, setNotices] = useState<AgriNoticeItem[]>([]);
  const [options, setOptions] = useState<AgriNoticeFormOptions>(DEFAULT_OPTIONS);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterInstitution, setFilterInstitution] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterExpiry, setFilterExpiry] = useState<'all' | 'activeWindow'>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 15;

  // Separate Popup Modals State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AgriNoticeItem | null>(null);
  const [viewingItem, setViewingItem] = useState<AgriNoticeItem | null>(null);

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const fetchFormOptions = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/agri-notices/form-options`, {
        headers: getAdminAuthHeaders(),
      });
      if (!res.ok) return;
      const json = await res.json();
      const data = json.data || json;
      setOptions({
        categories: Array.isArray(data.categories) ? data.categories : [],
        departments: Array.isArray(data.departments) ? data.departments : [],
        institutions: Array.isArray(data.institutions) ? data.institutions : [],
        documentTypes: Array.isArray(data.documentTypes) ? data.documentTypes : [],
      });
    } catch (err) {
      console.error('Failed to load agri notice form options:', err);
    }
  }, []);

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
      });

      if (search.trim()) params.append('search', search.trim());
      if (filterCategory !== 'all') params.append('categoryId', filterCategory);
      if (filterDepartment !== 'all') params.append('departmentId', filterDepartment);
      if (filterInstitution !== 'all') params.append('institutionId', filterInstitution);
      if (filterStatus !== 'all') params.append('activeOnly', filterStatus);
      params.append('includeExpired', filterExpiry === 'activeWindow' ? 'false' : 'true');

      const res = await fetch(`${API_BASE_URL}/agri-notices?${params.toString()}`, {
        headers: getAdminAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load agri notices.');
      }

      const list = json.data || json.items || [];
      setNotices(Array.isArray(list) ? list : []);
      setTotalPages(json.pagination?.totalPages || json.meta?.totalPages || 1);
      setTotalItems(json.pagination?.total ?? json.meta?.total ?? list.length ?? 0);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch agri notices.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, filterCategory, filterDepartment, filterInstitution, filterStatus, filterExpiry]);

  useEffect(() => {
    fetchFormOptions();
  }, [fetchFormOptions]);

  useEffect(() => {
    if (activeTab === 'notices') {
      fetchNotices();
    }
  }, [activeTab, fetchNotices]);

  const handleToggleStatus = async (item: AgriNoticeItem) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-notices/${item.id}/toggle-status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update notice status.');
      }

      showToast(`Notice ${!item.isActive ? 'activated' : 'deactivated'} successfully.`);
      fetchNotices();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update notice status.');
    }
  };

  const handleDelete = async (item: AgriNoticeItem) => {
    const ok = await confirm({
      title: 'Delete Agri Notice',
      message: `Are you sure you want to permanently delete "${item.title}" (Ref: ${item.refNo})? This will also remove its attached documents.`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!ok) return;

    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/agri-notices/${item.id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to delete notice.');
      }

      showToast('Agri notice deleted successfully.');
      fetchNotices();
      fetchFormOptions();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete notice.');
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilterCategory('all');
    setFilterDepartment('all');
    setFilterInstitution('all');
    setFilterStatus('all');
    setFilterExpiry('all');
    setPage(1);
  };

  const now = new Date();
  const activeCount = notices.filter((n) => n.isActive).length;
  const expiredCount = notices.filter(
    (n) => n.autoRemoveDate && new Date(n.autoRemoveDate) < now
  ).length;
  const totalDocsCount = notices.reduce((acc, n) => acc + (n.documents?.length || 0), 0);

  const tabs: { key: ActiveTab; label: string; icon: React.ReactNode; count: number }[] = [
    {
      key: 'notices',
      label: 'Agri Notices',
      icon: <Megaphone size={14} />,
      count: totalItems,
    },
    {
      key: 'categories',
      label: 'Notice Categories',
      icon: <Layers size={14} />,
      count: options.categories.length,
    },
    {
      key: 'departments',
      label: 'Departments',
      icon: <Landmark size={14} />,
      count: options.departments.length,
    },
    {
      key: 'institutions',
      label: 'Institutions',
      icon: <Building2 size={14} />,
      count: options.institutions.length,
    },
    {
      key: 'documentTypes',
      label: 'Document Types',
      icon: <FileType2 size={14} />,
      count: options.documentTypes.length,
    },
  ];

  const getTabIcon = (key: NoticeLookupTabKey) => {
    switch (key) {
      case 'categories':
        return <Layers size={16} />;
      case 'departments':
        return <Landmark size={16} />;
      case 'institutions':
        return <Building2 size={16} />;
      case 'documentTypes':
        return <FileType2 size={16} />;
    }
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
              Agri Notices &amp; Tenders Management
            </h1>
            <p className="text-[11px] text-gray-500 font-medium">
              Manage official agricultural notices, tenders, deadlines, downloadable documents, categories, and document types.
            </p>
          </div>
        </div>

        {activeTab === 'notices' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                fetchNotices();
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
              <span>Add Agri Notice</span>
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
            </button>
          );
        })}
      </div>

      {/* Main Tab: Notices */}
      {activeTab === 'notices' && (
        <div className="space-y-3">
          {/* Global Error & Success Banners */}
          {errorMsg && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              <div className="flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="p-0.5 hover:bg-red-100 rounded cursor-pointer"
              >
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
              <button
                type="button"
                onClick={() => setSuccessMsg(null)}
                className="p-0.5 hover:bg-emerald-100 rounded cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Total Notices
              </span>
              <span className="text-xl font-bold text-gray-900 mt-0.5 block">{totalItems}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Active (Page)
              </span>
              <span className="text-xl font-bold text-emerald-700 mt-0.5 block">{activeCount}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Expired (Page)
              </span>
              <span className="text-xl font-bold text-amber-600 mt-0.5 block">{expiredCount}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Attached Docs (Page)
              </span>
              <span className="text-xl font-bold text-indigo-700 mt-0.5 block">{totalDocsCount}</span>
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
                placeholder="Search ref no, title, ministry, institution..."
                className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Categories</option>
              {options.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nameEn || cat.name}
                  {cat.nameSi ? ` (${cat.nameSi})` : ''}
                </option>
              ))}
            </select>

            <select
              value={filterDepartment}
              onChange={(e) => {
                setFilterDepartment(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Departments</option>
              {options.departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.nameEn || dept.name}
                  {dept.nameSi ? ` (${dept.nameSi})` : ''}
                </option>
              ))}
            </select>

            <select
              value={filterInstitution}
              onChange={(e) => {
                setFilterInstitution(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">All Institutions</option>
              {options.institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.nameEn || inst.name}
                  {inst.nameSi ? ` (${inst.nameSi})` : ''}
                </option>
              ))}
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

            <select
              value={filterExpiry}
              onChange={(e) => {
                setFilterExpiry(e.target.value as 'all' | 'activeWindow');
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none"
            >
              <option value="all">Include Expired</option>
              <option value="activeWindow">Open / Not Expired Only</option>
            </select>

            {(search ||
              filterCategory !== 'all' ||
              filterDepartment !== 'all' ||
              filterInstitution !== 'all' ||
              filterStatus !== 'all' ||
              filterExpiry !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer"
              >
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>

          {/* Ultra-Compact Data Table (AGENTS.md Rule 1) */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1020px] text-left border-collapse text-xs text-gray-700">
                <thead>
                  <tr className="bg-gray-50/90 border-b border-gray-200 text-gray-500 uppercase font-bold text-[11px] whitespace-nowrap">
                    <th className="px-3 py-2 w-9 text-center">#</th>
                    <th className="px-3 py-2">Notice &amp; Ref No</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Ministry / Institution</th>
                    <th className="px-3 py-2">Region</th>
                    <th className="px-3 py-2">Auto-Remove / Closing</th>
                    <th className="px-3 py-2 text-center">Docs</th>
                    <th className="px-3 py-2">Posted By</th>
                    <th className="px-3 py-2 text-center">Status</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {loading && notices.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-3 py-8 text-center text-gray-400">
                        <RefreshCw size={18} className="animate-spin mx-auto mb-1 text-emerald-600" />
                        <span>Loading agri notices...</span>
                      </td>
                    </tr>
                  ) : notices.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-3 py-8 text-center text-gray-400">
                        No agri notices found. Click &ldquo;Add Agri Notice&rdquo; to create one.
                      </td>
                    </tr>
                  ) : (
                    notices.map((item, idx) => {
                      const rowNum = (page - 1) * pageSize + idx + 1;
                      const removeDate = item.autoRemoveDate ? new Date(item.autoRemoveDate) : null;
                      const isExpired = removeDate ? removeDate < now : false;

                      const primaryTitle = item.titleEn || item.title || item.titleSi || 'Untitled Notice';
                      const secondarySub = [item.refNo, item.titleSi && item.titleSi !== primaryTitle ? item.titleSi : '']
                        .filter(Boolean)
                        .join(' • ');
                      const categoryLabel =
                        item.category?.nameEn || item.category?.name || item.category?.nameSi || '—';
                      const ministryLabel =
                        item.department?.nameEn ||
                        item.department?.name ||
                        item.ministryEn ||
                        item.ministry ||
                        item.ministrySi ||
                        '—';
                      const institutionLabel =
                        item.institution?.nameEn ||
                        item.institution?.name ||
                        item.issuingInstitutionEn ||
                        item.issuingInstitution ||
                        item.issuingInstitutionSi ||
                        '—';
                      const regionLabel =
                        item.regionOrDistrictEn ||
                        item.regionOrDistrict ||
                        item.regionOrDistrictSi ||
                        'Island-wide';

                      return (
                        <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="px-3 py-1.5 text-center text-gray-400 font-mono text-[11px] whitespace-nowrap">
                            {rowNum}
                          </td>

                          <td className="px-3 py-1.5 max-w-[260px]">
                            <div className="flex items-center gap-2 min-w-0">
                              {item.noticeImageUrl ? (
                                <img
                                  src={item.noticeImageUrl}
                                  alt={primaryTitle}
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
                                  title={`${primaryTitle}${item.titleSi ? ` / ${item.titleSi}` : ''}`}
                                >
                                  {primaryTitle}
                                </div>
                                <div
                                  className="text-[10px] text-gray-400 font-mono truncate"
                                  title={`${secondarySub || item.slug}`}
                                >
                                  {secondarySub || item.slug}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-1.5 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                              {categoryLabel}
                            </span>
                          </td>

                          <td className="px-3 py-1.5 max-w-[220px]">
                            <div
                              className="font-semibold text-gray-800 truncate text-xs"
                              title={ministryLabel}
                            >
                              {ministryLabel}
                            </div>
                            <div
                              className="text-[10px] text-gray-400 truncate"
                              title={institutionLabel}
                            >
                              {institutionLabel}
                            </div>
                          </td>

                          <td className="px-3 py-1.5 whitespace-nowrap text-xs text-gray-600 max-w-[120px] truncate">
                            {regionLabel}
                          </td>

                          <td className="px-3 py-1.5 whitespace-nowrap">
                            <div
                              className={`font-semibold text-xs ${
                                isExpired ? 'text-red-600' : 'text-gray-800'
                              }`}
                            >
                              {removeDate ? removeDate.toLocaleDateString() : '—'}
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">
                              {item.closingTime || '—'}
                              {isExpired ? ' (Exp)' : ''}
                            </div>
                          </td>

                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                              <FileText size={10} />
                              {item.documents?.length || 0}
                            </span>
                          </td>

                          <td className="px-3 py-1.5 max-w-[130px] whitespace-nowrap">
                            <div
                              className="font-medium text-gray-700 truncate text-xs"
                              title={item.user?.email || item.user?.name || ''}
                            >
                              {item.user?.name || '—'}
                            </div>
                          </td>

                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(item)}
                              className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold cursor-pointer transition ${
                                item.isActive
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200'
                              }`}
                              title="Click to toggle active status"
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
                            <div className="inline-flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => setViewingItem(item)}
                                className="p-1 text-gray-600 hover:text-emerald-700 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                                title="View Notice Details"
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
                                title="Edit Notice"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                title="Delete Notice"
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
              <div className="border-t border-gray-100 px-3 py-2 bg-gray-50/40">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={(p) => setPage(p)}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Master Data Tabs: Notice Categories & Document Types */}
      {activeTab !== 'notices' && (
        <AgriNoticeMasterDataTable
          key={activeTab}
          config={NOTICE_LOOKUP_CONFIGS[activeTab]}
          icon={getTabIcon(activeTab)}
          onDataChanged={() => {
            fetchFormOptions();
          }}
        />
      )}

      {/* Separate Create / Edit Popup Modal */}
      <AgriNoticeFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        editingItem={editingItem}
        options={options}
        onSuccess={(msg) => {
          showToast(msg);
          fetchNotices();
          fetchFormOptions();
        }}
      />

      {/* Separate Detail View Popup Modal */}
      <AgriNoticeViewModal
        item={viewingItem}
        onClose={() => setViewingItem(null)}
        onEdit={(item) => {
          setEditingItem(item);
          setIsFormOpen(true);
        }}
      />
    </div>
  );
}
