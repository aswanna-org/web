import { useState, useEffect, useRef, useMemo } from 'react';
import type React from 'react';
import { getDistricts } from 'sl-gnd-dsd-districts';
import {
  X,
  Save,
  Upload,
  Image as ImageIcon,
  FileText,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ExternalLink,
  BookOpen,
  Award,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import RichTextEditor from '../RichTextEditor';
import AgriOpportunityLookupModal from './AgriOpportunityLookupModal';
import {
  API_BASE_URL,
  getAdminAuthHeaders,
  generateFrontendSlug,
  LOOKUP_CONFIGS,
  type AgriOpportunityItem,
  type AgriOpportunityFormOptions,
  type AgriOpportunityLookupItem,
  type AgriOpportunityCurriculumModule,
  type AgriOpportunityDocumentItem,
  type LookupTabKey,
  type SlugStatus,
} from './types';

interface AgriOpportunityFormModalProps {
  isOpen: boolean;
  editingItem?: AgriOpportunityItem | null;
  options: AgriOpportunityFormOptions;
  mode?: 'admin' | 'user';
  onClose: () => void;
  onSaved: (message: string) => void;
  onOptionsChanged: () => void;
}

interface DocumentDraft extends AgriOpportunityDocumentItem {
  uploading?: boolean;
  uploadError?: string;
}

export default function AgriOpportunityFormModal({
  isOpen,
  editingItem,
  options,
  mode = 'admin',
  onClose,
  onSaved,
  onOptionsChanged,
}: AgriOpportunityFormModalProps) {
  const isUserMode = mode === 'user';
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  // Core bilingual & text fields
  const [instituteNameEn, setInstituteNameEn] = useState('');
  const [instituteNameSi, setInstituteNameSi] = useState('');
  const [positionTitleEn, setPositionTitleEn] = useState('');
  const [positionTitleSi, setPositionTitleSi] = useState('');
  const [addressEn, setAddressEn] = useState('');
  const [addressSi, setAddressSi] = useState('');
  const [supervisorTitleEn, setSupervisorTitleEn] = useState('');
  const [supervisorTitleSi, setSupervisorTitleSi] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionSi, setDescriptionSi] = useState('');

  // Slug state
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [slugStatus, setSlugStatus] = useState<SlugStatus>('idle');
  const [slugMessage, setSlugMessage] = useState('');

  // Numeric, Date, Contact, Toggles
  const [totalSlots, setTotalSlots] = useState('1');
  const [openSlots, setOpenSlots] = useState('1');
  const [stipend, setStipend] = useState('');
  const [applicationDeadline, setApplicationDeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [isNaitaApproved, setIsNaitaApproved] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Foreign keys & sl-gnd District
  const [sectorId, setSectorId] = useState('');
  const [fieldId, setFieldId] = useState('');
  const [durationId, setDurationId] = useState('');
  const [districtEn, setDistrictEn] = useState('');
  const [districtSi, setDistrictSi] = useState('');
  const [accommodationId, setAccommodationId] = useState('');

  const slDistricts = useMemo(() => {
    try {
      return getDistricts();
    } catch {
      return [];
    }
  }, []);

  // Nested relations
  const [qualificationIds, setQualificationIds] = useState<string[]>([]);
  const [curriculumModules, setCurriculumModules] = useState<AgriOpportunityCurriculumModule[]>([]);
  const [documents, setDocuments] = useState<DocumentDraft[]>([]);

  // Media uploads
  const [coverPhotoUrl, setCoverPhotoUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState('');
  const [logoUploadError, setLogoUploadError] = useState('');

  // Quick-add lookup popup state
  const [quickAddKey, setQuickAddKey] = useState<LookupTabKey | null>(null);

  // Form submission & errors
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const isHydratedRef = useRef(false);

  const draftStorageKey = editingItem
    ? `agri_opportunity_draft_edit_${editingItem.id}`
    : `agri_opportunity_draft_create_${mode}`;

  const resetFormFields = () => {
    setInstituteNameEn('');
    setInstituteNameSi('');
    setPositionTitleEn('');
    setPositionTitleSi('');
    setAddressEn('');
    setAddressSi('');
    setSupervisorTitleEn('');
    setSupervisorTitleSi('');
    setDescriptionEn('');
    setDescriptionSi('');
    setSlug('');
    setSlugManuallyEdited(false);
    setSlugStatus('idle');
    setSlugMessage('');

    setTotalSlots('5');
    setOpenSlots('5');
    setStipend('');
    setApplicationDeadline('');
    setPhone('');
    setWhatsappNumber('');
    setEmail('');
    setIsNaitaApproved(false);
    setIsActive(true);

    setSectorId('');
    setFieldId('');
    setDurationId('');
    setDistrictEn('');
    setDistrictSi('');
    setAccommodationId('');

    setCoverPhotoUrl('');
    setLogoUrl('');
    setQualificationIds([]);
    setCurriculumModules([]);
    setDocuments([]);
    setCoverUploadError('');
    setLogoUploadError('');
    setFieldErrors({});
    setApiError(null);
  };

  // Hydrate form when opened (restoring saved draft so entered data is never lost until submitted)
  useEffect(() => {
    if (!isOpen) {
      isHydratedRef.current = false;
      return;
    }

    let restoredFromDraft = false;
    try {
      const rawDraft = localStorage.getItem(draftStorageKey);
      if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d && typeof d === 'object') {
          setInstituteNameEn(d.instituteNameEn ?? '');
          setInstituteNameSi(d.instituteNameSi ?? '');
          setPositionTitleEn(d.positionTitleEn ?? '');
          setPositionTitleSi(d.positionTitleSi ?? '');
          setAddressEn(d.addressEn ?? '');
          setAddressSi(d.addressSi ?? '');
          setSupervisorTitleEn(d.supervisorTitleEn ?? '');
          setSupervisorTitleSi(d.supervisorTitleSi ?? '');
          setDescriptionEn(d.descriptionEn ?? '');
          setDescriptionSi(d.descriptionSi ?? '');
          setSlug(d.slug ?? '');
          setSlugManuallyEdited(Boolean(d.slugManuallyEdited));
          setSlugStatus('idle');
          setSlugMessage('');

          setTotalSlots(d.totalSlots ?? '5');
          setOpenSlots(d.openSlots ?? '5');
          setStipend(d.stipend ?? '');
          setApplicationDeadline(d.applicationDeadline ?? '');
          setPhone(d.phone ?? '');
          setWhatsappNumber(d.whatsappNumber ?? '');
          setEmail(d.email ?? '');
          setIsNaitaApproved(Boolean(d.isNaitaApproved));
          setIsActive(d.isActive !== false);

          setSectorId(d.sectorId ?? '');
          setFieldId(d.fieldId ?? '');
          setDurationId(d.durationId ?? '');
          setDistrictEn(d.districtEn ?? '');
          setDistrictSi(d.districtSi ?? '');
          setAccommodationId(d.accommodationId ?? '');

          setCoverPhotoUrl(d.coverPhotoUrl ?? '');
          setLogoUrl(d.logoUrl ?? '');
          setQualificationIds(Array.isArray(d.qualificationIds) ? d.qualificationIds : []);
          setCurriculumModules(Array.isArray(d.curriculumModules) ? d.curriculumModules : []);
          setDocuments(
            Array.isArray(d.documents)
              ? d.documents.map((doc: any) => ({
                  id: doc.id,
                  slug: doc.slug,
                  nameEn: doc.nameEn || '',
                  nameSi: doc.nameSi || '',
                  pdfUrl: doc.pdfUrl || '',
                }))
              : []
          );
          restoredFromDraft = true;
          setHasSavedDraft(true);
        }
      }
    } catch {
      // ignore corrupted draft
    }

    if (!restoredFromDraft) {
      setHasSavedDraft(false);
      if (editingItem) {
        setInstituteNameEn(editingItem.instituteNameEn || '');
        setInstituteNameSi(editingItem.instituteNameSi || '');
        setPositionTitleEn(editingItem.positionTitleEn || '');
        setPositionTitleSi(editingItem.positionTitleSi || '');
        setAddressEn(editingItem.addressEn || '');
        setAddressSi(editingItem.addressSi || '');
        setSupervisorTitleEn(editingItem.supervisorTitleEn || '');
        setSupervisorTitleSi(editingItem.supervisorTitleSi || '');
        setDescriptionEn(editingItem.descriptionEn || '');
        setDescriptionSi(editingItem.descriptionSi || '');
        setSlug(editingItem.slug || '');
        setSlugManuallyEdited(true);
        setSlugStatus('available');
        setSlugMessage('Current slug is valid.');

        setTotalSlots(String(editingItem.totalSlots ?? 1));
        setOpenSlots(String(editingItem.openSlots ?? 1));
        setStipend(
          editingItem.stipend !== null && editingItem.stipend !== undefined ? String(editingItem.stipend) : ''
        );
        setApplicationDeadline(
          editingItem.applicationDeadline
            ? new Date(editingItem.applicationDeadline).toISOString().split('T')[0]
            : ''
        );
        setPhone(editingItem.phone || '');
        setWhatsappNumber(editingItem.whatsappNumber || '');
        setEmail(editingItem.email || '');
        setIsNaitaApproved(Boolean(editingItem.isNaitaApproved));
        setIsActive(editingItem.isActive !== false);

        setSectorId(editingItem.sectorId || '');
        setFieldId(editingItem.fieldId || '');
        setDurationId(editingItem.durationId || '');
        setDistrictEn(editingItem.districtEn || '');
        setDistrictSi(editingItem.districtSi || '');
        setAccommodationId(editingItem.accommodationId || '');

        setCoverPhotoUrl(editingItem.coverPhotoUrl || '');
        setLogoUrl(editingItem.logoUrl || '');

        setQualificationIds(
          (editingItem.qualifications || []).map((q) => q.qualificationId).filter(Boolean)
        );
        setCurriculumModules(
          (editingItem.curriculumModules || [])
            .slice()
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((m, idx) => ({
              id: m.id,
              slug: m.slug,
              titleEn: m.titleEn,
              titleSi: m.titleSi,
              order: m.order ?? idx,
            }))
        );
        setDocuments(
          (editingItem.documents || []).map((d) => ({
            id: d.id,
            slug: d.slug,
            nameEn: d.nameEn,
            nameSi: d.nameSi,
            pdfUrl: d.pdfUrl,
          }))
        );
      } else {
        resetFormFields();
      }
    }

    setCoverUploadError('');
    setLogoUploadError('');
    setFieldErrors({});
    setApiError(null);

    // Enable auto-saving draft right after hydration settles
    const t = setTimeout(() => {
      isHydratedRef.current = true;
    }, 0);
    return () => clearTimeout(t);
  }, [isOpen, editingItem, draftStorageKey]);

  // Continuously persist entered data to localStorage until submitted
  useEffect(() => {
    if (!isOpen || !isHydratedRef.current) return;
    try {
      const draftPayload = {
        instituteNameEn,
        instituteNameSi,
        positionTitleEn,
        positionTitleSi,
        addressEn,
        addressSi,
        supervisorTitleEn,
        supervisorTitleSi,
        descriptionEn,
        descriptionSi,
        slug,
        slugManuallyEdited,
        totalSlots,
        openSlots,
        stipend,
        applicationDeadline,
        phone,
        whatsappNumber,
        email,
        isNaitaApproved,
        isActive,
        sectorId,
        fieldId,
        durationId,
        districtEn,
        districtSi,
        accommodationId,
        coverPhotoUrl,
        logoUrl,
        qualificationIds,
        curriculumModules,
        documents: documents.map((d) => ({
          id: d.id,
          slug: d.slug,
          nameEn: d.nameEn,
          nameSi: d.nameSi,
          pdfUrl: d.pdfUrl,
        })),
      };
      localStorage.setItem(draftStorageKey, JSON.stringify(draftPayload));
      setHasSavedDraft(true);
    } catch {
      // ignore storage quota error
    }
  }, [
    isOpen,
    draftStorageKey,
    instituteNameEn,
    instituteNameSi,
    positionTitleEn,
    positionTitleSi,
    addressEn,
    addressSi,
    supervisorTitleEn,
    supervisorTitleSi,
    descriptionEn,
    descriptionSi,
    slug,
    slugManuallyEdited,
    totalSlots,
    openSlots,
    stipend,
    applicationDeadline,
    phone,
    whatsappNumber,
    email,
    isNaitaApproved,
    isActive,
    sectorId,
    fieldId,
    durationId,
    districtEn,
    districtSi,
    accommodationId,
    coverPhotoUrl,
    logoUrl,
    qualificationIds,
    curriculumModules,
    documents,
  ]);

  // Frontend auto slug generation from Institute + Position (English)
  useEffect(() => {
    if (!isOpen || slugManuallyEdited) return;
    const baseText = [instituteNameEn.trim(), positionTitleEn.trim()].filter(Boolean).join(' ');
    setSlug(generateFrontendSlug(baseText));
  }, [instituteNameEn, positionTitleEn, isOpen, slugManuallyEdited]);

  // Live backend slug verification (debounced)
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

    if (editingItem && normalized === editingItem.slug) {
      setSlugStatus('available');
      setSlugMessage('Current slug is valid.');
      return;
    }

    let cancelled = false;
    setSlugStatus('checking');
    setSlugMessage('Checking availability...');

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ slug: normalized });
        if (editingItem?.id) params.append('excludeId', editingItem.id);

        const res = await fetch(
          `${API_BASE_URL}/agri-training-opportunities/check-slug?${params.toString()}`
        );
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok) {
          setSlugStatus('invalid');
          setSlugMessage(json.error || 'Could not verify slug.');
          return;
        }

        if (json.available) {
          setSlugStatus('available');
          setSlugMessage(json.message || 'Slug is available.');
        } else {
          setSlugStatus('taken');
          setSlugMessage(json.message || 'This slug is already taken.');
        }
      } catch {
        if (!cancelled) {
          setSlugStatus('invalid');
          setSlugMessage('Network error while verifying slug.');
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug, isOpen, editingItem]);

  if (!isOpen) return null;

  const clearFieldError = (key: string) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  // File Uploads
  const handleUploadImage = async (
    file: File,
    kind: 'cover' | 'logo'
  ) => {
    if (!file.type.startsWith('image/')) {
      const msg = 'Please select a valid image file (JPG, PNG, WEBP, GIF).';
      if (kind === 'cover') setCoverUploadError(msg);
      else setLogoUploadError(msg);
      return;
    }

    if (kind === 'cover') {
      setUploadingCover(true);
      setCoverUploadError('');
    } else {
      setUploadingLogo(true);
      setLogoUploadError('');
    }

    try {
      const formData = new FormData();
      formData.append(kind === 'cover' ? 'coverPhoto' : 'logo', file);

      const endpoint =
        kind === 'cover'
          ? `${API_BASE_URL}/agri-training-opportunities/upload-cover`
          : `${API_BASE_URL}/agri-training-opportunities/upload-logo`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: getAdminAuthHeaders(),
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || json.details || `Failed to upload ${kind} image.`);
      }

      if (kind === 'cover') setCoverPhotoUrl(json.fileUrl || '');
      else setLogoUrl(json.fileUrl || '');
    } catch (err: any) {
      const msg = err.message || 'Image upload failed.';
      if (kind === 'cover') setCoverUploadError(msg);
      else setLogoUploadError(msg);
    } finally {
      if (kind === 'cover') setUploadingCover(false);
      else setUploadingLogo(false);
    }
  };

  const handleUploadDocumentPdf = async (index: number, file: File) => {
    const ext = file.name.toLowerCase();
    if (file.type !== 'application/pdf' && !ext.endsWith('.pdf')) {
      setDocuments((prev) =>
        prev.map((doc, idx) =>
          idx === index ? { ...doc, uploadError: 'Only PDF files are allowed.' } : doc
        )
      );
      return;
    }

    setDocuments((prev) =>
      prev.map((doc, idx) =>
        idx === index ? { ...doc, uploading: true, uploadError: '' } : doc
      )
    );

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE_URL}/agri-training-opportunities/upload-document`, {
        method: 'POST',
        headers: getAdminAuthHeaders(),
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || json.details || 'Failed to upload PDF document.');
      }

      const uploadedUrl = json.pdfUrl || json.fileUrl || '';
      setDocuments((prev) =>
        prev.map((doc, idx) =>
          idx === index
            ? {
                ...doc,
                pdfUrl: uploadedUrl,
                nameEn: doc.nameEn || file.name.replace(/\.pdf$/i, ''),
                uploading: false,
                uploadError: '',
              }
            : doc
        )
      );
      clearFieldError(`doc_${index}`);
    } catch (err: any) {
      setDocuments((prev) =>
        prev.map((doc, idx) =>
          idx === index
            ? { ...doc, uploading: false, uploadError: err.message || 'Upload failed.' }
            : doc
        )
      );
    }
  };

  // Qualification toggle
  const toggleQualification = (id: string) => {
    setQualificationIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Curriculum modules helpers
  const addModuleRow = () => {
    setCurriculumModules((prev) => [
      ...prev,
      { titleEn: '', titleSi: '', order: prev.length + 1 },
    ]);
  };

  const moveModule = (index: number, direction: -1 | 1) => {
    setCurriculumModules((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy.map((m, i) => ({ ...m, order: i + 1 }));
    });
  };

  // Documents helpers
  const addDocumentRow = () => {
    setDocuments((prev) => [...prev, { nameEn: '', nameSi: '', pdfUrl: '' }]);
  };

  // Quick-Add Lookup callback
  const handleQuickLookupSaved = (savedItem: AgriOpportunityLookupItem) => {
    if (!quickAddKey) return;
    if (quickAddKey === 'sectors') {
      setSectorId(savedItem.id);
      clearFieldError('sectorId');
    } else if (quickAddKey === 'fields') {
      setFieldId(savedItem.id);
      clearFieldError('fieldId');
    } else if (quickAddKey === 'durations') {
      setDurationId(savedItem.id);
      clearFieldError('durationId');
    } else if (quickAddKey === 'accommodations') {
      setAccommodationId(savedItem.id);
    } else if (quickAddKey === 'qualifications') {
      setQualificationIds((prev) =>
        prev.includes(savedItem.id) ? prev : [...prev, savedItem.id]
      );
    }
    onOptionsChanged();
  };

  // Validate & Submit (no fields are compulsory — only check format if provided)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const errors: Record<string, string> = {};

    const normalizedSlug = slug.trim() ? generateFrontendSlug(slug) : '';
    if (normalizedSlug && slugStatus === 'taken') {
      errors.slug = slugMessage || 'This slug is already in use.';
    } else if (normalizedSlug && slugStatus === 'checking') {
      errors.slug = 'Please wait a moment while slug availability is checked.';
    }

    const parsedTotal = totalSlots.trim() !== '' ? parseInt(totalSlots, 10) : 1;
    const parsedOpen = openSlots.trim() !== '' ? parseInt(openSlots, 10) : parsedTotal;
    if (totalSlots.trim() !== '' && (Number.isNaN(parsedTotal) || parsedTotal < 0)) {
      errors.totalSlots = 'Total slots must be 0 or greater.';
    }
    if (openSlots.trim() !== '' && (Number.isNaN(parsedOpen) || parsedOpen < 0)) {
      errors.openSlots = 'Open slots must be 0 or greater.';
    }

    if (stipend.trim() !== '') {
      const parsedStipend = Number(stipend);
      if (!Number.isFinite(parsedStipend) || parsedStipend < 0) {
        errors.stipend = 'Stipend must be a valid non-negative amount.';
      }
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (uploadingCover || uploadingLogo || documents.some((d) => d.uploading)) {
      errors.uploads = 'Please wait until all file uploads finish.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setApiError('Please fix the highlighted fields before saving.');
      scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);
    try {
      // Verify custom slug availability only when user supplied one
      if (normalizedSlug && (!editingItem || normalizedSlug !== editingItem.slug)) {
        const params = new URLSearchParams({ slug: normalizedSlug });
        if (editingItem?.id) params.append('excludeId', editingItem.id);
        const verifyRes = await fetch(
          `${API_BASE_URL}/agri-training-opportunities/check-slug?${params.toString()}`
        );
        const verifyJson = await verifyRes.json();
        if (!verifyRes.ok || !verifyJson.available) {
          const msg = verifyJson.message || verifyJson.error || 'This slug is already in use.';
          setSlugStatus('taken');
          setSlugMessage(msg);
          setFieldErrors({ slug: msg });
          setApiError(msg);
          scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          setSaving(false);
          return;
        }
      }

      const validModules = curriculumModules
        .filter((m) => m.titleEn.trim() || m.titleSi.trim())
        .map((m, i) => ({
          titleEn: m.titleEn.trim() || m.titleSi.trim(),
          titleSi: m.titleSi.trim() || m.titleEn.trim(),
          order: i + 1,
        }));

      const validDocuments = documents
        .filter((d) => d.pdfUrl.trim())
        .map((d) => ({
          nameEn: d.nameEn.trim() || d.nameSi.trim() || 'Document',
          nameSi: d.nameSi.trim() || d.nameEn.trim() || 'ලේඛනය',
          pdfUrl: d.pdfUrl.trim(),
        }));

      const payload = {
        ...(normalizedSlug ? { slug: normalizedSlug } : {}),
        instituteNameEn: instituteNameEn.trim(),
        instituteNameSi: instituteNameSi.trim(),
        positionTitleEn: positionTitleEn.trim(),
        positionTitleSi: positionTitleSi.trim(),
        addressEn: addressEn.trim(),
        addressSi: addressSi.trim(),
        supervisorTitleEn: supervisorTitleEn.trim() || null,
        supervisorTitleSi: supervisorTitleSi.trim() || null,
        totalSlots: parsedTotal,
        openSlots: parsedOpen,
        stipend: stipend.trim() !== '' ? Number(stipend) : null,
        isNaitaApproved,
        isActive,
        coverPhotoUrl: coverPhotoUrl || null,
        logoUrl: logoUrl || null,
        applicationDeadline: applicationDeadline || null,
        phone: phone.trim(),
        whatsappNumber: whatsappNumber.trim(),
        email: email.trim(),
        descriptionEn,
        descriptionSi,
        sectorId: sectorId || null,
        fieldId: fieldId || null,
        durationId: durationId || null,
        districtEn: districtEn.trim(),
        districtSi: districtSi.trim() || districtEn.trim(),
        accommodationId: accommodationId || null,
        qualificationIds,
        curriculumModules: validModules,
        documents: validDocuments,
      };

      const url = editingItem
        ? `${API_BASE_URL}/agri-training-opportunities/${editingItem.id}`
        : `${API_BASE_URL}/agri-training-opportunities`;
      const method = editingItem ? 'PUT' : 'POST';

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
        throw new Error(json.error || json.details || 'Failed to save training opportunity.');
      }

      // Clear saved draft ONLY after successful submission
      try {
        localStorage.removeItem(draftStorageKey);
      } catch {
        // ignore
      }
      isHydratedRef.current = false;
      setHasSavedDraft(false);
      resetFormFields();

      onSaved(
        json.message ||
          (editingItem
            ? 'Agri training opportunity updated successfully.'
            : isUserMode
            ? 'Training opportunity submitted for Admin approval. You can track it in your User Dashboard.'
            : 'Agri training opportunity created successfully.')
      );
      onClose();
    } catch (err: any) {
      setApiError(err.message || 'An unexpected error occurred while saving.');
      scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (errKey?: string) =>
    `w-full px-3 py-1.5 rounded-lg border text-xs outline-none transition ${
      errKey && fieldErrors[errKey]
        ? 'border-red-400 bg-red-50/40 focus:ring-2 focus:ring-red-200'
        : 'border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
    }`;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-2 sm:p-4">
        <div className="bg-white w-[96vw] max-w-7xl rounded-2xl shadow-2xl border border-gray-200 flex flex-col max-h-[94vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Sticky Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-gray-50/90 shrink-0">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-gray-900">
                {editingItem
                  ? isUserMode
                    ? 'Edit Your Training Opportunity'
                    : 'Edit Agri Training Opportunity'
                  : isUserMode
                  ? 'Post a New Agri Training Opportunity'
                  : 'Add New Agri Training Opportunity'}
              </h2>
              <p className="text-[11px] text-gray-500">
                {isUserMode
                  ? 'Submit your institute or farm training program. Once approved by an Admin, it will be displayed publicly and student applications will appear in your User Dashboard.'
                  : 'Fill in the training opportunity details below and attach any photos or PDF brochures.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Scrollable Body */}
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div ref={scrollBodyRef} className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* User Approval Notice */}
              {isUserMode && !editingItem && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
                  <div className="space-y-0.5">
                    <p className="font-bold">Admin Approval Required / පරිපාලක අනුමැතිය අවශ්‍යයි</p>
                    <p className="text-[11px] leading-relaxed">
                      Your submitted opportunity will appear on the public page once approved by an Aswanna Administrator. You can track approval status and view student applications from your User Dashboard.
                    </p>
                  </div>
                </div>
              )}

              {/* Top Error Summary */}
              {apiError && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">{apiError}</p>
                    {Object.keys(fieldErrors).length > 0 && (
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                        {Object.values(fieldErrors).slice(0, 6).map((msg, idx) => (
                          <li key={idx}>{msg}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* Section 1: Basic Information */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2">
                  1. Basic Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Institute Name (English)
                    </label>
                    <input
                      type="text"
                      value={instituteNameEn}
                      onChange={(e) => {
                        setInstituteNameEn(e.target.value);
                        clearFieldError('instituteNameEn');
                      }}
                      placeholder="e.g. Department of Agriculture - Peradeniya"
                      className={inputClass('instituteNameEn')}
                    />
                    {fieldErrors.instituteNameEn && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.instituteNameEn}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Institute Name (Sinhala / සිංහල)
                    </label>
                    <input
                      type="text"
                      value={instituteNameSi}
                      onChange={(e) => {
                        setInstituteNameSi(e.target.value);
                        clearFieldError('instituteNameSi');
                      }}
                      placeholder="උදා: කෘෂිකර්ම දෙපාර්තමේන්තුව - පේරාදෙණිය"
                      className={inputClass('instituteNameSi')}
                    />
                    {fieldErrors.instituteNameSi && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.instituteNameSi}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Position / Training Title (English)
                    </label>
                    <input
                      type="text"
                      value={positionTitleEn}
                      onChange={(e) => {
                        setPositionTitleEn(e.target.value);
                        clearFieldError('positionTitleEn');
                      }}
                      placeholder="e.g. Greenhouse Management Trainee"
                      className={inputClass('positionTitleEn')}
                    />
                    {fieldErrors.positionTitleEn && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.positionTitleEn}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Position / Training Title (Sinhala / සිංහල)
                    </label>
                    <input
                      type="text"
                      value={positionTitleSi}
                      onChange={(e) => {
                        setPositionTitleSi(e.target.value);
                        clearFieldError('positionTitleSi');
                      }}
                      placeholder="උදා: හරිතාගාර කළමනාකරණ පුහුණුකරු"
                      className={inputClass('positionTitleSi')}
                    />
                    {fieldErrors.positionTitleSi && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.positionTitleSi}</p>
                    )}
                  </div>
                </div>

                {/* URL Slug */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-gray-700">
                      URL Slug
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const base = [instituteNameEn.trim(), positionTitleEn.trim()].filter(Boolean).join(' ');
                        setSlug(generateFrontendSlug(base));
                        setSlugManuallyEdited(false);
                        clearFieldError('slug');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                    >
                      <RefreshCw size={11} />
                      Regenerate from Title
                    </button>
                  </div>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                      clearFieldError('slug');
                    }}
                    placeholder="institute-position-slug"
                    className={`w-full px-3 py-1.5 rounded-lg border font-mono text-xs outline-none transition ${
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Address (English)
                    </label>
                    <input
                      type="text"
                      value={addressEn}
                      onChange={(e) => {
                        setAddressEn(e.target.value);
                        clearFieldError('addressEn');
                      }}
                      placeholder="Full training center address in English"
                      className={inputClass('addressEn')}
                    />
                    {fieldErrors.addressEn && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.addressEn}</p>
                    )}
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Address (Sinhala / සිංහල)
                    </label>
                    <input
                      type="text"
                      value={addressSi}
                      onChange={(e) => {
                        setAddressSi(e.target.value);
                        clearFieldError('addressSi');
                      }}
                      placeholder="පුහුණු ආයතනයේ සම්පූර්ණ ලිපිනය"
                      className={inputClass('addressSi')}
                    />
                    {fieldErrors.addressSi && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.addressSi}</p>
                    )}
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Supervisor Title (English)
                    </label>
                    <input
                      type="text"
                      value={supervisorTitleEn}
                      onChange={(e) => setSupervisorTitleEn(e.target.value)}
                      placeholder="e.g. Senior Agronomist (Optional)"
                      className={inputClass()}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Supervisor Title (Sinhala / සිංහල)
                    </label>
                    <input
                      type="text"
                      value={supervisorTitleSi}
                      onChange={(e) => setSupervisorTitleSi(e.target.value)}
                      placeholder="උදා: ජ්‍යෙෂ්ඨ කෘෂි විද්‍යාඥ (විකල්ප)"
                      className={inputClass()}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Classifications & Qualifications */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2">
                  2. Classifications, Location &amp; Required Qualifications
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Sector */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-gray-700">
                        Sector
                      </label>
                      {!isUserMode && (
                        <button
                          type="button"
                          onClick={() => setQuickAddKey('sectors')}
                          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <Plus size={11} /> Add New
                        </button>
                      )}
                    </div>
                    <select
                      value={sectorId}
                      onChange={(e) => {
                        setSectorId(e.target.value);
                        clearFieldError('sectorId');
                      }}
                      className={inputClass('sectorId')}
                    >
                      <option value="">-- Select Sector --</option>
                      {options.sectors.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nameEn} ({s.nameSi})
                        </option>
                      ))}
                    </select>
                    {fieldErrors.sectorId && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.sectorId}</p>
                    )}
                  </div>

                  {/* Field */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-gray-700">
                        Field
                      </label>
                      {!isUserMode && (
                        <button
                          type="button"
                          onClick={() => setQuickAddKey('fields')}
                          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <Plus size={11} /> Add New
                        </button>
                      )}
                    </div>
                    <select
                      value={fieldId}
                      onChange={(e) => {
                        setFieldId(e.target.value);
                        clearFieldError('fieldId');
                      }}
                      className={inputClass('fieldId')}
                    >
                      <option value="">-- Select Field --</option>
                      {options.fields.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.nameEn} ({f.nameSi})
                        </option>
                      ))}
                    </select>
                    {fieldErrors.fieldId && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.fieldId}</p>
                    )}
                  </div>

                  {/* Duration */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-gray-700">
                        Duration
                      </label>
                      {!isUserMode && (
                        <button
                          type="button"
                          onClick={() => setQuickAddKey('durations')}
                          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <Plus size={11} /> Add New
                        </button>
                      )}
                    </div>
                    <select
                      value={durationId}
                      onChange={(e) => {
                        setDurationId(e.target.value);
                        clearFieldError('durationId');
                      }}
                      className={inputClass('durationId')}
                    >
                      <option value="">-- Select Duration --</option>
                      {options.durations.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nameEn} ({d.nameSi})
                        </option>
                      ))}
                    </select>
                    {fieldErrors.durationId && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.durationId}</p>
                    )}
                  </div>

                  {/* District (sl-gnd-dsd-districts) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-gray-700">
                        District
                      </label>
                      <span className="text-[10px] font-medium text-gray-400">Sri Lanka Districts</span>
                    </div>
                    <select
                      value={districtEn}
                      onChange={(e) => {
                        const selectedEn = e.target.value;
                        const match = slDistricts.find((d) => d.nameEn === selectedEn);
                        setDistrictEn(selectedEn);
                        setDistrictSi(match?.nameSi || selectedEn);
                        clearFieldError('districtEn');
                      }}
                      className={inputClass('districtEn')}
                    >
                      <option value="">-- Select District --</option>
                      {slDistricts.map((d) => (
                        <option key={d.nameEn} value={d.nameEn}>
                          {d.nameEn} ({d.nameSi})
                        </option>
                      ))}
                    </select>
                    {fieldErrors.districtEn && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.districtEn}</p>
                    )}
                  </div>

                  {/* Accommodation (Optional) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-gray-700">
                        Accommodation (Optional)
                      </label>
                      {!isUserMode && (
                        <button
                          type="button"
                          onClick={() => setQuickAddKey('accommodations')}
                          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <Plus size={11} /> Add New
                        </button>
                      )}
                    </div>
                    <select
                      value={accommodationId}
                      onChange={(e) => setAccommodationId(e.target.value)}
                      className={inputClass()}
                    >
                      <option value="">-- None / Not Specified --</option>
                      {options.accommodations.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nameEn} ({a.nameSi})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Qualifications Multi-Select */}
                <div className="pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <label className="inline-flex items-center gap-1.5 font-semibold text-gray-700">
                      <Award size={13} className="text-emerald-700" />
                      Required Qualifications ({qualificationIds.length} selected)
                    </label>
                    {!isUserMode && (
                      <button
                        type="button"
                        onClick={() => setQuickAddKey('qualifications')}
                        className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        <Plus size={12} /> Add Qualification
                      </button>
                    )}
                  </div>
                  {options.qualifications.length === 0 ? (
                    <p className="text-[11px] text-gray-400 italic">
                      No qualifications configured yet. Click &ldquo;Add Qualification&rdquo; to create one.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {options.qualifications.map((q) => {
                        const selected = qualificationIds.includes(q.id);
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => toggleQualification(q.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                              selected
                                ? 'bg-emerald-700 text-white border-emerald-700 shadow-2xs'
                                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-emerald-400 hover:bg-emerald-50/40'
                            }`}
                          >
                            <span>{q.nameEn}</span>
                            <span className={selected ? 'text-emerald-200' : 'text-gray-400'}>
                              ({q.nameSi})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Slots, Stipend, Deadline & Contact */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2">
                  3. Slots, Stipend, Deadline &amp; Contact Info
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Total Slots
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={totalSlots}
                      onChange={(e) => {
                        setTotalSlots(e.target.value);
                        clearFieldError('totalSlots');
                      }}
                      className={inputClass('totalSlots')}
                    />
                    {fieldErrors.totalSlots && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.totalSlots}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Open Slots
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={openSlots}
                      onChange={(e) => {
                        setOpenSlots(e.target.value);
                        clearFieldError('openSlots');
                      }}
                      className={inputClass('openSlots')}
                    />
                    {fieldErrors.openSlots && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.openSlots}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Monthly Stipend (LKR)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={stipend}
                      onChange={(e) => {
                        setStipend(e.target.value);
                        clearFieldError('stipend');
                      }}
                      placeholder="e.g. 25000.00 (Optional)"
                      className={inputClass('stipend')}
                    />
                    {fieldErrors.stipend && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.stipend}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Application Deadline
                    </label>
                    <input
                      type="date"
                      value={applicationDeadline}
                      onChange={(e) => {
                        setApplicationDeadline(e.target.value);
                        clearFieldError('applicationDeadline');
                      }}
                      className={inputClass('applicationDeadline')}
                    />
                    {fieldErrors.applicationDeadline && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.applicationDeadline}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearFieldError('phone');
                      }}
                      placeholder="e.g. 0812388011"
                      className={inputClass('phone')}
                    />
                    {fieldErrors.phone && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => {
                        setWhatsappNumber(e.target.value);
                        clearFieldError('whatsappNumber');
                      }}
                      placeholder="e.g. 0771234567"
                      className={inputClass('whatsappNumber')}
                    />
                    {fieldErrors.whatsappNumber && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.whatsappNumber}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="training@institute.lk"
                      className={inputClass('email')}
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                {/* Toggles */}
                <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-gray-100">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isNaitaApproved}
                      onChange={(e) => setIsNaitaApproved(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="inline-flex items-center gap-1 font-semibold text-gray-800">
                      <ShieldCheck size={14} className="text-blue-600" />
                      NAITA Approved Training Program
                    </span>
                  </label>

                  {!isUserMode && (
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="font-semibold text-gray-800">
                        Active (Visible on Public Site)
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {/* Section 4: Media File Uploads (Cover Photo & Institute Logo) */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2">
                  4. Media Uploads (Cover Photo &amp; Institute Logo)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Cover Photo Upload */}
                  <div className="border border-dashed border-gray-300 rounded-xl p-3 bg-gray-50/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-700 inline-flex items-center gap-1.5">
                        <ImageIcon size={14} className="text-emerald-700" />
                        Cover Photo
                      </span>
                      {coverPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => setCoverPhotoUrl('')}
                          className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {coverPhotoUrl ? (
                      <div className="relative rounded-lg overflow-hidden border border-gray-200 bg-white h-32">
                        <img
                          src={coverPhotoUrl}
                          alt="Cover Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-32 rounded-lg border border-gray-200 bg-white flex flex-col items-center justify-center text-gray-400">
                        <ImageIcon size={24} className="mb-1 opacity-50" />
                        <span className="text-[11px]">No cover photo uploaded</span>
                      </div>
                    )}

                    <label className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-gray-300 hover:border-emerald-400 text-gray-700 font-semibold transition cursor-pointer">
                      {uploadingCover ? (
                        <Loader2 size={14} className="animate-spin text-emerald-700" />
                      ) : (
                        <Upload size={14} className="text-emerald-700" />
                      )}
                      <span>{uploadingCover ? 'Uploading Cover...' : 'Upload Cover Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingCover}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadImage(file, 'cover');
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {coverUploadError && (
                      <p className="text-[11px] text-red-600 flex items-center gap-1">
                        <AlertCircle size={11} />
                        {coverUploadError}
                      </p>
                    )}
                  </div>

                  {/* Institute Logo Upload */}
                  <div className="border border-dashed border-gray-300 rounded-xl p-3 bg-gray-50/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-700 inline-flex items-center gap-1.5">
                        <ImageIcon size={14} className="text-emerald-700" />
                        Institute Logo
                      </span>
                      {logoUrl && (
                        <button
                          type="button"
                          onClick={() => setLogoUrl('')}
                          className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {logoUrl ? (
                      <div className="relative rounded-lg overflow-hidden border border-gray-200 bg-white h-32 flex items-center justify-center p-2">
                        <img
                          src={logoUrl}
                          alt="Logo Preview"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="h-32 rounded-lg border border-gray-200 bg-white flex flex-col items-center justify-center text-gray-400">
                        <ImageIcon size={24} className="mb-1 opacity-50" />
                        <span className="text-[11px]">No logo uploaded</span>
                      </div>
                    )}

                    <label className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-gray-300 hover:border-emerald-400 text-gray-700 font-semibold transition cursor-pointer">
                      {uploadingLogo ? (
                        <Loader2 size={14} className="animate-spin text-emerald-700" />
                      ) : (
                        <Upload size={14} className="text-emerald-700" />
                      )}
                      <span>{uploadingLogo ? 'Uploading Logo...' : 'Upload Institute Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingLogo}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadImage(file, 'logo');
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {logoUploadError && (
                      <p className="text-[11px] text-red-600 flex items-center gap-1">
                        <AlertCircle size={11} />
                        {logoUploadError}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 5: Descriptions (Bilingual Rich Text) */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2">
                  5. Program Descriptions
                </h3>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Description (English)
                  </label>
                  <div className={fieldErrors.descriptionEn ? 'ring-2 ring-red-300 rounded-lg' : ''}>
                    <RichTextEditor
                      value={descriptionEn}
                      onChange={(val) => {
                        setDescriptionEn(val);
                        clearFieldError('descriptionEn');
                      }}
                      placeholder="Enter detailed English training overview, responsibilities, and benefits..."
                      minHeight="130px"
                    />
                  </div>
                  {fieldErrors.descriptionEn && (
                    <p className="text-[11px] text-red-600 mt-1">{fieldErrors.descriptionEn}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Description (Sinhala / සිංහල)
                  </label>
                  <div className={fieldErrors.descriptionSi ? 'ring-2 ring-red-300 rounded-lg' : ''}>
                    <RichTextEditor
                      value={descriptionSi}
                      onChange={(val) => {
                        setDescriptionSi(val);
                        clearFieldError('descriptionSi');
                      }}
                      placeholder="පුහුණු වැඩසටහන පිළිබඳ සම්පූර්ණ විස්තරය සිංහලෙන් ඇතුළත් කරන්න..."
                      minHeight="130px"
                    />
                  </div>
                  {fieldErrors.descriptionSi && (
                    <p className="text-[11px] text-red-600 mt-1">{fieldErrors.descriptionSi}</p>
                  )}
                </div>
              </div>

              {/* Section 6: Curriculum Modules */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 inline-flex items-center gap-1.5">
                    <BookOpen size={13} />
                    6. Curriculum Modules ({curriculumModules.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addModuleRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition cursor-pointer"
                  >
                    <Plus size={12} /> Add Module
                  </button>
                </div>

                {curriculumModules.length === 0 ? (
                  <p className="text-[11px] text-gray-400 italic">
                    No curriculum modules added yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {curriculumModules.map((mod, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg border border-gray-200 bg-gray-50/70 space-y-1.5"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                          <div className="md:col-span-1 flex items-center gap-1">
                            <span className="font-mono text-[11px] font-bold text-gray-500">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => moveModule(idx, -1)}
                              disabled={idx === 0}
                              className="p-0.5 text-gray-500 hover:text-gray-800 disabled:opacity-30 cursor-pointer"
                              title="Move up"
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveModule(idx, 1)}
                              disabled={idx === curriculumModules.length - 1}
                              className="p-0.5 text-gray-500 hover:text-gray-800 disabled:opacity-30 cursor-pointer"
                              title="Move down"
                            >
                              <ArrowDown size={12} />
                            </button>
                          </div>

                          <div className="md:col-span-5">
                            <input
                              type="text"
                              value={mod.titleEn}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCurriculumModules((prev) =>
                                  prev.map((m, i) => (i === idx ? { ...m, titleEn: val } : m))
                                );
                                clearFieldError(`mod_${idx}`);
                              }}
                              placeholder="Module Title (English)"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="md:col-span-5">
                            <input
                              type="text"
                              value={mod.titleSi}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCurriculumModules((prev) =>
                                  prev.map((m, i) => (i === idx ? { ...m, titleSi: val } : m))
                                );
                                clearFieldError(`mod_${idx}`);
                              }}
                              placeholder="මොඩියුලයේ නම (සිංහල)"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="md:col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                setCurriculumModules((prev) => prev.filter((_, i) => i !== idx));
                                clearFieldError(`mod_${idx}`);
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                              title="Remove module"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        {fieldErrors[`mod_${idx}`] && (
                          <p className="text-[11px] text-red-600">{fieldErrors[`mod_${idx}`]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 7: PDF Documents (Real File Upload) */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 inline-flex items-center gap-1.5">
                    <FileText size={13} />
                    7. PDF Documents &amp; Brochures ({documents.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addDocumentRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition cursor-pointer"
                  >
                    <Plus size={12} /> Add Document
                  </button>
                </div>

                {documents.length === 0 ? (
                  <p className="text-[11px] text-gray-400 italic">
                    No PDF documents attached. Click &ldquo;Add Document&rdquo; to upload brochures or application forms.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {documents.map((doc, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-gray-200 bg-gray-50/70 space-y-2"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                          <div className="md:col-span-4">
                            <input
                              type="text"
                              value={doc.nameEn}
                              onChange={(e) => {
                                const val = e.target.value;
                                setDocuments((prev) =>
                                  prev.map((d, i) => (i === idx ? { ...d, nameEn: val } : d))
                                );
                                clearFieldError(`doc_${idx}`);
                              }}
                              placeholder="Document Name (English)"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="md:col-span-4">
                            <input
                              type="text"
                              value={doc.nameSi}
                              onChange={(e) => {
                                const val = e.target.value;
                                setDocuments((prev) =>
                                  prev.map((d, i) => (i === idx ? { ...d, nameSi: val } : d))
                                );
                                clearFieldError(`doc_${idx}`);
                              }}
                              placeholder="ලේඛනයේ නම (සිංහල)"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="md:col-span-3 flex items-center gap-1.5">
                            <label className="inline-flex items-center justify-center gap-1.5 flex-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-gray-300 hover:border-emerald-400 text-gray-700 font-semibold transition cursor-pointer truncate">
                              {doc.uploading ? (
                                <Loader2 size={13} className="animate-spin text-emerald-700 shrink-0" />
                              ) : (
                                <Upload size={13} className="text-emerald-700 shrink-0" />
                              )}
                              <span className="truncate">
                                {doc.uploading
                                  ? 'Uploading...'
                                  : doc.pdfUrl
                                  ? 'Replace PDF'
                                  : 'Upload PDF'}
                              </span>
                              <input
                                type="file"
                                accept="application/pdf,.pdf"
                                className="hidden"
                                disabled={Boolean(doc.uploading)}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleUploadDocumentPdf(idx, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {doc.pdfUrl && (
                              <a
                                href={doc.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 shrink-0"
                                title="View Uploaded PDF"
                              >
                                <ExternalLink size={13} />
                              </a>
                            )}
                          </div>

                          <div className="md:col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                setDocuments((prev) => prev.filter((_, i) => i !== idx));
                                clearFieldError(`doc_${idx}`);
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                              title="Remove document"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {doc.pdfUrl && (
                          <p className="text-[10px] text-emerald-700 font-mono truncate">
                            ✓ Uploaded: {doc.pdfUrl}
                          </p>
                        )}
                        {doc.uploadError && (
                          <p className="text-[11px] text-red-600">{doc.uploadError}</p>
                        )}
                        {fieldErrors[`doc_${idx}`] && (
                          <p className="text-[11px] text-red-600">{fieldErrors[`doc_${idx}`]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-t border-gray-200 bg-gray-50/90 shrink-0 text-xs">
              <div className="flex items-center gap-2.5 text-[11px] text-gray-500">
                <span>All fields are optional — fill in whatever details you have.</span>
                {hasSavedDraft && (
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        localStorage.removeItem(draftStorageKey);
                      } catch {
                        // ignore
                      }
                      resetFormFields();
                      setHasSavedDraft(false);
                    }}
                    className="text-rose-600 hover:underline font-semibold cursor-pointer"
                  >
                    Clear Draft
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    saving ||
                    uploadingCover ||
                    uploadingLogo ||
                    documents.some((d) => d.uploading) ||
                    slugStatus === 'checking' ||
                    slugStatus === 'taken'
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold transition shadow-2xs cursor-pointer"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  <span>
                    {saving
                      ? 'Saving...'
                      : editingItem
                      ? 'Update Opportunity'
                      : isUserMode
                      ? 'Submit for Approval'
                      : 'Create Opportunity'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Quick-Add Lookup Popup */}
      {quickAddKey && (
        <AgriOpportunityLookupModal
          isOpen={Boolean(quickAddKey)}
          config={LOOKUP_CONFIGS[quickAddKey]}
          editingItem={null}
          onClose={() => setQuickAddKey(null)}
          onSaved={handleQuickLookupSaved}
        />
      )}
    </>
  );
}
