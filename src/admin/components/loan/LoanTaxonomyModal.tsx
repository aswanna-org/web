import { useState, useRef, useEffect, useMemo } from 'react';
import { X, Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import { generateSlug } from '../../../utils/slug';
import { loanService } from '../../../services/loan.service';
import type {
  LoanMainBranch,
  LoanSubCategory,
  LoanTaxonomyItem,
  LoanTaxonomyType,
} from './types';

interface LoanTaxonomyModalProps {
  modalType: LoanTaxonomyType;
  editingItem: LoanTaxonomyItem | null;
  mainBranches: LoanMainBranch[];
  onClose: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

function getInitialParentBranchId(
  editingItem: LoanTaxonomyItem | null,
  mainBranches: LoanMainBranch[]
): string {
  if (editingItem && 'mainBranchId' in editingItem) {
    return (editingItem as LoanSubCategory).mainBranchId || mainBranches[0]?.id || '';
  }
  return mainBranches[0]?.id || '';
}

export default function LoanTaxonomyModal({
  modalType,
  editingItem,
  mainBranches,
  onClose,
  onSaved,
  onError,
}: LoanTaxonomyModalProps) {
  const [nameSi, setNameSi] = useState(editingItem?.nameSi || '');
  const [nameEn, setNameEn] = useState(editingItem?.nameEn || '');
  const [slug, setSlug] = useState(editingItem?.slug || '');
  const [parentBranchId, setParentBranchId] = useState(() =>
    getInitialParentBranchId(editingItem, mainBranches)
  );
  const [imageUrl, setImageUrl] = useState(editingItem?.imageUrl || '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewObjectUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : null),
    [imageFile]
  );

  useEffect(() => {
    return () => {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    };
  }, [previewObjectUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const slugToSend = slug.trim() || generateSlug(nameEn || nameSi);
    if (!slugToSend) {
      onError('Slug is required. Please provide a slug.');
      return;
    }

    const formData = new FormData();
    formData.append('slug', slugToSend);
    if (nameSi.trim()) formData.append('nameSi', nameSi.trim());
    if (nameEn.trim()) formData.append('nameEn', nameEn.trim());
    if (modalType === 'subCategory' && parentBranchId) {
      formData.append('mainBranchId', parentBranchId);
    }

    if (imageFile) {
      formData.append('image', imageFile);
    } else if (removeImage || (!imageUrl && editingItem?.imageUrl)) {
      formData.append('removeImage', 'true');
    } else if (imageUrl.trim()) {
      formData.append('imageUrl', imageUrl.trim());
    }

    setIsSaving(true);
    try {
      await loanService.saveTaxonomy(modalType, formData, editingItem?.id);
      onSaved('Record saved successfully');
      onClose();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Error saving taxonomy');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95">
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <h2 className="text-sm font-bold text-gray-900 capitalize">
            {editingItem ? `Edit ${modalType}` : `Add New ${modalType}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200/60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Name in English
            </label>
            <input
              type="text"
              placeholder="e.g. Micro Enterprises / Commercial Farming"
              value={nameEn}
              onChange={(e) => {
                setNameEn(e.target.value);
                if (!editingItem) {
                  setSlug(generateSlug(e.target.value));
                }
              }}
              className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Name in Sinhala
            </label>
            <input
              type="text"
              placeholder="e.g. ක්ෂුද්‍ර ව්‍යවසාය / වාණිජ වගා"
              value={nameSi}
              onChange={(e) => setNameSi(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {modalType === 'subCategory' && (
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                Parent Main Branch
              </label>
              <select
                value={parentBranchId}
                onChange={(e) => setParentBranchId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs cursor-pointer"
              >
                <option value="">Select Main Branch (Optional)</option>
                {mainBranches.map((mb) => (
                  <option key={mb.id} value={mb.id}>
                    {mb.nameEn}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-0.5">
              Slug (Generated from English Name - Editable) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. micro-enterprises"
              value={slug}
              onChange={(e) => setSlug(generateSlug(e.target.value))}
              className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono text-gray-800 focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Card Cover Image / Thumbnail (Optional)
            </label>
            <div className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 bg-gray-50/60">
              <div className="w-12 h-12 rounded-lg bg-white border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                {previewObjectUrl ? (
                  <img
                    src={previewObjectUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : imageUrl ? (
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon size={20} className="text-gray-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 text-xs font-semibold rounded-md bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 shadow-2xs cursor-pointer inline-flex items-center gap-1"
                  >
                    <Upload size={12} />
                    <span>Upload Image File</span>
                  </button>
                  {(imageFile || imageUrl) && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImageUrl('');
                        setRemoveImage(true);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="px-2 py-1 text-xs font-semibold rounded-md text-rose-600 hover:bg-rose-50 cursor-pointer inline-flex items-center gap-1"
                    >
                      <Trash2 size={12} />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setImageFile(file);
                      setRemoveImage(false);
                    }
                  }}
                />
                <input
                  type="url"
                  placeholder="Or enter image URL (https://...)"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setRemoveImage(false);
                  }}
                  className="mt-1.5 w-full px-2 py-1 bg-white border border-gray-200 rounded text-[11px] focus:ring-1 focus:ring-emerald-500 font-mono text-gray-600"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-1.5 rounded-lg bg-[#006837] hover:bg-[#00532c] text-white text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
