import { useState, useEffect, useCallback } from 'react';
import type React from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useConfirm } from '../ConfirmDialog';
import AgriOpportunityLookupModal from './AgriOpportunityLookupModal';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  type AgriOpportunityLookupItem,
  type LookupConfig,
} from './types';

interface AgriOpportunityMasterDataTableProps {
  config: LookupConfig;
  icon: React.ReactNode;
  onDataChanged?: () => void;
}

export default function AgriOpportunityMasterDataTable({
  config,
  icon,
  onDataChanged,
}: AgriOpportunityMasterDataTableProps) {
  const { confirm } = useConfirm();
  const [items, setItems] = useState<AgriOpportunityLookupItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AgriOpportunityLookupItem | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      const query = params.toString() ? `?${params.toString()}` : '';

      const res = await fetch(`${API_BASE_URL}/${config.endpoint}${query}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `Failed to load ${config.pluralLabel}.`);
      }

      const list = json.data || json.items || [];
      setItems(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setErrorMsg(err.message || `Failed to fetch ${config.pluralLabel}.`);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, config.pluralLabel, search]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleDelete = async (item: AgriOpportunityLookupItem) => {
    const ok = await confirm({
      title: `Delete ${config.singularLabel}`,
      message: `Are you sure you want to delete "${item.nameEn}" (${item.nameSi})?`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!ok) return;

    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/${config.endpoint}/${item.id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `Failed to delete ${config.singularLabel}.`);
      }

      showToast(`${config.singularLabel} deleted successfully.`);
      fetchItems();
      onDataChanged?.();
    } catch (err: any) {
      setErrorMsg(err.message || `Failed to delete ${config.singularLabel}.`);
    }
  };

  return (
    <div className="space-y-3 font-sans text-xs">
      {/* Inline Alerts */}
      {errorMsg && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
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
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button type="button" onClick={() => setSuccessMsg(null)} className="p-0.5 hover:bg-emerald-100 rounded cursor-pointer">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 flex-1 min-w-[220px]">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            {icon}
          </div>
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${config.pluralLabel.toLowerCase()}...`}
              className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
            />
          </div>
          <span className="text-[11px] font-semibold text-gray-500 whitespace-nowrap">
            {items.length} record(s)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchItems}
            className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200 transition cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
          >
            <Plus size={14} />
            <span>Add {config.singularLabel}</span>
          </button>
        </div>
      </div>

      {/* Ultra-Compact Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs text-gray-700">
            <thead>
              <tr className="bg-gray-50/90 border-b border-gray-200 text-gray-500 uppercase font-bold text-[11px] whitespace-nowrap">
                <th className="px-3 py-2 w-10 text-center">#</th>
                <th className="px-3 py-2">English Name</th>
                <th className="px-3 py-2">Sinhala Name</th>
                <th className="px-3 py-2">Slug</th>
                <th className="px-3 py-2 text-center">Opportunities</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading && items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                    <RefreshCw size={16} className="animate-spin mx-auto mb-1 text-emerald-600" />
                    <span>Loading {config.pluralLabel.toLowerCase()}...</span>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                    No {config.pluralLabel.toLowerCase()} found. Click &ldquo;Add {config.singularLabel}&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-3 py-1.5 text-center text-gray-400 font-mono text-[11px] whitespace-nowrap">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-1.5 max-w-[220px]">
                      <div className="font-semibold text-gray-900 truncate text-xs" title={item.nameEn}>
                        {item.nameEn}
                      </div>
                    </td>
                    <td className="px-3 py-1.5 max-w-[220px]">
                      <div className="text-gray-700 truncate text-xs" title={item.nameSi}>
                        {item.nameSi}
                      </div>
                    </td>
                    <td className="px-3 py-1.5 max-w-[200px]">
                      <span className="text-[10px] text-gray-400 font-mono truncate block" title={item.slug}>
                        {item.slug}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {item._count?.opportunities ?? 0}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setIsModalOpen(true);
                          }}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                          title={`Edit ${config.singularLabel}`}
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                          title={`Delete ${config.singularLabel}`}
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
      </div>

      <AgriOpportunityLookupModal
        isOpen={isModalOpen}
        config={config}
        editingItem={editingItem}
        onClose={() => setIsModalOpen(false)}
        onSaved={() => {
          showToast(
            editingItem
              ? `${config.singularLabel} updated successfully.`
              : `${config.singularLabel} created successfully.`
          );
          fetchItems();
          onDataChanged?.();
        }}
      />
    </div>
  );
}
