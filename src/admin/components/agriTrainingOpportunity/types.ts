export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getAdminAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const generateFrontendSlug = (text: string): string => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

export interface AgriOpportunityLookupItem {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  _count?: {
    opportunities: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AgriOpportunityQualificationLink {
  id: string;
  slug: string;
  opportunityId: string;
  qualificationId: string;
  qualification?: AgriOpportunityLookupItem;
  createdAt?: string;
}

export interface AgriOpportunityCurriculumModule {
  id?: string;
  slug?: string;
  titleEn: string;
  titleSi: string;
  order: number;
}

export interface AgriOpportunityDocumentItem {
  id?: string;
  slug?: string;
  nameEn: string;
  nameSi: string;
  pdfUrl: string;
}

export interface AgriOpportunityUserSummary {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  avatar?: string | null;
  role?: string;
}

export interface AgriOpportunityItem {
  id: string;
  slug: string;
  instituteNameEn: string;
  instituteNameSi: string;
  positionTitleEn: string;
  positionTitleSi: string;
  addressEn: string;
  addressSi: string;
  totalSlots: number;
  openSlots: number;
  stipend?: string | number | null;
  supervisorTitleEn?: string | null;
  supervisorTitleSi?: string | null;
  isNaitaApproved: boolean;
  coverPhotoUrl?: string | null;
  logoUrl?: string | null;
  applicationDeadline?: string | null;
  phone: string;
  whatsappNumber: string;
  email: string;
  descriptionEn: string;
  descriptionSi: string;
  districtEn: string;
  districtSi: string;
  sectorId?: string | null;
  fieldId?: string | null;
  durationId?: string | null;
  accommodationId?: string | null;
  userId?: string | null;
  sector?: AgriOpportunityLookupItem | null;
  field?: AgriOpportunityLookupItem | null;
  duration?: AgriOpportunityLookupItem | null;
  accommodation?: AgriOpportunityLookupItem | null;
  user?: AgriOpportunityUserSummary | null;
  qualifications?: AgriOpportunityQualificationLink[];
  curriculumModules?: AgriOpportunityCurriculumModule[];
  documents?: AgriOpportunityDocumentItem[];
  _count?: {
    applications?: number;
  };
  isActive: boolean;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AgriOpportunityFormOptions {
  sectors: AgriOpportunityLookupItem[];
  fields: AgriOpportunityLookupItem[];
  durations: AgriOpportunityLookupItem[];
  accommodations: AgriOpportunityLookupItem[];
  qualifications: AgriOpportunityLookupItem[];
}

export type LookupTabKey =
  | 'sectors'
  | 'fields'
  | 'durations'
  | 'accommodations'
  | 'qualifications';

export interface LookupConfig {
  key: LookupTabKey;
  typeParam: string;
  endpoint: string;
  pluralLabel: string;
  singularLabel: string;
}

export const LOOKUP_CONFIGS: Record<LookupTabKey, LookupConfig> = {
  sectors: {
    key: 'sectors',
    typeParam: 'sector',
    endpoint: 'agri-training-opportunity-sectors',
    pluralLabel: 'Sectors',
    singularLabel: 'Sector',
  },
  fields: {
    key: 'fields',
    typeParam: 'field',
    endpoint: 'agri-training-opportunity-fields',
    pluralLabel: 'Fields',
    singularLabel: 'Field',
  },
  durations: {
    key: 'durations',
    typeParam: 'duration',
    endpoint: 'agri-training-opportunity-durations',
    pluralLabel: 'Durations',
    singularLabel: 'Duration',
  },
  accommodations: {
    key: 'accommodations',
    typeParam: 'accommodation',
    endpoint: 'agri-training-opportunity-accommodations',
    pluralLabel: 'Accommodations',
    singularLabel: 'Accommodation',
  },
  qualifications: {
    key: 'qualifications',
    typeParam: 'qualification',
    endpoint: 'agri-training-opportunity-qualifications',
    pluralLabel: 'Qualifications',
    singularLabel: 'Qualification',
  },
};

export type SlugStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

export type AgriOpportunityApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AgriOpportunityApplicationOpportunitySummary {
  id: string;
  slug: string;
  instituteNameEn: string;
  instituteNameSi: string;
  positionTitleEn: string;
  positionTitleSi: string;
  districtEn: string;
  districtSi: string;
  totalSlots: number;
  openSlots: number;
  stipend?: string | number | null;
  applicationDeadline?: string | null;
  isNaitaApproved: boolean;
  phone?: string | null;
  whatsappNumber?: string | null;
  email?: string | null;
  logoUrl?: string | null;
  coverPhotoUrl?: string | null;
  duration?: { id: string; nameEn: string; nameSi: string } | null;
  sector?: { id: string; nameEn: string; nameSi: string } | null;
  field?: { id: string; nameEn: string; nameSi: string } | null;
}

export interface AgriOpportunityApplicationItem {
  id: string;
  opportunityId: string;
  userId: string;
  studentFullName: string;
  educationalInstitute: string;
  qualificationLevel: string;
  phoneWhatsapp: string;
  availableStartMonth: string;
  specialNotes?: string | null;
  cvUrl?: string | null;
  cvFileName?: string | null;
  status: AgriOpportunityApplicationStatus;
  adminNote?: string | null;
  reviewedById?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  opportunity?: AgriOpportunityApplicationOpportunitySummary | null;
  user?: AgriOpportunityUserSummary | null;
}
