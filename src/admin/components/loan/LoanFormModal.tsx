import { useState, useRef } from 'react';
import {
  Landmark,
  Layers,
  Users,
  FileText,
  Plus,
  Trash2,
  X,
  Upload,
  ExternalLink,
  Paperclip,
  Check,
  Building,
  Coins,
} from 'lucide-react';
import RichTextEditor from '../RichTextEditor';
import { useConfirm } from '../ConfirmDialog';
import { generateSlug } from '../../../utils/slug';
import { loanService } from '../../../services/loan.service';
import type { Loan, LoanLookups, LoanPdfAttachment, StagedAttachment } from './types';

interface LoanFormModalProps {
  editingLoan: Loan | null;
  lookups: LoanLookups;
  onClose: () => void;
  onSaved: (message: string) => void;
  onLoanUpdated: (updatedLoan: Loan) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export default function LoanFormModal({
  editingLoan,
  lookups,
  onClose,
  onSaved,
  onLoanUpdated,
  onSuccess,
  onError,
}: LoanFormModalProps) {
  const { confirm } = useConfirm();
  const { sectors, beneficiaries, mainBranches, subCategories, pdfTypes } = lookups;

  const [currentLoan, setCurrentLoan] = useState<Loan | null>(editingLoan);
  const initialBranchId = editingLoan?.mainBranchId || mainBranches[0]?.id || '';
  const initialFirstSub = subCategories.find((s) => s.mainBranchId === initialBranchId);

  const [institutionName, setInstitutionName] = useState(editingLoan?.institutionName || '');
  const [ministryOrParentOrg, setMinistryOrParentOrg] = useState(
    editingLoan?.ministryOrParentOrg || ''
  );
  const [programNameSi, setProgramNameSi] = useState(editingLoan?.programNameSi || '');
  const [programNameEn, setProgramNameEn] = useState(editingLoan?.programNameEn || '');
  const [slug, setSlug] = useState(editingLoan?.slug || '');
  const [sectorId, setSectorId] = useState(editingLoan?.sectorId || sectors[0]?.id || '');
  const [targetBeneficiaryId, setTargetBeneficiaryId] = useState(
    editingLoan?.targetBeneficiaryId || beneficiaries[0]?.id || ''
  );
  const [mainBranchId, setMainBranchId] = useState(initialBranchId);
  const [subCategoryId, setSubCategoryId] = useState(
    editingLoan?.subCategoryId || initialFirstSub?.id || subCategories[0]?.id || ''
  );
  const [maxLoanAmount, setMaxLoanAmount] = useState(editingLoan?.maxLoanAmount || '');
  const [annualInterestRate, setAnnualInterestRate] = useState(
    editingLoan?.annualInterestRate || ''
  );
  const [repaymentPeriod, setRepaymentPeriod] = useState(editingLoan?.repaymentPeriod || '');
  const [gracePeriod, setGracePeriod] = useState(editingLoan?.gracePeriod || '');
  const [benefitOrValue, setBenefitOrValue] = useState(
    editingLoan?.benefitOrValue ||
      editingLoan?.benefitOrValueSi ||
      editingLoan?.benefitOrValueEn ||
      ''
  );
  const [institutionContribution, setInstitutionContribution] = useState(
    editingLoan?.institutionContribution !== undefined &&
      editingLoan?.institutionContribution !== null
      ? String(editingLoan.institutionContribution)
      : '100'
  );
  const [farmerContribution, setFarmerContribution] = useState(
    editingLoan?.farmerContribution !== undefined && editingLoan?.farmerContribution !== null
      ? String(editingLoan.farmerContribution)
      : '0'
  );
  const [closingDate, setClosingDate] = useState(
    editingLoan?.closingDate ? editingLoan.closingDate.substring(0, 10) : ''
  );
  const [isOngoing, setIsOngoing] = useState(Boolean(editingLoan?.isOngoing));
  const [isActive, setIsActive] = useState(
    editingLoan?.isActive !== undefined ? Boolean(editingLoan.isActive) : true
  );
  const [descriptionSi, setDescriptionSi] = useState(
    editingLoan?.descriptionSi || editingLoan?.description || ''
  );
  const [descriptionEn, setDescriptionEn] = useState(editingLoan?.descriptionEn || '');
  const [additionalDetails, setAdditionalDetails] = useState(
    editingLoan?.additionalDetails || editingLoan?.additionalDetailsSi || ''
  );
  const [eligibilityCriteriaSi, setEligibilityCriteriaSi] = useState(
    editingLoan?.eligibilityCriteriaSi || editingLoan?.eligibilityCriteria || ''
  );
  const [eligibilityCriteriaEn, setEligibilityCriteriaEn] = useState(
    editingLoan?.eligibilityCriteriaEn || ''
  );
  const [requiredDocumentsSi, setRequiredDocumentsSi] = useState(
    editingLoan?.requiredDocumentsSi || editingLoan?.requiredDocuments || ''
  );
  const [requiredDocumentsEn, setRequiredDocumentsEn] = useState(
    editingLoan?.requiredDocumentsEn || ''
  );
  const [howToApplySi, setHowToApplySi] = useState(
    editingLoan?.howToApplySi || editingLoan?.howToApply || ''
  );
  const [howToApplyEn, setHowToApplyEn] = useState(editingLoan?.howToApplyEn || '');
  const [activeGuidelineLang, setActiveGuidelineLang] = useState<'si' | 'en' | 'all'>(() => {
    if (!editingLoan) return 'si';
    if (
      editingLoan.eligibilityCriteriaSi ||
      editingLoan.requiredDocumentsSi ||
      editingLoan.howToApplySi
    ) {
      return 'si';
    }
    if (
      editingLoan.eligibilityCriteriaEn ||
      editingLoan.requiredDocumentsEn ||
      editingLoan.howToApplyEn
    ) {
      return 'en';
    }
    return 'si';
  });
  const [hotline, setHotline] = useState(editingLoan?.hotline || '');
  const [email, setEmail] = useState(editingLoan?.email || '');
  const [website, setWebsite] = useState(editingLoan?.website || '');
  const [authorityAddress, setAuthorityAddress] = useState(editingLoan?.authorityAddress || '');
  const [logoBadgeUrl, setLogoBadgeUrl] = useState(editingLoan?.logoBadgeUrl || '');
  const [coverBannerUrl, setCoverBannerUrl] = useState(editingLoan?.coverBannerUrl || '');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [removeBanner, setRemoveBanner] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inline / Staged PDF Attachments
  const [stagedAttachments, setStagedAttachments] = useState<StagedAttachment[]>([]);
  const [inlineAttName, setInlineAttName] = useState('');
  const [inlineAttPdfTypeId, setInlineAttPdfTypeId] = useState(pdfTypes[0]?.id || '');
  const [inlineAttFile, setInlineAttFile] = useState<File | null>(null);
  const [inlineAttFileUrl, setInlineAttFileUrl] = useState('');
  const [isUploadingInlineAtt, setIsUploadingInlineAtt] = useState(false);

  const fileInputRefLogo = useRef<HTMLInputElement>(null);
  const fileInputRefBanner = useRef<HTMLInputElement>(null);
  const fileInputRefInlineAtt = useRef<HTMLInputElement>(null);

  const modalAvailableSubCategories = subCategories.filter(
    (s) => s.mainBranchId === mainBranchId
  );

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoBadgeUrl('');
    setRemoveLogo(true);
    if (fileInputRefLogo.current) fileInputRefLogo.current.value = '';
  };

  const handleRemoveBanner = () => {
    setBannerFile(null);
    setCoverBannerUrl('');
    setRemoveBanner(true);
    if (fileInputRefBanner.current) fileInputRefBanner.current.value = '';
  };

  const handleAddInlineDocument = async () => {
    if (!inlineAttName.trim()) {
      onError('Please enter a title for the PDF document');
      return;
    }
    if (!inlineAttFile && !inlineAttFileUrl.trim()) {
      onError('Please select a PDF file or provide a direct file URL');
      return;
    }

    const typeId = inlineAttPdfTypeId || pdfTypes[0]?.id || '';

    if (currentLoan) {
      setIsUploadingInlineAtt(true);
      try {
        const formData = new FormData();
        formData.append('name', inlineAttName.trim());
        formData.append('pdfTypeId', typeId);
        if (inlineAttFile) formData.append('file', inlineAttFile);
        if (inlineAttFileUrl) formData.append('fileUrl', inlineAttFileUrl.trim());

        const newAtt: LoanPdfAttachment | null = await loanService.addAttachment(
          currentLoan.id,
          formData
        );
        if (newAtt) {
          const updatedLoan: Loan = {
            ...currentLoan,
            pdfAttachments: [...(currentLoan.pdfAttachments || []), newAtt],
          };
          setCurrentLoan(updatedLoan);
          onLoanUpdated(updatedLoan);
        }
        onSuccess('PDF document attached successfully');

        setInlineAttName('');
        setInlineAttFile(null);
        setInlineAttFileUrl('');
        if (fileInputRefInlineAtt.current) fileInputRefInlineAtt.current.value = '';
      } catch (err: unknown) {
        onError(err instanceof Error ? err.message : 'Error attaching document');
      } finally {
        setIsUploadingInlineAtt(false);
      }
    } else {
      const selectedType = pdfTypes.find((t) => t.id === typeId);
      const newStaged: StagedAttachment = {
        id: `staged-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        name: inlineAttName.trim(),
        pdfTypeId: typeId,
        pdfTypeName: selectedType?.nameEn || selectedType?.nameSi || 'Document',
        file: inlineAttFile,
        fileUrl: inlineAttFileUrl.trim(),
        fileSize: inlineAttFile
          ? `${(inlineAttFile.size / 1024).toFixed(1)} KB`
          : inlineAttFileUrl
          ? 'Link'
          : '—',
      };
      setStagedAttachments((prev) => [...prev, newStaged]);
      setInlineAttName('');
      setInlineAttFile(null);
      setInlineAttFileUrl('');
      if (fileInputRefInlineAtt.current) fileInputRefInlineAtt.current.value = '';
    }
  };

  const handleRemoveStagedDocument = (tempId: string) => {
    setStagedAttachments((prev) => prev.filter((a) => a.id !== tempId));
  };

  const handleDeleteInlineAttachment = async (attachmentId: string, name: string) => {
    const confirmed = await confirm({
      title: 'Delete Document?',
      message: `Are you sure you want to delete "${name}"?`,
      confirmText: 'Delete File',
      type: 'danger',
    });
    if (!confirmed) return;

    try {
      await loanService.deleteAttachment(attachmentId);
      onSuccess('Document deleted successfully');
      if (currentLoan) {
        const updatedLoan: Loan = {
          ...currentLoan,
          pdfAttachments: (currentLoan.pdfAttachments || []).filter((a) => a.id !== attachmentId),
        };
        setCurrentLoan(updatedLoan);
        onLoanUpdated(updatedLoan);
      }
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Error deleting file');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const slugToSend = slug.trim() || generateSlug(programNameEn || programNameSi);
    if (!slugToSend) {
      onError('Slug is required. Please provide a slug.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('institutionName', institutionName.trim());
      formData.append('ministryOrParentOrg', ministryOrParentOrg.trim());
      formData.append('programNameSi', programNameSi.trim());
      formData.append('programNameEn', programNameEn.trim());
      formData.append('slug', slugToSend);
      formData.append('sectorId', sectorId);
      formData.append('targetBeneficiaryId', targetBeneficiaryId);
      formData.append('mainBranchId', mainBranchId);
      formData.append('subCategoryId', subCategoryId);
      formData.append('maxLoanAmount', maxLoanAmount.trim());
      formData.append('annualInterestRate', annualInterestRate.trim());
      formData.append('repaymentPeriod', repaymentPeriod.trim());
      formData.append('gracePeriod', gracePeriod.trim());
      formData.append('benefitOrValue', benefitOrValue.trim());
      formData.append('benefitOrValueSi', benefitOrValue.trim());
      formData.append('institutionContribution', institutionContribution.trim());
      formData.append('farmerContribution', farmerContribution.trim());
      if (closingDate) formData.append('closingDate', closingDate);
      formData.append('isOngoing', String(isOngoing));
      formData.append('isActive', String(isActive));
      formData.append('descriptionSi', descriptionSi);
      formData.append('descriptionEn', descriptionEn);
      formData.append('description', descriptionSi || descriptionEn);
      formData.append('additionalDetails', additionalDetails);
      formData.append('eligibilityCriteriaSi', eligibilityCriteriaSi);
      formData.append('eligibilityCriteriaEn', eligibilityCriteriaEn);
      formData.append('eligibilityCriteria', eligibilityCriteriaSi || eligibilityCriteriaEn);
      formData.append('requiredDocumentsSi', requiredDocumentsSi);
      formData.append('requiredDocumentsEn', requiredDocumentsEn);
      formData.append('requiredDocuments', requiredDocumentsSi || requiredDocumentsEn);
      formData.append('howToApplySi', howToApplySi);
      formData.append('howToApplyEn', howToApplyEn);
      formData.append('howToApply', howToApplySi || howToApplyEn);
      formData.append('hotline', hotline.trim());
      formData.append('email', email.trim());
      formData.append('website', website.trim());
      formData.append('authorityAddress', authorityAddress.trim());

      if (removeLogo || (!logoBadgeUrl && !logoFile)) {
        formData.append('removeLogo', 'true');
      } else if (logoBadgeUrl) {
        formData.append('logoBadgeUrl', logoBadgeUrl);
      }
      if (logoFile) formData.append('logoBadge', logoFile);

      if (removeBanner || (!coverBannerUrl && !bannerFile)) {
        formData.append('removeBanner', 'true');
      } else if (coverBannerUrl) {
        formData.append('coverBannerUrl', coverBannerUrl);
      }
      if (bannerFile) formData.append('coverBanner', bannerFile);

      const savedLoan = await loanService.saveLoan(formData, currentLoan?.id);

      if (!currentLoan && savedLoan?.id && stagedAttachments.length > 0) {
        for (const att of stagedAttachments) {
          try {
            const attFormData = new FormData();
            attFormData.append('name', att.name);
            attFormData.append('pdfTypeId', att.pdfTypeId);
            if (att.file) attFormData.append('file', att.file);
            if (att.fileUrl) attFormData.append('fileUrl', att.fileUrl);

            await loanService.addAttachment(savedLoan.id, attFormData);
          } catch (attErr) {
            console.error('Error uploading staged PDF attachment:', attErr);
          }
        }
      }

      onSaved(currentLoan ? 'Loan scheme updated successfully' : 'Loan scheme created successfully');
      onClose();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Error saving loan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentSubCat = subCategories.find((s) => s.id === subCategoryId);
  const isLoanSection =
    !currentSubCat ||
    currentSubCat.slug === 'loans' ||
    currentSubCat.nameEn?.toLowerCase() === 'loans';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[94vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden my-auto animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Landmark size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                {currentLoan ? 'Edit Loan Scheme' : 'Add New Agricultural Loan Scheme'}
              </h2>
              <p className="text-[10px] text-gray-500 font-medium">
                Configure loan facility details, categories, interest rates, and application
                guidelines
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200/60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Section 1: Basic Scheme & Institution Info */}
          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/40 space-y-3">
            <div className="font-bold text-gray-800 text-xs flex items-center gap-1.5 border-b border-gray-200 pb-1.5">
              <Building size={14} className="text-emerald-600" />
              <span>1. Institution & Program Identity</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Bank / Institution Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bank of Ceylon / People's Bank / Regional Development Bank"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Ministry or Parent Organization
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ministry of Agriculture / Central Bank of Sri Lanka"
                  value={ministryOrParentOrg}
                  onChange={(e) => setMinistryOrParentOrg(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Program Name (Sinhala)
                </label>
                <input
                  type="text"
                  placeholder="e.g. නව කෘෂිකාර්මික ණය යෝජනා ක්‍රමය"
                  value={programNameSi}
                  onChange={(e) => setProgramNameSi(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Program Name (English)
                </label>
                <input
                  type="text"
                  placeholder="e.g. New Comprehensive Rural Credit Scheme (NCRCS)"
                  value={programNameEn}
                  onChange={(e) => {
                    const englishName = e.target.value;
                    setProgramNameEn(englishName);
                    setSlug(generateSlug(englishName));
                  }}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-gray-700 mb-0.5">
                  URL Slug (Auto-generated from English Name - Editable){' '}
                  <span className="text-rose-500">*</span>
                </label>
                <p className="text-[10px] text-gray-500 mb-1">
                  Slug is generated from the English name above. You can customize or change it
                  anytime.
                </p>
                <input
                  type="text"
                  required
                  placeholder="e.g. ncrcs-agricultural-loan"
                  value={slug}
                  onChange={(e) => setSlug(generateSlug(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono text-gray-800 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Taxonomy & Categories */}
          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/40 space-y-3">
            <div className="font-bold text-gray-800 text-xs flex items-center gap-1.5 border-b border-gray-200 pb-1.5">
              <Layers size={14} className="text-emerald-600" />
              <span>2. Sector & Target Beneficiary Mapping</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Sector</label>
                <select
                  value={sectorId}
                  onChange={(e) => setSectorId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="">Select Sector (Optional)</option>
                  {sectors.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameEn} ({s.nameSi})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Target Beneficiary
                </label>
                <select
                  value={targetBeneficiaryId}
                  onChange={(e) => setTargetBeneficiaryId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="">Select Beneficiary (Optional)</option>
                  {beneficiaries.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nameEn} ({b.nameSi})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  1. ප්‍රධාන අංශය (Main Branch) *
                </label>
                <select
                  value={mainBranchId}
                  onChange={(e) => {
                    const newBranch = e.target.value;
                    setMainBranchId(newBranch);
                    const firstSub = subCategories.find((s) => s.mainBranchId === newBranch);
                    setSubCategoryId(firstSub?.id || '');
                  }}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="">ප්‍රධාන අංශය තෝරන්න (Select Main Branch)</option>
                  {mainBranches.map((mb, idx) => (
                    <option key={mb.id} value={mb.id}>
                      {mb.nameSi ? `${idx + 1}. ${mb.nameSi} (${mb.nameEn})` : mb.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  2. උප වර්ගීකරණය (Sub-Category) *
                </label>
                <select
                  value={subCategoryId}
                  onChange={(e) => setSubCategoryId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="">උප වර්ගීකරණය තෝරන්න (Select Sub Category)</option>
                  {modalAvailableSubCategories.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.nameSi ? `${sc.nameSi} (${sc.nameEn})` : sc.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Dynamic Section 3: Loans vs Material Support / Grants */}
          {isLoanSection ? (
            <div className="border border-blue-200 rounded-xl p-3.5 bg-blue-50/20 space-y-3">
              <div className="font-bold text-blue-900 text-xs flex items-center gap-1.5 border-b border-blue-100 pb-1.5">
                <Building size={14} className="text-blue-700" />
                <span>🏛️ ණය පහසුකම් සතු විස්තර</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    උපරිම ණය මුදල (Max Loan)
                  </label>
                  <input
                    type="text"
                    placeholder="උදා: රු. 5,000,000"
                    value={maxLoanAmount}
                    onChange={(e) => setMaxLoanAmount(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    වාර්ෂික පොලී අනුපාතිකය
                  </label>
                  <input
                    type="text"
                    placeholder="උදා: 6.5%"
                    value={annualInterestRate}
                    onChange={(e) => setAnnualInterestRate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    ආපසු ගෙවීමේ කාලය
                  </label>
                  <input
                    type="text"
                    placeholder="උදා: වසර 5ක්"
                    value={repaymentPeriod}
                    onChange={(e) => setRepaymentPeriod(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    සහන කාලය (Grace Period)
                  </label>
                  <input
                    type="text"
                    placeholder="උදා: මාස 6ක්"
                    value={gracePeriod}
                    onChange={(e) => setGracePeriod(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  අමතර විස්තර (Additional Details){' '}
                  <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="උදා: විශේෂ පොලී සහන, ණය ඇප කොන්දේසි හෝ අතිරේක තොරතුරු..."
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>
          ) : (
            <div className="border border-amber-200 rounded-xl p-3.5 bg-amber-50/20 space-y-3">
              <div className="font-bold text-amber-900 text-xs flex items-center gap-1.5 border-b border-amber-100 pb-1.5">
                <span>🎁 ආධාර / ප්‍රදාන සහ ද්‍රව්‍යමය පංගු විස්තර</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    ලබා දෙන ප්‍රතිලාභය / වටිනාකම
                  </label>
                  <input
                    type="text"
                    placeholder="උදා: නොමිලේ පැල 50ක් / රු. ලක්ෂ 25 ප්‍රදානය"
                    value={benefitOrValue}
                    onChange={(e) => setBenefitOrValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    ආයතනයේ දායකත්වය (%)
                  </label>
                  <input
                    type="number"
                    placeholder="100"
                    value={institutionContribution}
                    onChange={(e) => setInstitutionContribution(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    ගොවියාගේ දායකත්වය (%)
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={farmerContribution}
                    onChange={(e) => setFarmerContribution(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  අමතර විස්තර (Additional Details){' '}
                  <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="උදා: විශේෂ කොන්දේසි, වාරික සහන, අතිරේක සේවා හෝ යෙදවුම් විස්තර..."
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>
            </div>
          )}

          {/* Deadlines & Status */}
          <div className="border border-gray-200 rounded-xl p-3 bg-gray-50/40">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Closing Date
                </label>
                <input
                  type="date"
                  value={closingDate}
                  onChange={(e) => setClosingDate(e.target.value)}
                  disabled={isOngoing}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-gray-100 disabled:text-gray-400"
                />
              </div>

              <div className="flex items-center gap-4 sm:col-span-2 pt-4">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isOngoing}
                    onChange={(e) => {
                      setIsOngoing(e.target.checked);
                      if (e.target.checked) setClosingDate('');
                    }}
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-gray-800">
                    Ongoing Facility (නොකඩවා ක්‍රියාත්මක වන වැඩසටහනකි)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-gray-800">
                    Publish / Active Status
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 4: Imagery & Badges */}
          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/40 space-y-3">
            <div className="font-bold text-gray-800 text-xs flex items-center gap-1.5 border-b border-gray-200 pb-1.5">
              <Upload size={14} className="text-emerald-600" />
              <span>4. Imagery, Institution Logo & Cover Banner</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Logo Badge */}
              <div className="border border-gray-200 bg-white rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Bank / Scheme Logo Badge
                  </label>
                  {(logoFile || logoBadgeUrl) && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="inline-flex items-center gap-1 text-[10px] text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 transition-colors cursor-pointer"
                      title="Remove logo image"
                    >
                      <Trash2 size={11} />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {logoFile ? (
                    <div className="w-12 h-12 rounded border border-emerald-300 bg-emerald-50 text-emerald-700 flex flex-col items-center justify-center font-bold text-[9px] shrink-0 text-center p-1">
                      <span className="truncate max-w-[44px]">{logoFile.name}</span>
                      <span className="text-[8px] text-emerald-600">Selected</span>
                    </div>
                  ) : logoBadgeUrl ? (
                    <img
                      src={logoBadgeUrl}
                      alt=""
                      className="w-12 h-12 rounded object-cover border border-gray-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
                      <Coins size={20} />
                    </div>
                  )}
                  <div className="flex-1 space-y-1.5">
                    <input
                      ref={fileInputRefLogo}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setLogoFile(e.target.files[0]);
                          setRemoveLogo(false);
                        }
                      }}
                      className="text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                    />
                    <input
                      type="text"
                      placeholder="Or direct Logo URL..."
                      value={logoBadgeUrl}
                      onChange={(e) => {
                        setLogoBadgeUrl(e.target.value);
                        if (e.target.value) setRemoveLogo(false);
                      }}
                      className="w-full px-2 py-1 bg-white border border-gray-200 rounded text-[11px] focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Cover Banner */}
              <div className="border border-gray-200 bg-white rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Cover Banner Image
                  </label>
                  {(bannerFile || coverBannerUrl) && (
                    <button
                      type="button"
                      onClick={handleRemoveBanner}
                      className="inline-flex items-center gap-1 text-[10px] text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 transition-colors cursor-pointer"
                      title="Remove cover banner"
                    >
                      <Trash2 size={11} />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {bannerFile ? (
                    <div className="w-12 h-12 rounded border border-emerald-300 bg-emerald-50 text-emerald-700 flex flex-col items-center justify-center font-bold text-[9px] shrink-0 text-center p-1">
                      <span className="truncate max-w-[44px]">{bannerFile.name}</span>
                      <span className="text-[8px] text-emerald-600">Selected</span>
                    </div>
                  ) : coverBannerUrl ? (
                    <img
                      src={coverBannerUrl}
                      alt=""
                      className="w-12 h-12 rounded object-cover border border-gray-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
                      <Upload size={20} />
                    </div>
                  )}
                  <div className="flex-1 space-y-1.5">
                    <input
                      ref={fileInputRefBanner}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setBannerFile(e.target.files[0]);
                          setRemoveBanner(false);
                        }
                      }}
                      className="text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                    />
                    <input
                      type="text"
                      placeholder="Or direct Banner URL..."
                      value={coverBannerUrl}
                      onChange={(e) => {
                        setCoverBannerUrl(e.target.value);
                        if (e.target.value) setRemoveBanner(false);
                      }}
                      className="w-full px-2 py-1 bg-white border border-gray-200 rounded text-[11px] focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Guidelines, Eligibility & Application */}
          <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/40 space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b border-gray-200 pb-2.5 gap-2">
              <div className="flex items-center gap-1.5 font-bold text-gray-800 text-xs">
                <FileText size={15} className="text-emerald-600" />
                <span>
                  5. Program Overview, Eligibility Criteria, Required Documents & How to Apply
                </span>
              </div>

              <div className="flex items-center gap-1 bg-gray-200/70 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveGuidelineLang('si')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeGuidelineLang === 'si'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>🇱🇰 සිංහල (Sinhala)</span>
                  {(descriptionSi ||
                    eligibilityCriteriaSi ||
                    requiredDocumentsSi ||
                    howToApplySi) && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGuidelineLang('en')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeGuidelineLang === 'en'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>🇬🇧 English</span>
                  {(descriptionEn ||
                    eligibilityCriteriaEn ||
                    requiredDocumentsEn ||
                    howToApplyEn) && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGuidelineLang('all')}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    activeGuidelineLang === 'all'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  title="View both Sinhala and English editors"
                >
                  <span>Both (දෙකම)</span>
                </button>
              </div>
            </div>

            {/* 0. Program Overview / Description */}
            <div className="space-y-3">
              {(activeGuidelineLang === 'si' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>විස්තරය (Program Overview / Description)</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                        සිංහල
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={descriptionSi}
                    onChange={setDescriptionSi}
                    placeholder="e.g. මෙම ණය / ආධාර යෝජනා ක්‍රමයේ මූලික අරමුණ, පසුබිම සහ ලබාදෙන සහන පිළිබඳ හැඳින්වීම..."
                    minHeight="140px"
                  />
                </div>
              )}

              {(activeGuidelineLang === 'en' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>Program Overview / Description</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-bold">
                        English
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={descriptionEn}
                    onChange={setDescriptionEn}
                    placeholder="e.g. Brief introduction and general overview of this financial facility or support scheme..."
                    minHeight="140px"
                  />
                </div>
              )}
            </div>

            {/* 1. Eligibility Criteria */}
            <div className="space-y-3">
              {(activeGuidelineLang === 'si' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>Eligibility Criteria (සුදුසුකම්)</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                        සිංහල
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={eligibilityCriteriaSi}
                    onChange={setEligibilityCriteriaSi}
                    placeholder="e.g. ශ්‍රී ලාංකික පුරවැසියෙකු වීම, වයස අවුරුදු 18 සම්පූර්ණ වී තිබීම, කෘෂිකාර්මික ඉඩමක් සතුව පැවතීම..."
                    minHeight="140px"
                  />
                </div>
              )}

              {(activeGuidelineLang === 'en' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>Eligibility Criteria</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-bold">
                        English
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={eligibilityCriteriaEn}
                    onChange={setEligibilityCriteriaEn}
                    placeholder="e.g. Must be a citizen of Sri Lanka, aged 18 or above, possessing agricultural land..."
                    minHeight="140px"
                  />
                </div>
              )}
            </div>

            {/* 2. Required Documents */}
            <div className="space-y-3 pt-1">
              {(activeGuidelineLang === 'si' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>Required Documents (අවශ්‍ය ලියකියවිලි)</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                        සිංහල
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={requiredDocumentsSi}
                    onChange={setRequiredDocumentsSi}
                    placeholder="e.g. ජාතික හැඳුනුම්පත් පිටපතක්, ඉඩම් ඔප්පුවේ සහතික කළ පිටපතක්, වගා සැලැස්ම හෝ ව්‍යාපාර වාර්තාව..."
                    minHeight="140px"
                  />
                </div>
              )}

              {(activeGuidelineLang === 'en' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>Required Documents</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-bold">
                        English
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={requiredDocumentsEn}
                    onChange={setRequiredDocumentsEn}
                    placeholder="e.g. Copy of National Identity Card (NIC), certified land deed copy, crop cultivation plan or business report..."
                    minHeight="140px"
                  />
                </div>
              )}
            </div>

            {/* 3. How to Apply */}
            <div className="space-y-3 pt-1">
              {(activeGuidelineLang === 'si' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>How to Apply (අයදුම් කරන ආකාරය)</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                        සිංහල
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={howToApplySi}
                    onChange={setHowToApplySi}
                    placeholder="e.g. ළඟම පිහිටි ලංකා බැංකු ශාඛාවට හෝ ගොවිජන සේවා මධ්‍යස්ථානයේ කෘෂිකර්ම පර්යේෂණ නිෂ්පාදන සහකාර මුණගැසෙන්න..."
                    minHeight="140px"
                  />
                </div>
              )}

              {(activeGuidelineLang === 'en' || activeGuidelineLang === 'all') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-800 flex items-center gap-1.5">
                      <span>How to Apply</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-bold">
                        English
                      </span>
                    </label>
                  </div>
                  <RichTextEditor
                    value={howToApplyEn}
                    onChange={setHowToApplyEn}
                    placeholder="e.g. Visit the nearest Bank of Ceylon branch or contact the Agricultural Research & Production Assistant at your Agrarian Services Centre..."
                    minHeight="140px"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Section 6: Official Contacts & Authority */}
          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/40 space-y-3">
            <div className="font-bold text-gray-800 text-xs flex items-center gap-1.5 border-b border-gray-200 pb-1.5">
              <Users size={14} className="text-emerald-600" />
              <span>6. Official Contacts & Location Details</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Hotline / Phone Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1920 / 011-2868920"
                  value={hotline}
                  onChange={(e) => setHotline(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Official Email
                </label>
                <input
                  type="email"
                  placeholder="e.g. loans@agrimin.gov.lk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Official Website / Portal Link
                </label>
                <input
                  type="text"
                  placeholder="e.g. https://www.boc.lk/agricultural-credit"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Authority Address
                </label>
                <input
                  type="text"
                  placeholder="e.g. 'Govijana Mandiraya', Rajamalwatta Road, Battaramulla"
                  value={authorityAddress}
                  onChange={(e) => setAuthorityAddress(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 7: Associated PDF Documents */}
          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/40 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200 pb-1.5">
              <div className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                <Paperclip size={14} className="text-emerald-600" />
                <span>
                  7. අදාළ PDF ලේඛන සහ බාගැනීම් (PDF Documents & Attachments)
                  {currentLoan
                    ? ` (${currentLoan.pdfAttachments?.length || 0})`
                    : ` (${stagedAttachments.length})`}
                </span>
              </div>
              <span className="text-[10px] text-gray-500 font-normal">
                {currentLoan
                  ? 'වෙනම ස්ථාන වලට නොගොස් මෙතැනින්ම PDF එකතු කරන්න හෝ ඉවත් කරන්න'
                  : 'ණය ක්‍රමය Create කිරීමත් සමඟම මෙම PDF ගොනු එක් වේ'}
              </span>
            </div>

            {/* Inline Add Document Form */}
            <div className="bg-white p-3 rounded-lg border border-gray-200 space-y-2.5">
              <div className="text-[11px] font-bold text-gray-700 flex items-center gap-1.5">
                <Plus size={13} className="text-emerald-600" />
                <span>අලුත් PDF ලේඛනයක් එක් කරන්න (Add New PDF Document)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    ලේඛනයේ නම (Document Title) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. අයදුම්පත / Application Form (Sinhala)"
                    value={inlineAttName}
                    onChange={(e) => setInlineAttName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    ලේඛන වර්ගය (Document Category) *
                  </label>
                  <select
                    value={inlineAttPdfTypeId || pdfTypes[0]?.id || ''}
                    onChange={(e) => setInlineAttPdfTypeId(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    {pdfTypes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nameEn} {t.nameSi ? `(${t.nameSi})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    PDF ගොනුව තෝරන්න (Select PDF File)
                  </label>
                  <input
                    type="file"
                    ref={fileInputRefInlineAtt}
                    accept="application/pdf,.pdf"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setInlineAttFile(e.target.files[0]);
                        if (!inlineAttName.trim()) {
                          const cleanName = e.target.files[0].name.replace(/\.[^/.]+$/, '');
                          setInlineAttName(cleanName);
                        }
                      }
                    }}
                    className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    හෝ Direct File URL (විකල්ප)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://example.com/document.pdf"
                      value={inlineAttFileUrl}
                      onChange={(e) => setInlineAttFileUrl(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={handleAddInlineDocument}
                      disabled={isUploadingInlineAtt}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50 flex items-center gap-1 shadow-xs transition-colors"
                    >
                      {isUploadingInlineAtt ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Plus size={13} />
                      )}
                      <span>{currentLoan ? 'Upload & Add' : '+ Add to Loan'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Table of PDF Documents */}
            {currentLoan ? (
              <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                <table className="w-full text-left text-xs text-gray-700">
                  <thead className="bg-gray-50/90 border-b border-gray-200">
                    <tr>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                        Document Title
                      </th>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                        Category
                      </th>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                        Size
                      </th>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {!currentLoan.pdfAttachments || currentLoan.pdfAttachments.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-gray-400 text-xs">
                          තවමත් PDF ලේඛන එකතු කර නොමැත.
                        </td>
                      </tr>
                    ) : (
                      currentLoan.pdfAttachments.map((att) => (
                        <tr key={att.id} className="hover:bg-gray-50/60 transition-colors">
                          <td
                            className="px-3 py-1.5 font-semibold text-gray-900 truncate max-w-[220px]"
                            title={att.name}
                          >
                            {att.name}
                          </td>
                          <td className="px-3 py-1.5 whitespace-nowrap">
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                              {att.pdfType?.nameEn || 'Document'}
                            </span>
                          </td>
                          <td className="px-3 py-1.5 text-gray-500 font-mono text-[10px] whitespace-nowrap">
                            {att.fileSize || '—'}
                          </td>
                          <td className="px-3 py-1.5 text-right whitespace-nowrap">
                            <a
                              href={att.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 hover:bg-gray-100 text-blue-600 rounded transition-colors inline-block mr-1"
                              title="Open PDF"
                            >
                              <ExternalLink size={14} />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteInlineAttachment(att.id, att.name)}
                              className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                              title="Delete document"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                <table className="w-full text-left text-xs text-gray-700">
                  <thead className="bg-gray-50/90 border-b border-gray-200">
                    <tr>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                        Document Title
                      </th>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                        Category
                      </th>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                        File / Source
                      </th>
                      <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {stagedAttachments.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-gray-400 text-xs">
                          තවමත් PDF ලේඛන එකතු කර නොමැත. ඉහතින් Document Title එක සහ PDF file එක තෝරා
                          &quot;+ Add to Loan&quot; ක්ලික් කරන්න.
                        </td>
                      </tr>
                    ) : (
                      stagedAttachments.map((staged) => (
                        <tr key={staged.id} className="hover:bg-gray-50/60 transition-colors">
                          <td
                            className="px-3 py-1.5 font-semibold text-gray-900 truncate max-w-[220px]"
                            title={staged.name}
                          >
                            {staged.name}
                          </td>
                          <td className="px-3 py-1.5 whitespace-nowrap">
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {staged.pdfTypeName}
                            </span>
                          </td>
                          <td className="px-3 py-1.5 text-gray-500 font-mono text-[10px] whitespace-nowrap truncate max-w-[150px]">
                            {staged.file?.name || staged.fileUrl || 'File attached'} (
                            {staged.fileSize})
                          </td>
                          <td className="px-3 py-1.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleRemoveStagedDocument(staged.id)}
                              className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                              title="Remove document"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Modal Footer Controls */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-1.5 rounded-lg bg-[#006837] hover:bg-[#00532c] text-white text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check size={14} />
                  <span>{currentLoan ? 'Update Loan Scheme' : 'Publish Loan Scheme'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
