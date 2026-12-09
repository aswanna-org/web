import { useState, useEffect, useCallback } from 'react';
import {
  Landmark,
  Layers,
  Users,
  GitBranch,
  FileText,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  X,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Paperclip,
  Coins,
} from 'lucide-react';
import Pagination from '../../components/common/Pagination';
import { useConfirm } from '../components/ConfirmDialog';
import SEO from '../../components/common/SEO';
import { loanService } from '../../services/loan.service';
import LoanTaxonomyTabs from '../components/loan/LoanTaxonomyTabs';
import LoanTaxonomyModal from '../components/loan/LoanTaxonomyModal';
import LoanAttachmentsModal from '../components/loan/LoanAttachmentsModal';
import LoanViewModal from '../components/loan/LoanViewModal';
import LoanFormModal from '../components/loan/LoanFormModal';
import type {
  Loan,
  LoanLookups,
  LoanTaxonomyItem,
  LoanTaxonomyType,
  LoanViewTab,
} from '../components/loan/types';

const EMPTY_LOOKUPS: LoanLookups = {
  sectors: [],
  beneficiaries: [],
  mainBranches: [],
  subCategories: [],
  pdfTypes: [],
};

export default function LoanManagement() {
  const { confirm } = useConfirm();
  const [activeTab, setActiveTab] = useState<LoanViewTab>('loans');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Data Lists
  const [loans, setLoans] = useState<Loan[]>([]);
  const [lookups, setLookups] = useState<LoanLookups>(EMPTY_LOOKUPS);

  // Loan Filters & Pagination
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [beneficiaryFilter, setBeneficiaryFilter] = useState('all');
  const [mainBranchFilter, setMainBranchFilter] = useState('all');
  const [ongoingFilter, setOngoingFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal Triggers
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [viewingLoan, setViewingLoan] = useState<Loan | null>(null);
  const [attachmentLoan, setAttachmentLoan] = useState<Loan | null>(null);
  const [taxonomyModal, setTaxonomyModal] = useState<{
    type: LoanTaxonomyType;
    item: LoanTaxonomyItem | null;
  } | null>(null);
  const [lookupsReloadKey, setLookupsReloadKey] = useState(0);
  const [loansReloadKey, setLoansReloadKey] = useState(0);

  // Auto-hide alerts
  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(''), 4000);
    return () => clearTimeout(timer);
  }, [successMsg]);

  useEffect(() => {
    if (!errorMsg) return;
    const timer = setTimeout(() => setErrorMsg(''), 6000);
    return () => clearTimeout(timer);
  }, [errorMsg]);

  const refreshLookups = useCallback(() => setLookupsReloadKey((k) => k + 1), []);
  const refreshLoans = useCallback(() => setLoansReloadKey((k) => k + 1), []);

  // Load lookups on mount and whenever refreshed
  useEffect(() => {
    const controller = new AbortController();
    loanService
      .getLookups(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setLookups(data);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        console.error('Failed to fetch loan taxonomy:', err);
      });
    return () => controller.abort();
  }, [lookupsReloadKey]);

  // Fetch loans when filters, page, or refresh key change
  useEffect(() => {
    if (activeTab !== 'loans') return;
    const controller = new AbortController();
    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (!cancelled) setIsLoading(true);
        return loanService.getLoans({
          page: currentPage,
          limit: 15,
          search,
          sectorId: sectorFilter,
          targetBeneficiaryId: beneficiaryFilter,
          mainBranchId: mainBranchFilter,
          isOngoing: ongoingFilter,
          signal: controller.signal,
        });
      })
      .then((result) => {
        if (!cancelled) {
          setLoans(result.items);
          setTotalPages(result.pagination.totalPages);
          setTotalCount(result.pagination.total);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Error loading loan schemes');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    activeTab,
    currentPage,
    search,
    sectorFilter,
    beneficiaryFilter,
    mainBranchFilter,
    ongoingFilter,
    loansReloadKey,
  ]);

  const handleOpenCreateLoan = () => {
    setEditingLoan(null);
    setShowLoanModal(true);
  };

  const handleOpenEditLoan = (loan: Loan) => {
    setEditingLoan(loan);
    setShowLoanModal(true);
  };

  const handleLoanUpdated = useCallback((updatedLoan: Loan) => {
    setLoans((prev) => prev.map((l) => (l.id === updatedLoan.id ? updatedLoan : l)));
    setAttachmentLoan((prev) => (prev && prev.id === updatedLoan.id ? updatedLoan : prev));
    setEditingLoan((prev) => (prev && prev.id === updatedLoan.id ? updatedLoan : prev));
  }, []);

  const handleToggleStatus = async (loan: Loan) => {
    try {
      await loanService.toggleLoanStatus(loan.id);
      setLoans((prev) =>
        prev.map((l) => (l.id === loan.id ? { ...l, isActive: !l.isActive } : l))
      );
      setSuccessMsg(`Status updated for ${loan.programNameEn || loan.programNameSi}`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error updating status');
    }
  };

  const handleDeleteLoan = async (loan: Loan) => {
    const confirmed = await confirm({
      title: 'Delete Loan Scheme?',
      message: `Are you sure you want to permanently delete "${loan.programNameEn || loan.programNameSi}"? All attached PDFs will also be deleted.`,
      confirmText: 'Delete Loan',
      type: 'danger',
    });
    if (!confirmed) return;

    try {
      await loanService.deleteLoan(loan.id);
      setSuccessMsg('Loan scheme deleted successfully');
      refreshLoans();
      refreshLookups();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error deleting loan scheme');
    }
  };

  const handleDeleteTaxonomy = async (type: LoanTaxonomyType, item: LoanTaxonomyItem) => {
    const confirmed = await confirm({
      title: 'Delete Category / Record?',
      message: `Are you sure you want to delete "${item.nameEn}" (${item.nameSi})?`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!confirmed) return;

    try {
      await loanService.deleteTaxonomy(type, item.id);
      setSuccessMsg('Record deleted successfully');
      refreshLookups();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error deleting record');
    }
  };

  const { sectors, beneficiaries, mainBranches, subCategories, pdfTypes } = lookups;

  return (
    <div className="space-y-4">
      <SEO title="Loan Schemes Management | Aswanna Admin" noindex={true} />

      {/* ── ALERTS ── */}
      {successMsg && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs shadow-xs animate-in fade-in">
          <CheckCircle size={15} className="text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-xs shadow-xs animate-in fade-in">
          <AlertCircle size={15} className="text-rose-600 shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* ── TOP HEADER & ACTIONS ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Landmark size={18} />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
              Agricultural Loan Schemes
            </h1>
            <p className="text-[11px] text-gray-500 font-medium">
              Manage bank loans, interest concessions, grants, and credit facilities
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'loans' && (
            <button
              type="button"
              onClick={handleOpenCreateLoan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#006837] hover:bg-[#00532c] text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Plus size={14} />
              <span>Add Loan Scheme</span>
            </button>
          )}
          {activeTab === 'sectors' && (
            <button
              type="button"
              onClick={() => setTaxonomyModal({ type: 'sector', item: null })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#006837] hover:bg-[#00532c] text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Plus size={14} />
              <span>Add Sector</span>
            </button>
          )}
          {activeTab === 'beneficiaries' && (
            <button
              type="button"
              onClick={() => setTaxonomyModal({ type: 'beneficiary', item: null })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#006837] hover:bg-[#00532c] text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Plus size={14} />
              <span>Add Target Beneficiary</span>
            </button>
          )}
          {activeTab === 'branches' && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTaxonomyModal({ type: 'branch', item: null })}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#006837] hover:bg-[#00532c] text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                <Plus size={13} />
                <span>New Main Branch</span>
              </button>
              <button
                type="button"
                onClick={() => setTaxonomyModal({ type: 'subCategory', item: null })}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-900 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                <Plus size={13} />
                <span>New Sub Category</span>
              </button>
            </div>
          )}
          {activeTab === 'pdfTypes' && (
            <button
              type="button"
              onClick={() => setTaxonomyModal({ type: 'pdfType', item: null })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#006837] hover:bg-[#00532c] text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Plus size={14} />
              <span>Add PDF Type</span>
            </button>
          )}
        </div>
      </div>

      {/* ── NAVIGATION TABS ── */}
      <div className="flex items-center gap-1 border-b border-gray-200 bg-white px-2 py-1 rounded-lg text-xs overflow-x-auto hide-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('loans')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
            activeTab === 'loans'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Landmark size={14} />
          <span>Loan Schemes</span>
          <span className="ml-1 text-[10px] px-1.5 py-0.2 bg-gray-200/80 rounded-full font-mono text-gray-700">
            {totalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sectors')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
            activeTab === 'sectors'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Layers size={14} />
          <span>Sectors</span>
          <span className="ml-1 text-[10px] px-1.5 py-0.2 bg-gray-200/80 rounded-full font-mono text-gray-700">
            {sectors.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('beneficiaries')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
            activeTab === 'beneficiaries'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users size={14} />
          <span>Target Beneficiaries</span>
          <span className="ml-1 text-[10px] px-1.5 py-0.2 bg-gray-200/80 rounded-full font-mono text-gray-700">
            {beneficiaries.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('branches')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
            activeTab === 'branches'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <GitBranch size={14} />
          <span>Branches & Sub Categories</span>
          <span className="ml-1 text-[10px] px-1.5 py-0.2 bg-gray-200/80 rounded-full font-mono text-gray-700">
            {mainBranches.length} / {subCategories.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pdfTypes')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
            activeTab === 'pdfTypes'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <FileText size={14} />
          <span>PDF Doc Types</span>
          <span className="ml-1 text-[10px] px-1.5 py-0.2 bg-gray-200/80 rounded-full font-mono text-gray-700">
            {pdfTypes.length}
          </span>
        </button>
      </div>

      {/* ── TAB 1: LOAN SCHEMES (MAIN ULTRA-COMPACT TABLE) ── */}
      {activeTab === 'loans' ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
          {/* Filter Bar */}
          <div className="p-3 border-b border-gray-200 bg-gray-50/50 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="relative flex-1 min-w-[220px] max-w-xs">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search program, bank, or limit..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-8 pr-3 py-1 bg-white border border-gray-200 rounded-md text-xs text-gray-800 focus:outline-emerald-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sectorFilter}
                onChange={(e) => {
                  setSectorFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-2 py-1 bg-white border border-gray-200 rounded-md text-xs text-gray-700 focus:outline-emerald-500 cursor-pointer"
              >
                <option value="all">All Sectors</option>
                {sectors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameEn}
                  </option>
                ))}
              </select>

              <select
                value={beneficiaryFilter}
                onChange={(e) => {
                  setBeneficiaryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-2 py-1 bg-white border border-gray-200 rounded-md text-xs text-gray-700 focus:outline-emerald-500 cursor-pointer"
              >
                <option value="all">All Beneficiaries</option>
                {beneficiaries.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nameEn}
                  </option>
                ))}
              </select>

              <select
                value={mainBranchFilter}
                onChange={(e) => {
                  setMainBranchFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-2 py-1 bg-white border border-gray-200 rounded-md text-xs text-gray-700 focus:outline-emerald-500 cursor-pointer"
              >
                <option value="all">All Branches</option>
                {mainBranches.map((mb) => (
                  <option key={mb.id} value={mb.id}>
                    {mb.nameEn}
                  </option>
                ))}
              </select>

              <select
                value={ongoingFilter}
                onChange={(e) => {
                  setOngoingFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-2 py-1 bg-white border border-gray-200 rounded-md text-xs text-gray-700 focus:outline-emerald-500 cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="true">Ongoing</option>
                <option value="false">Has Deadline</option>
              </select>

              {(search ||
                sectorFilter !== 'all' ||
                beneficiaryFilter !== 'all' ||
                mainBranchFilter !== 'all' ||
                ongoingFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSectorFilter('all');
                    setBeneficiaryFilter('all');
                    setMainBranchFilter('all');
                    setOngoingFilter('all');
                    setCurrentPage(1);
                  }}
                  className="p-1 text-gray-500 hover:text-emerald-700 hover:bg-gray-100 rounded cursor-pointer"
                  title="Reset filters"
                >
                  <RotateCcw size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Table Container - Ultra-Compact Body */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-700 border-collapse">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Scheme / Program
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Institution / Authority
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Sector & Beneficiary
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Max Amount & Rate
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Docs
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Status
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-gray-400">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                        <span>Loading loan schemes...</span>
                      </div>
                    </td>
                  </tr>
                ) : loans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-gray-400">
                      No loan schemes found matching criteria.
                    </td>
                  </tr>
                ) : (
                  loans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-emerald-50/30 transition-colors">
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="flex items-center gap-2 max-w-[280px]">
                          {loan.logoBadgeUrl ? (
                            <img
                              src={loan.logoBadgeUrl}
                              alt=""
                              className="w-7 h-7 rounded object-cover border border-gray-200 shrink-0"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                              <Coins size={14} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div
                              className="font-semibold text-gray-900 truncate text-xs"
                              title={loan.programNameEn || loan.programNameSi}
                            >
                              {loan.programNameSi}
                            </div>
                            <div
                              className="text-[10px] text-gray-400 font-mono truncate"
                              title={loan.slug}
                            >
                              {loan.programNameEn || loan.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="max-w-[200px]">
                          <div
                            className="font-semibold text-gray-800 truncate text-xs"
                            title={loan.institutionName}
                          >
                            {loan.institutionName}
                          </div>
                          {loan.ministryOrParentOrg && (
                            <div
                              className="text-[10px] text-gray-400 truncate"
                              title={loan.ministryOrParentOrg}
                            >
                              {loan.ministryOrParentOrg}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="flex flex-col gap-0.5 max-w-[160px]">
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 truncate inline-block">
                            {loan.sector?.nameEn || 'Sector'}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700 truncate inline-block">
                            {loan.targetBeneficiary?.nameEn || 'Beneficiary'}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div>
                          <div className="font-semibold text-gray-900 text-xs font-mono">
                            {loan.maxLoanAmount || 'N/A'}
                          </div>
                          <div className="text-[10px] text-emerald-700 font-medium">
                            {loan.annualInterestRate
                              ? `Rate: ${loan.annualInterestRate}`
                              : loan.repaymentPeriod
                              ? `Period: ${loan.repaymentPeriod}`
                              : '—'}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setAttachmentLoan(loan)}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 cursor-pointer"
                          title="Click to view/add attachments"
                        >
                          <Paperclip size={11} />
                          <span>{loan.pdfAttachments?.length || 0} PDFs</span>
                        </button>
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(loan)}
                            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                              loan.isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                loan.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                              }`}
                            />
                            {loan.isActive ? 'Active' : 'Draft'}
                          </button>
                          {loan.isOngoing ? (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-full font-medium bg-amber-50 text-amber-800 border border-amber-200">
                              Ongoing
                            </span>
                          ) : loan.closingDate ? (
                            <span className="text-[10px] text-gray-400 font-mono">
                              Till {new Date(loan.closingDate).toLocaleDateString()}
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingLoan(loan)}
                            className="p-1 hover:bg-gray-100 text-gray-600 rounded transition-colors cursor-pointer"
                            title="View details"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditLoan(loan)}
                            className="p-1 hover:bg-emerald-50 text-emerald-700 rounded transition-colors cursor-pointer"
                            title="Edit loan"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLoan(loan)}
                            className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                            title="Delete loan"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="p-3 border-t border-gray-200 flex justify-end">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(p) => setCurrentPage(p)}
              />
            </div>
          )}
        </div>
      ) : (
        <LoanTaxonomyTabs
          activeTab={activeTab}
          lookups={lookups}
          onEdit={(type, item) => setTaxonomyModal({ type, item })}
          onDelete={handleDeleteTaxonomy}
        />
      )}

      {/* ── MODALS ── */}
      {showLoanModal && (
        <LoanFormModal
          key={editingLoan?.id || 'create-loan'}
          editingLoan={editingLoan}
          lookups={lookups}
          onClose={() => setShowLoanModal(false)}
          onSaved={(msg) => {
            setSuccessMsg(msg);
            refreshLoans();
            refreshLookups();
          }}
          onLoanUpdated={handleLoanUpdated}
          onSuccess={setSuccessMsg}
          onError={setErrorMsg}
        />
      )}

      {attachmentLoan && (
        <LoanAttachmentsModal
          key={attachmentLoan.id}
          loan={attachmentLoan}
          pdfTypes={pdfTypes}
          onClose={() => setAttachmentLoan(null)}
          onLoanUpdated={handleLoanUpdated}
          onSuccess={setSuccessMsg}
          onError={setErrorMsg}
        />
      )}

      {viewingLoan && (
        <LoanViewModal
          loan={viewingLoan}
          onClose={() => setViewingLoan(null)}
          onEdit={handleOpenEditLoan}
        />
      )}

      {taxonomyModal && (
        <LoanTaxonomyModal
          key={`${taxonomyModal.type}-${taxonomyModal.item?.id || 'new'}`}
          modalType={taxonomyModal.type}
          editingItem={taxonomyModal.item}
          mainBranches={mainBranches}
          onClose={() => setTaxonomyModal(null)}
          onSaved={(msg) => {
            setSuccessMsg(msg);
            refreshLookups();
          }}
          onError={setErrorMsg}
        />
      )}
    </div>
  );
}
