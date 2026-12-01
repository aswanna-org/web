import { useState, useEffect } from 'react';
import type React from 'react';
import {
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Save,
} from 'lucide-react';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  generateFrontendSlug,
  type AgriOpportunityLookupItem,
  type LookupConfig,
  type SlugStatus,
} from './types';

interface AgriOpportunityLookupModalProps {
  isOpen: boolean;
  config: LookupConfig;
  editingItem?: AgriOpportunityLookupItem | null;
  onClose: () => void;
  onSaved: (savedItem: AgriOpportunityLookupItem) => void;
}

export default function AgriOpportunityLookupModal({
  isOpen,
  config,
  editingItem,
  onClose,
  onSaved,
}: AgriOpportunityLookupModalProps) {
  const [nameEn, setNameEn] = useState('');
  const [nameSi, setNameSi] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const [slugStatus, setSlugStatus] = useState<SlugStatus>('idle');
  const [slugMessage, setSlugMessage] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setNameEn(editingItem.nameEn || '');
      setNameSi(editingItem.nameSi || '');
      setSlug(editingItem.slug || '');
      setSlugManuallyEdited(true);
      setSlugStatus('available');
      setSlugMessage('Current slug is valid.');
    } else {
      setNameEn('');
      setNameSi('');
      setSlug('');
      setSlugManuallyEdited(false);
      setSlugStatus('idle');
      setSlugMessage('');
    }
    setFieldErrors({});
    setApiError(null);
  }, [isOpen, editingItem]);

  // Auto-generate slug from English name on the frontend
  useEffect(() => {
    if (!isOpen || slugManuallyEdited) return;
    const generated = generateFrontendSlug(nameEn);
    setSlug(generated);
  }, [nameEn, isOpen, slugManuallyEdited]);

  // Verify slug against backend with debounce
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = slug.trim();
    if (!trimmed) {
      setSlugStatus('idle');
      setSlugMessage('');
      return;
    }

    const normalized = generateFrontendSlug(trimmed);
    if (!normalized) {
      setSlugStatus('invalid');
      setSlugMessage('Slug must contain English letters or numbers.');
      return;
    }

    // If editing and slug didn't change, skip unnecessary check
    if (editingItem && normalized === editingItem.slug) {
      setSlugStatus('available');
      setSlugMessage('Current slug is valid.');
      return;
    }

    let cancelled = false;
    setSlugStatus('checking');
    setSlugMessage('Verifying slug with server...');

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          type: config.typeParam,
          slug: normalized,
        });
        if (editingItem?.id) params.append('excludeId', editingItem.id);

        const res = await fetch(
          `${API_BASE_URL}/agri-training-opportunities/check-lookup-slug?${params.toString()}`
        );
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok) {
          setSlugStatus('invalid');
          setSlugMessage(json.error || 'Unable to verify slug.');
          return;
        }

        if (json.available) {
          setSlugStatus('available');
          setSlugMessage(json.message || 'Slug is available.');
        } else {
          setSlugStatus('taken');
          setSlugMessage(json.message || 'This slug is already in use.');
        }
      } catch {
        if (!cancelled) {
          setSlugStatus('invalid');
          setSlugMessage('Failed to reach server for slug verification.');
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug, isOpen, config.typeParam, editingItem]);

  if (!isOpen) return null;

  const handleRegenerateSlug = () => {
    const next = generateFrontendSlug(nameEn);
    setSlug(next);
    setSlugManuallyEdited(false);
    setFieldErrors((prev) => ({ ...prev, slug: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const errors: Record<string, string> = {};
    if (!nameEn.trim()) errors.nameEn = 'English name is required.';
    if (!nameSi.trim()) errors.nameSi = 'Sinhala name is required.';

    const normalizedSlug = generateFrontendSlug(slug);
    if (!normalizedSlug) {
      errors.slug = 'A valid URL slug is required (e.g. agriculture-sector).';
    } else if (slugStatus === 'taken') {
      errors.slug = slugMessage || 'This slug is already taken.';
    } else if (slugStatus === 'checking') {
      errors.slug = 'Please wait until slug verification finishes.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    try {
      // Final backend slug verification before save
      if (!editingItem || normalizedSlug !== editingItem.slug) {
        const checkParams = new URLSearchParams({
          type: config.typeParam,
          slug: normalizedSlug,
        });
        if (editingItem?.id) checkParams.append('excludeId', editingItem.id);
        const verifyRes = await fetch(
          `${API_BASE_URL}/agri-training-opportunities/check-lookup-slug?${checkParams.toString()}`
        );
        const verifyJson = await verifyRes.json();
        if (!verifyRes.ok || !verifyJson.available) {
          setSlugStatus('taken');
          setSlugMessage(verifyJson.message || verifyJson.error || 'Slug is already in use.');
          setFieldErrors({ slug: verifyJson.message || 'Slug is already in use.' });
          setSaving(false);
          return;
        }
      }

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
          nameEn: nameEn.trim(),
          nameSi: nameSi.trim(),
          slug: normalizedSlug,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || json.details || `Failed to save ${config.singularLabel}.`);
      }

      onSaved(json.data);
      onClose();
    } catch (err: any) {
      setApiError(err.message || `An error occurred while saving ${config.singularLabel}.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-gray-50/80">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              {editingItem ? `Edit ${config.singularLabel}` : `Add New ${config.singularLabel}`}
            </h3>
            <p className="text-[11px] text-gray-500">
              Bilingual names &amp; backend-verified URL slug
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
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {apiError && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{apiError}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Name (English) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => {
                setNameEn(e.target.value);
                if (fieldErrors.nameEn) setFieldErrors((p) => ({ ...p, nameEn: '' }));
              }}
              placeholder={`e.g. Crop Production`}
              className={`w-full px-3 py-2 rounded-lg border text-xs outline-none transition ${
                fieldErrors.nameEn
                  ? 'border-red-400 bg-red-50/40 focus:ring-2 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
            {fieldErrors.nameEn && (
              <p className="text-[11px] text-red-600 mt-1">{fieldErrors.nameEn}</p>
            )}
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Name (Sinhala / සිංහල) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nameSi}
              onChange={(e) => {
                setNameSi(e.target.value);
                if (fieldErrors.nameSi) setFieldErrors((p) => ({ ...p, nameSi: '' }));
              }}
              placeholder="උදා: බෝග නිෂ්පාදනය"
              className={`w-full px-3 py-2 rounded-lg border text-xs outline-none transition ${
                fieldErrors.nameSi
                  ? 'border-red-400 bg-red-50/40 focus:ring-2 focus:ring-red-200'
                  : 'border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
            {fieldErrors.nameSi && (
              <p className="text-[11px] text-red-600 mt-1">{fieldErrors.nameSi}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-gray-700">
                Slug (Auto-generated &amp; Verified) <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleRegenerateSlug}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                <RefreshCw size={11} />
                Regenerate
              </button>
            </div>
            <input
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                if (fieldErrors.slug) setFieldErrors((p) => ({ ...p, slug: '' }));
              }}
              placeholder="auto-generated-slug"
              className={`w-full px-3 py-2 rounded-lg border font-mono text-xs outline-none transition ${
                fieldErrors.slug || slugStatus === 'taken' || slugStatus === 'invalid'
                  ? 'border-red-400 bg-red-50/40 focus:ring-2 focus:ring-red-200'
                  : slugStatus === 'available'
                  ? 'border-emerald-400 bg-emerald-50/30 focus:ring-2 focus:ring-emerald-200'
                  : 'border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />

            <div className="mt-1 min-h-[16px]">
              {slugStatus === 'checking' && (
                <p className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                  <Loader2 size={11} className="animate-spin" />
                  <span>{slugMessage}</span>
                </p>
              )}
              {slugStatus === 'available' && (
                <p className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                  <CheckCircle2 size={11} />
                  <span>{slugMessage}</span>
                </p>
              )}
              {(slugStatus === 'taken' || slugStatus === 'invalid') && (
                <p className="inline-flex items-center gap-1 text-[11px] text-red-600 font-medium">
                  <AlertCircle size={11} />
                  <span>{slugMessage}</span>
                </p>
              )}
              {fieldErrors.slug && slugStatus !== 'taken' && slugStatus !== 'invalid' && (
                <p className="text-[11px] text-red-600">{fieldErrors.slug}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || slugStatus === 'checking' || slugStatus === 'taken'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold transition cursor-pointer"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              <span>{saving ? 'Saving...' : editingItem ? 'Update' : 'Create'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
