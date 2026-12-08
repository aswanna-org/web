import { useState, useEffect } from 'react';
import { X, Save, AlertCircle, RefreshCw } from 'lucide-react';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  generateFrontendSlug,
  type AgriNoticeLookupItem,
  type NoticeLookupConfig,
} from './types';

interface AgriNoticeLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: NoticeLookupConfig;
  editingItem: AgriNoticeLookupItem | null;
  onSuccess: () => void;
}

export default function AgriNoticeLookupModal({
  isOpen,
  onClose,
  config,
  editingItem,
  onSuccess,
}: AgriNoticeLookupModalProps) {
  const [nameEn, setNameEn] = useState('');
  const [nameSi, setNameSi] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingItem) {
      setNameEn(editingItem.nameEn || editingItem.name || '');
      setNameSi(editingItem.nameSi || '');
      setSlug(editingItem.slug || '');
      setSlugManuallyEdited(true);
    } else {
      setNameEn('');
      setNameSi('');
      setSlug('');
      setSlugManuallyEdited(false);
    }
  }, [isOpen, editingItem]);

  useEffect(() => {
    if (!slugManuallyEdited) {
      setSlug(generateFrontendSlug(nameEn));
    }
  }, [nameEn, slugManuallyEdited]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() && !nameSi.trim()) {
      setErrorMsg(`Please enter ${config.singularLabel.toLowerCase()} name in English or Sinhala.`);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const url = editingItem
        ? `${API_BASE_URL}/${config.endpoint}/${editingItem.id}`
        : `${API_BASE_URL}/${config.endpoint}`;
      const method = editingItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({
          name: (nameEn.trim() || nameSi.trim()),
          nameEn: nameEn.trim(),
          nameSi: nameSi.trim(),
          slug: slug.trim() || generateFrontendSlug(nameEn || nameSi),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `Failed to save ${config.singularLabel.toLowerCase()}.`);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || `Failed to save ${config.singularLabel.toLowerCase()}.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-gray-50/80">
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              {editingItem ? `Edit ${config.singularLabel}` : `Add ${config.singularLabel}`}
            </h2>
            <p className="text-[11px] text-gray-500">
              Manage English &amp; Sinhala lookup values for agricultural notices.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Name (English)
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder={config.placeholderEn}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Name (සිංහල)
            </label>
            <input
              type="text"
              value={nameSi}
              onChange={(e) => setNameSi(e.target.value)}
              placeholder={config.placeholderSi}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold text-gray-700">
                Slug (URL Identifier)
              </label>
              <button
                type="button"
                onClick={() => {
                  setSlugManuallyEdited(false);
                  setSlug(generateFrontendSlug(nameEn));
                }}
                className="text-[10px] font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Auto-generate
              </button>
            </div>
            <input
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setSlug(e.target.value);
              }}
              placeholder="auto-generated-slug"
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-3.5 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 font-semibold text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-xs shadow-2xs transition cursor-pointer"
            >
              {submitting ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              <span>{editingItem ? 'Save Changes' : `Create ${config.singularLabel}`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
