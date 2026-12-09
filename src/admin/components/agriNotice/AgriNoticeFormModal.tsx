import { useState, useEffect, useMemo, useRef } from 'react';
import { getDistricts } from 'sl-gnd-dsd-districts';
import {
  X,
  Save,
  RefreshCw,
  AlertCircle,
  Upload,
  Plus,
  Trash2,
  FileText,
  ExternalLink,
  Image as ImageIcon,
  RotateCcw,
  CheckCircle2,
  Languages,
} from 'lucide-react';
import RichTextEditor from '../RichTextEditor';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  generateFrontendSlug,
  type AgriNoticeItem,
  type AgriNoticeFormOptions,
} from './types';

interface DraftDocumentRow {
  titleEn: string;
  titleSi: string;
  documentTypeId: string;
  fileUrl: string;
  slug?: string;
  uploading?: boolean;
}

interface NoticeFormData {
  categoryId: string;
  departmentId: string;
  institutionId: string;
  refNo: string;
  titleEn: string;
  titleSi: string;
  slug: string;
  ministryEn: string;
  ministrySi: string;
  issuingInstitutionEn: string;
  issuingInstitutionSi: string;
  publishedDate: string;
  autoRemoveDate: string;
  closingTime: string;
  regionOrDistrictEn: string;
  regionOrDistrictSi: string;
  nonRefundableDocFeeEn: string;
  nonRefundableDocFeeSi: string;
  bidSecurityOrBondEn: string;
  bidSecurityOrBondSi: string;
  contactPhone: string;
  officialEmail: string;
  noticeImageUrl: string;
  fullNoticeDetailsEn: string;
  fullNoticeDetailsSi: string;
  submissionInstructionsEn: string;
  submissionInstructionsSi: string;
  isActive: boolean;
  documents: DraftDocumentRow[];
}

const DRAFT_STORAGE_KEY = 'aswanna_admin_agri_notice_form_draft_v2';

const getTodayDateInput = (): string => new Date().toISOString().slice(0, 10);

const getDefaultFutureDateInput = (daysAhead = 21): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

const toDateInputValue = (iso?: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

const hasRichContent = (html?: string | null): boolean => {
  if (!html) return false;
  const plain = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  return plain.length > 0;
};

const createEmptyForm = (defaultCategoryId = ''): NoticeFormData => ({
  categoryId: defaultCategoryId,
  departmentId: '',
  institutionId: '',
  refNo: '',
  titleEn: '',
  titleSi: '',
  slug: '',
  ministryEn: '',
  ministrySi: '',
  issuingInstitutionEn: '',
  issuingInstitutionSi: '',
  publishedDate: getTodayDateInput(),
  autoRemoveDate: getDefaultFutureDateInput(21),
  closingTime: '',
  regionOrDistrictEn: '',
  regionOrDistrictSi: '',
  nonRefundableDocFeeEn: '',
  nonRefundableDocFeeSi: '',
  bidSecurityOrBondEn: '',
  bidSecurityOrBondSi: '',
  contactPhone: '',
  officialEmail: '',
  noticeImageUrl: '',
  fullNoticeDetailsEn: '',
  fullNoticeDetailsSi: '',
  submissionInstructionsEn: '',
  submissionInstructionsSi: '',
  isActive: true,
  documents: [],
});

interface AgriNoticeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: AgriNoticeItem | null;
  options: AgriNoticeFormOptions;
  onSuccess: (message: string) => void;
}

export default function AgriNoticeFormModal({
  isOpen,
  onClose,
  editingItem,
  options,
  onSuccess,
}: AgriNoticeFormModalProps) {
  const [form, setForm] = useState<NoticeFormData>(() => createEmptyForm());
  const [editorLangTab, setEditorLangTab] = useState<'en' | 'si'>('en');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

  const slDistricts = useMemo(() => {
    try {
      return getDistricts();
    } catch {
      return [];
    }
  }, []);

  // Initialize form when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setSlugStatus('idle');
    setEditorLangTab('en');

    if (editingItem) {
      setHasRestoredDraft(false);
      setSlugManuallyEdited(true);
      setForm({
        categoryId: editingItem.categoryId || '',
        departmentId: editingItem.departmentId || '',
        institutionId: editingItem.institutionId || '',
        refNo: editingItem.refNo || '',
        titleEn: editingItem.titleEn || editingItem.title || '',
        titleSi: editingItem.titleSi || '',
        slug: editingItem.slug || '',
        ministryEn:
          editingItem.department?.nameEn || editingItem.ministryEn || editingItem.ministry || '',
        ministrySi: editingItem.department?.nameSi || editingItem.ministrySi || '',
        issuingInstitutionEn:
          editingItem.institution?.nameEn ||
          editingItem.issuingInstitutionEn ||
          editingItem.issuingInstitution ||
          '',
        issuingInstitutionSi:
          editingItem.institution?.nameSi || editingItem.issuingInstitutionSi || '',
        publishedDate: toDateInputValue(editingItem.publishedDate),
        autoRemoveDate: toDateInputValue(editingItem.autoRemoveDate),
        closingTime: editingItem.closingTime || '',
        regionOrDistrictEn:
          editingItem.regionOrDistrictEn || editingItem.regionOrDistrict || '',
        regionOrDistrictSi: editingItem.regionOrDistrictSi || '',
        nonRefundableDocFeeEn:
          editingItem.nonRefundableDocFeeEn || editingItem.nonRefundableDocFee || '',
        nonRefundableDocFeeSi: editingItem.nonRefundableDocFeeSi || '',
        bidSecurityOrBondEn:
          editingItem.bidSecurityOrBondEn || editingItem.bidSecurityOrBond || '',
        bidSecurityOrBondSi: editingItem.bidSecurityOrBondSi || '',
        contactPhone: editingItem.contactPhone || '',
        officialEmail: editingItem.officialEmail || '',
        noticeImageUrl: editingItem.noticeImageUrl || '',
        fullNoticeDetailsEn:
          editingItem.fullNoticeDetailsEn || editingItem.fullNoticeDetails || '',
        fullNoticeDetailsSi: editingItem.fullNoticeDetailsSi || '',
        submissionInstructionsEn:
          editingItem.submissionInstructionsEn || editingItem.submissionInstructions || '',
        submissionInstructionsSi: editingItem.submissionInstructionsSi || '',
        isActive: editingItem.isActive ?? true,
        documents: Array.isArray(editingItem.documents)
          ? editingItem.documents.map((doc) => ({
              titleEn: doc.titleEn || doc.title || '',
              titleSi: doc.titleSi || '',
              documentTypeId: doc.documentTypeId || '',
              fileUrl: doc.fileUrl || '',
              slug: doc.slug,
            }))
          : [],
      });
    } else {
      let restored = false;
      try {
        const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            setForm({
              ...createEmptyForm(options.categories[0]?.id || ''),
              ...parsed,
              documents: Array.isArray(parsed.documents)
                ? parsed.documents.map((d: any) => ({
                    titleEn: d.titleEn || d.title || '',
                    titleSi: d.titleSi || '',
                    documentTypeId: d.documentTypeId || '',
                    fileUrl: d.fileUrl || '',
                    slug: d.slug,
                  }))
                : [],
            });
            setSlugManuallyEdited(Boolean(parsed.slug));
            restored = true;
          }
        }
      } catch {
        // ignore storage parse issues
      }

      if (!restored) {
        setForm(createEmptyForm(options.categories[0]?.id || ''));
        setSlugManuallyEdited(false);
      }
      setHasRestoredDraft(restored);
    }
  }, [isOpen, editingItem, options.categories]);

  // Persist create draft in localStorage until submitted or cleared
  useEffect(() => {
    if (!isOpen || editingItem) return;
    try {
      const sanitized = {
        ...form,
        documents: form.documents.map(({ uploading: _u, ...rest }) => rest),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // ignore storage errors
    }
  }, [form, isOpen, editingItem]);

  // Auto-generate slug from English title (unless manually edited)
  useEffect(() => {
    if (!isOpen || slugManuallyEdited) return;
    setForm((prev) => ({ ...prev, slug: generateFrontendSlug(form.titleEn) }));
  }, [form.titleEn, slugManuallyEdited, isOpen]);

  // Live debounced slug check
  useEffect(() => {
    if (!isOpen || !form.slug.trim()) {
      setSlugStatus('idle');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSlugStatus('checking');
        const params = new URLSearchParams({ slug: form.slug.trim() });
        if (editingItem?.id) params.append('excludeId', editingItem.id);
        const res = await fetch(`${API_BASE_URL}/agri-notices/check-slug?${params.toString()}`);
        if (!res.ok) {
          setSlugStatus('idle');
          return;
        }
        const json = await res.json();
        setSlugStatus(json.available ? 'available' : 'taken');
      } catch {
        setSlugStatus('idle');
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [form.slug, isOpen, editingItem?.id]);

  if (!isOpen) return null;

  const updateField = <K extends keyof NoticeFormData>(key: K, value: NoticeFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setForm(createEmptyForm(options.categories[0]?.id || ''));
    setSlugManuallyEdited(false);
    setHasRestoredDraft(false);
    setErrorMsg(null);
  };

  const handleImageFileUpload = async (file: File) => {
    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append('image', file);

      const res = await fetch(`${API_BASE_URL}/agri-notices/upload-image`, {
        method: 'POST',
        headers: getAdminAuthHeaders(),
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to upload notice image.');
      }

      const url = json.url || json.data?.url;
      if (!url) throw new Error('No image URL returned from server.');
      updateField('noticeImageUrl', url);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to upload notice image.');
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const addDocumentRow = () => {
    const defaultTypeId = options.documentTypes[0]?.id || '';
    setForm((prev) => ({
      ...prev,
      documents: [
        ...prev.documents,
        { titleEn: '', titleSi: '', documentTypeId: defaultTypeId, fileUrl: '' },
      ],
    }));
  };

  const updateDocumentRow = (index: number, patch: Partial<DraftDocumentRow>) => {
    setForm((prev) => {
      const next = [...prev.documents];
      next[index] = { ...next[index], ...patch };
      return { ...prev, documents: next };
    });
  };

  const removeDocumentRow = (index: number) => {
    setForm((prev) => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index),
    }));
  };

  const handleDocumentFileUpload = async (index: number, file: File) => {
    updateDocumentRow(index, { uploading: true });
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);

      const res = await fetch(`${API_BASE_URL}/agri-notices/upload-document`, {
        method: 'POST',
        headers: getAdminAuthHeaders(),
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to upload document file.');
      }

      const url = json.url || json.data?.url;
      if (!url) throw new Error('No file URL returned from server.');
      const defaultTitle = file.name.replace(/\.[^/.]+$/, '');
      setForm((prev) => {
        const next = [...prev.documents];
        next[index] = {
          ...next[index],
          fileUrl: url,
          titleEn: next[index].titleEn.trim() ? next[index].titleEn : defaultTitle,
          uploading: false,
        };
        return { ...prev, documents: next };
      });
    } catch (err: any) {
      updateDocumentRow(index, { uploading: false });
      setErrorMsg(err.message || 'Failed to upload document file.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validDocuments = form.documents
      .filter((d) => d.titleEn.trim() || d.titleSi.trim() || d.fileUrl.trim())
      .map((d) => ({
        title: d.titleEn.trim() || d.titleSi.trim(),
        titleEn: d.titleEn.trim(),
        titleSi: d.titleSi.trim(),
        documentTypeId: d.documentTypeId,
        fileUrl: d.fileUrl.trim(),
        ...(d.slug ? { slug: d.slug } : {}),
      }));

    for (let i = 0; i < validDocuments.length; i++) {
      const doc = validDocuments[i];
      if (!doc.title || !doc.documentTypeId || !doc.fileUrl) {
        setErrorMsg(`Document #${i + 1} needs a title (EN or SI), document type, and file URL.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const url = editingItem
        ? `${API_BASE_URL}/agri-notices/${editingItem.id}`
        : `${API_BASE_URL}/agri-notices`;
      const method = editingItem ? 'PUT' : 'POST';

      const payload = {
        categoryId: form.categoryId || null,
        departmentId: form.departmentId || null,
        institutionId: form.institutionId || null,
        refNo: form.refNo.trim(),
        title: form.titleEn.trim() || form.titleSi.trim(),
        titleEn: form.titleEn.trim(),
        titleSi: form.titleSi.trim(),
        slug: form.slug.trim() || generateFrontendSlug(form.titleEn || form.titleSi),
        ministry: form.ministryEn.trim() || form.ministrySi.trim(),
        ministryEn: form.ministryEn.trim(),
        ministrySi: form.ministrySi.trim(),
        issuingInstitution: form.issuingInstitutionEn.trim() || form.issuingInstitutionSi.trim(),
        issuingInstitutionEn: form.issuingInstitutionEn.trim(),
        issuingInstitutionSi: form.issuingInstitutionSi.trim(),
        publishedDate: form.publishedDate || null,
        autoRemoveDate: form.autoRemoveDate || null,
        closingTime: form.closingTime.trim(),
        regionOrDistrict: form.regionOrDistrictEn.trim() || form.regionOrDistrictSi.trim() || null,
        regionOrDistrictEn: form.regionOrDistrictEn.trim() || null,
        regionOrDistrictSi: form.regionOrDistrictSi.trim() || null,
        nonRefundableDocFee:
          form.nonRefundableDocFeeEn.trim() || form.nonRefundableDocFeeSi.trim() || null,
        nonRefundableDocFeeEn: form.nonRefundableDocFeeEn.trim() || null,
        nonRefundableDocFeeSi: form.nonRefundableDocFeeSi.trim() || null,
        bidSecurityOrBond:
          form.bidSecurityOrBondEn.trim() || form.bidSecurityOrBondSi.trim() || null,
        bidSecurityOrBondEn: form.bidSecurityOrBondEn.trim() || null,
        bidSecurityOrBondSi: form.bidSecurityOrBondSi.trim() || null,
        contactPhone: form.contactPhone.trim(),
        officialEmail: form.officialEmail.trim() || null,
        noticeImageUrl: form.noticeImageUrl.trim(),
        fullNoticeDetails: form.fullNoticeDetailsEn || form.fullNoticeDetailsSi,
        fullNoticeDetailsEn: form.fullNoticeDetailsEn,
        fullNoticeDetailsSi: form.fullNoticeDetailsSi,
        submissionInstructions: form.submissionInstructionsEn || form.submissionInstructionsSi,
        submissionInstructionsEn: form.submissionInstructionsEn,
        submissionInstructionsSi: form.submissionInstructionsSi,
        isActive: form.isActive,
        documents: validDocuments,
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to save agri notice.');
      }

      if (!editingItem) {
        try {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
      }

      onSuccess(
        editingItem ? 'Agri notice updated successfully.' : 'Agri notice created successfully.'
      );
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save agri notice.');
    } finally {
      setSubmitting(false);
    }
  };

  const enRichFilled =
    hasRichContent(form.fullNoticeDetailsEn) || hasRichContent(form.submissionInstructionsEn);
  const siRichFilled =
    hasRichContent(form.fullNoticeDetailsSi) || hasRichContent(form.submissionInstructionsSi);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-6xl max-h-[93vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-gray-50/90 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                {editingItem ? 'Edit Agri Notice (EN / සිංහල)' : 'Create New Agri Notice (EN / සිංහල)'}
              </h2>
              <p className="text-[11px] text-gray-500 truncate">
                Bilingual agricultural tender, procurement, gazette, or public notice management.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!editingItem && hasRestoredDraft && (
              <button
                type="button"
                onClick={handleClearDraft}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold transition cursor-pointer"
                title="Reset unsaved draft"
              >
                <RotateCcw size={12} />
                <span>Clear Draft</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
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

          {/* Section 1: Core Identification */}
          <div className="bg-gray-50/70 p-4 rounded-xl border border-gray-200/80 space-y-3.5">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
              1. Notice Identification &amp; Authority (English &amp; සිංහල)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={form.categoryId}
                  onChange={(e) => updateField('categoryId', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                >
                  <option value="">Select Notice Category</option>
                  {options.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nameEn || cat.name}
                      {cat.nameSi ? ` — ${cat.nameSi}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Reference No (Ref No)
                </label>
                <input
                  type="text"
                  value={form.refNo}
                  onChange={(e) => updateField('refNo', e.target.value)}
                  placeholder="e.g., MOA/PRO/2026/045"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-mono focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">URL Slug</label>
                  {slugStatus === 'checking' && (
                    <span className="text-[10px] text-gray-400">Checking...</span>
                  )}
                  {slugStatus === 'available' && (
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                      <CheckCircle2 size={10} /> Available
                    </span>
                  )}
                  {slugStatus === 'taken' && (
                    <span className="text-[10px] text-red-600 font-semibold">Already taken</span>
                  )}
                </div>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    updateField('slug', e.target.value);
                  }}
                  placeholder="auto-generated-from-title"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-mono focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
            </div>

            {/* Bilingual Title */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Notice Title (English)
                </label>
                <input
                  type="text"
                  value={form.titleEn}
                  onChange={(e) => updateField('titleEn', e.target.value)}
                  placeholder="e.g., Supply & Delivery of Drip Irrigation Kits"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  දැන්වීම් ශීර්ෂය (සිංහල)
                </label>
                <input
                  type="text"
                  value={form.titleSi}
                  onChange={(e) => updateField('titleSi', e.target.value)}
                  placeholder="උදා: බිංදු ජල සම්පාදන කට්ටල සැපයීම හා බෙදාහැරීම"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
            </div>

            {/* Department / Ministry & Issuing Institution Dropdowns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Department / Ministry (දෙපාර්තමේන්තුව / අමාත්‍යාංශය)
                  </label>
                  <span className="text-[10px] font-medium text-gray-400">
                    {options.departments.length} option(s)
                  </span>
                </div>
                <select
                  value={form.departmentId}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const match = options.departments.find((d) => d.id === selectedId);
                    setForm((prev) => ({
                      ...prev,
                      departmentId: selectedId,
                      ministryEn: match ? match.nameEn || match.name || '' : '',
                      ministrySi: match ? match.nameSi || '' : '',
                    }));
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                >
                  <option value="">-- Select Department / Ministry --</option>
                  {options.departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.nameEn || dept.name}
                      {dept.nameSi ? ` — ${dept.nameSi}` : ''}
                    </option>
                  ))}
                </select>
                {options.departments.length === 0 && (
                  <p className="text-[10px] text-amber-600 mt-1">
                    No departments yet. Add them under the &ldquo;Departments&rdquo; tab.
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Issuing Institution (නිකුත් කරන ආයතනය)
                  </label>
                  <span className="text-[10px] font-medium text-gray-400">
                    {options.institutions.length} option(s)
                  </span>
                </div>
                <select
                  value={form.institutionId}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const match = options.institutions.find((inst) => inst.id === selectedId);
                    setForm((prev) => ({
                      ...prev,
                      institutionId: selectedId,
                      issuingInstitutionEn: match ? match.nameEn || match.name || '' : '',
                      issuingInstitutionSi: match ? match.nameSi || '' : '',
                    }));
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                >
                  <option value="">-- Select Issuing Institution --</option>
                  {options.institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.nameEn || inst.name}
                      {inst.nameSi ? ` — ${inst.nameSi}` : ''}
                    </option>
                  ))}
                </select>
                {options.institutions.length === 0 && (
                  <p className="text-[10px] text-amber-600 mt-1">
                    No institutions yet. Add them under the &ldquo;Institutions&rdquo; tab.
                  </p>
                )}
              </div>
            </div>

            {/* Bilingual Region / District (sl-gnd-dsd-districts dropdown) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Region / District (English)
                  </label>
                  <span className="text-[10px] font-medium text-gray-400">Sri Lanka Districts</span>
                </div>
                <select
                  value={form.regionOrDistrictEn}
                  onChange={(e) => {
                    const selectedEn = e.target.value;
                    if (!selectedEn) {
                      setForm((prev) => ({
                        ...prev,
                        regionOrDistrictEn: '',
                        regionOrDistrictSi: '',
                      }));
                      return;
                    }
                    if (selectedEn === 'Island-wide') {
                      setForm((prev) => ({
                        ...prev,
                        regionOrDistrictEn: 'Island-wide',
                        regionOrDistrictSi: 'දිවයින පුරා',
                      }));
                      return;
                    }
                    const match = slDistricts.find((d) => d.nameEn === selectedEn);
                    setForm((prev) => ({
                      ...prev,
                      regionOrDistrictEn: selectedEn,
                      regionOrDistrictSi: match?.nameSi || selectedEn,
                    }));
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                >
                  <option value="">-- Select District / Region --</option>
                  <option value="Island-wide">Island-wide (දිවයින පුරා)</option>
                  {form.regionOrDistrictEn &&
                    form.regionOrDistrictEn !== 'Island-wide' &&
                    !slDistricts.some((d) => d.nameEn === form.regionOrDistrictEn) && (
                      <option value={form.regionOrDistrictEn}>{form.regionOrDistrictEn}</option>
                    )}
                  {slDistricts.map((d) => (
                    <option key={d.nameEn} value={d.nameEn}>
                      {d.nameEn} ({d.nameSi})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    ප්‍රදේශය / දිස්ත්‍රික්කය (සිංහල)
                  </label>
                  <span className="text-[10px] font-medium text-gray-400">Auto-synced</span>
                </div>
                <select
                  value={form.regionOrDistrictSi}
                  onChange={(e) => {
                    const selectedSi = e.target.value;
                    if (!selectedSi) {
                      setForm((prev) => ({
                        ...prev,
                        regionOrDistrictEn: '',
                        regionOrDistrictSi: '',
                      }));
                      return;
                    }
                    if (selectedSi === 'දිවයින පුරා') {
                      setForm((prev) => ({
                        ...prev,
                        regionOrDistrictEn: 'Island-wide',
                        regionOrDistrictSi: 'දිවයින පුරා',
                      }));
                      return;
                    }
                    const match = slDistricts.find((d) => d.nameSi === selectedSi);
                    setForm((prev) => ({
                      ...prev,
                      regionOrDistrictSi: selectedSi,
                      regionOrDistrictEn: match?.nameEn || prev.regionOrDistrictEn,
                    }));
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                >
                  <option value="">-- දිස්ත්‍රික්කය තෝරන්න --</option>
                  <option value="දිවයින පුරා">දිවයින පුරා (Island-wide)</option>
                  {form.regionOrDistrictSi &&
                    form.regionOrDistrictSi !== 'දිවයින පුරා' &&
                    !slDistricts.some((d) => d.nameSi === form.regionOrDistrictSi) && (
                      <option value={form.regionOrDistrictSi}>{form.regionOrDistrictSi}</option>
                    )}
                  {slDistricts.map((d) => (
                    <option key={d.nameSi} value={d.nameSi}>
                      {d.nameSi} ({d.nameEn})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Dates, Fees & Contact */}
          <div className="bg-gray-50/70 p-4 rounded-xl border border-gray-200/80 space-y-3.5">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
              2. Schedule, Fees &amp; Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Published Date
                </label>
                <input
                  type="date"
                  value={form.publishedDate}
                  onChange={(e) => updateField('publishedDate', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Auto-Remove / Closing Date
                </label>
                <input
                  type="date"
                  value={form.autoRemoveDate}
                  onChange={(e) => updateField('autoRemoveDate', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Closing Time
                </label>
                <input
                  type="text"
                  value={form.closingTime}
                  onChange={(e) => updateField('closingTime', e.target.value)}
                  placeholder="e.g., 02:00 PM"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div className="flex items-end pb-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none px-3 py-2 rounded-lg bg-white border border-gray-200 w-full">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => updateField('isActive', e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-700 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-gray-800">Active &amp; Published</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Doc Fee (English)
                </label>
                <input
                  type="text"
                  value={form.nonRefundableDocFeeEn}
                  onChange={(e) => updateField('nonRefundableDocFeeEn', e.target.value)}
                  placeholder="e.g., Rs. 3,500.00"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  ලේඛන ගාස්තුව (සිංහල)
                </label>
                <input
                  type="text"
                  value={form.nonRefundableDocFeeSi}
                  onChange={(e) => updateField('nonRefundableDocFeeSi', e.target.value)}
                  placeholder="උදා: රු. 3,500.00 (ආපසු නොගෙවන)"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Bid Security / Bond (English)
                </label>
                <input
                  type="text"
                  value={form.bidSecurityOrBondEn}
                  onChange={(e) => updateField('bidSecurityOrBondEn', e.target.value)}
                  placeholder="e.g., Rs. 150,000.00 (Bank Guarantee)"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  ලංසු ඇපකරය (සිංහල)
                </label>
                <input
                  type="text"
                  value={form.bidSecurityOrBondSi}
                  onChange={(e) => updateField('bidSecurityOrBondSi', e.target.value)}
                  placeholder="උදා: රු. 150,000.00 (බැංකු ඇපකරය)"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) => updateField('contactPhone', e.target.value)}
                  placeholder="e.g., 081-2388331 / 011-2869553"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Official Email
                </label>
                <input
                  type="email"
                  value={form.officialEmail}
                  onChange={(e) => updateField('officialEmail', e.target.value)}
                  placeholder="e.g., procurement@agrimin.gov.lk"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Notice Image */}
          <div className="bg-gray-50/70 p-4 rounded-xl border border-gray-200/80 space-y-3">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
              3. Notice Cover / Newspaper Cutting Image
            </h3>

            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="w-28 h-24 rounded-xl border border-gray-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                {form.noticeImageUrl ? (
                  <img
                    src={form.noticeImageUrl}
                    alt="Notice preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-gray-300 flex flex-col items-center gap-1">
                    <ImageIcon size={22} />
                    <span className="text-[10px]">No Image</span>
                  </div>
                )}
              </div>

              <div className="flex-1 w-full space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageFileUpload(f);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    {uploadingImage ? (
                      <RefreshCw size={13} className="animate-spin" />
                    ) : (
                      <Upload size={13} />
                    )}
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  </button>
                  {form.noticeImageUrl && (
                    <a
                      href={form.noticeImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:text-emerald-700 text-xs font-semibold transition"
                    >
                      <ExternalLink size={12} />
                      <span>Preview</span>
                    </a>
                  )}
                </div>

                <input
                  type="url"
                  value={form.noticeImageUrl}
                  onChange={(e) => updateField('noticeImageUrl', e.target.value)}
                  placeholder="Or paste direct notice image URL (https://...)"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Rich Text Content (Both English & Sinhala) */}
          <div className="bg-gray-50/70 p-4 rounded-xl border border-gray-200/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Languages size={15} className="text-emerald-700" />
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  4. Full Notice Details &amp; Submission Instructions (Rich Text — EN / සිංහල)
                </h3>
              </div>

              <div className="inline-flex items-center p-1 rounded-lg bg-white border border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditorLangTab('en')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                    editorLangTab === 'en'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>English</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      enRichFilled
                        ? editorLangTab === 'en'
                          ? 'bg-emerald-300'
                          : 'bg-emerald-500'
                        : 'bg-gray-300'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setEditorLangTab('si')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                    editorLangTab === 'si'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>සිංහල</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      siRichFilled
                        ? editorLangTab === 'si'
                          ? 'bg-emerald-300'
                          : 'bg-emerald-500'
                        : 'bg-gray-300'
                    }`}
                  />
                </button>
              </div>
            </div>

            {editorLangTab === 'en' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                    Full Notice Details (English)
                  </label>
                  <RichTextEditor
                    key={`details-en-${editingItem?.id || 'new'}`}
                    value={form.fullNoticeDetailsEn}
                    onChange={(val) => updateField('fullNoticeDetailsEn', val)}
                    placeholder="Write complete English notice details, scope of supply/works, eligibility, item tables..."
                    minHeight="200px"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                    Submission Instructions (English)
                  </label>
                  <RichTextEditor
                    key={`instructions-en-${editingItem?.id || 'new'}`}
                    value={form.submissionInstructionsEn}
                    onChange={(val) => updateField('submissionInstructionsEn', val)}
                    placeholder="Write English submission instructions, sealed envelope format, tender box address, opening time..."
                    minHeight="170px"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                    සම්පූර්ණ දැන්වීම් විස්තරය (සිංහල)
                  </label>
                  <RichTextEditor
                    key={`details-si-${editingItem?.id || 'new'}`}
                    value={form.fullNoticeDetailsSi}
                    onChange={(val) => updateField('fullNoticeDetailsSi', val)}
                    placeholder="සිංහලෙන් සම්පූර්ණ දැන්වීම් විස්තරය, සුදුසුකම්, ප්‍රමාණ හා කොන්දේසි ඇතුළත් කරන්න..."
                    minHeight="200px"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                    අයදුම් / ලංසු ඉදිරිපත් කිරීමේ උපදෙස් (සිංහල)
                  </label>
                  <RichTextEditor
                    key={`instructions-si-${editingItem?.id || 'new'}`}
                    value={form.submissionInstructionsSi}
                    onChange={(val) => updateField('submissionInstructionsSi', val)}
                    placeholder="ලියකියවිලි ලබාගන්නා ආකාරය, ටෙන්ඩර් පෙට්ටියේ ලිපිනය හා විවෘත කරන වේලාව සිංහලෙන් ඇතුළත් කරන්න..."
                    minHeight="170px"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 5: Attached Official Documents */}
          <div className="bg-gray-50/70 p-4 rounded-xl border border-gray-200/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  5. Downloadable Notice Documents ({form.documents.length})
                </h3>
                <p className="text-[11px] text-gray-500">
                  Attach bidding documents, application forms, gazette PDFs, or BOQ sheets with EN &amp; SI titles.
                </p>
              </div>
              <button
                type="button"
                onClick={addDocumentRow}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Document</span>
              </button>
            </div>

            {form.documents.length === 0 ? (
              <div className="text-center py-4 bg-white rounded-lg border border-dashed border-gray-200 text-gray-400 text-[11px]">
                No documents attached yet. Click &ldquo;Add Document&rdquo; to attach PDF/DOC/XLS files.
              </div>
            ) : (
              <div className="space-y-2.5">
                {form.documents.map((doc, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-3 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end"
                  >
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-gray-600 mb-1">
                        Document Type *
                      </label>
                      <select
                        value={doc.documentTypeId}
                        onChange={(e) => updateDocumentRow(idx, { documentTypeId: e.target.value })}
                        className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:bg-white focus:border-emerald-500"
                      >
                        <option value="">Select Type</option>
                        {options.documentTypes.map((dt) => (
                          <option key={dt.id} value={dt.id}>
                            {dt.nameEn || dt.name}
                            {dt.nameSi ? ` (${dt.nameSi})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-gray-600 mb-1">
                        Title (English)
                      </label>
                      <input
                        type="text"
                        value={doc.titleEn}
                        onChange={(e) => updateDocumentRow(idx, { titleEn: e.target.value })}
                        placeholder="e.g., Bidding Document PDF"
                        className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:bg-white focus:border-emerald-500"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-gray-600 mb-1">
                        මාතෘකාව (සිංහල)
                      </label>
                      <input
                        type="text"
                        value={doc.titleSi}
                        onChange={(e) => updateDocumentRow(idx, { titleSi: e.target.value })}
                        placeholder="උදා: ටෙන්ඩර් ලියකියවිලි PDF"
                        className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:bg-white focus:border-emerald-500"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-gray-600 mb-1">
                        File URL / Upload *
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="url"
                          value={doc.fileUrl}
                          onChange={(e) => updateDocumentRow(idx, { fileUrl: e.target.value })}
                          placeholder="https://... or upload"
                          className="flex-1 min-w-0 px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:bg-white focus:border-emerald-500"
                        />
                        <label className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-semibold cursor-pointer shrink-0 transition">
                          {doc.uploading ? (
                            <RefreshCw size={12} className="animate-spin" />
                          ) : (
                            <Upload size={12} />
                          )}
                          <span>{doc.uploading ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,image/*"
                            className="hidden"
                            disabled={doc.uploading}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleDocumentFileUpload(idx, f);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="md:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeDocumentRow(idx)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Remove Document"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-gray-200 bg-gray-50/90 shrink-0">
          <span className="text-[11px] text-gray-500">
            {editingItem
              ? `Editing Ref: ${editingItem.refNo || editingItem.slug}`
              : 'Draft is auto-saved locally until submitted.'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 font-semibold text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || uploadingImage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-xs shadow-2xs transition cursor-pointer"
            >
              {submitting ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              <span>{editingItem ? 'Update Notice' : 'Publish Notice'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
