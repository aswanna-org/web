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

export interface AgriNoticeCategoryItem {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  nameSi: string;
  _count?: {
    notices: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AgriNoticeDepartmentItem {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  nameSi: string;
  _count?: {
    notices: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AgriNoticeInstitutionItem {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  nameSi: string;
  _count?: {
    notices: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AgriDocumentTypeItem {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  nameSi: string;
  _count?: {
    documents: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AgriNoticeLookupItem {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  nameSi: string;
  _count?: {
    notices?: number;
    documents?: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AgriNoticeDocumentItem {
  id?: string;
  slug?: string;
  noticeId?: string;
  title: string;
  titleEn: string;
  titleSi: string;
  documentTypeId: string;
  documentType?: AgriDocumentTypeItem | null;
  fileUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AgriNoticeUserSummary {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  avatar?: string | null;
  role?: string;
}

export interface AgriNoticeItem {
  id: string;
  slug: string;
  categoryId?: string | null;
  category?: AgriNoticeCategoryItem | null;
  departmentId?: string | null;
  department?: AgriNoticeDepartmentItem | null;
  institutionId?: string | null;
  institution?: AgriNoticeInstitutionItem | null;
  userId?: string | null;
  user?: AgriNoticeUserSummary | null;
  refNo: string;
  title: string;
  titleEn: string;
  titleSi: string;
  ministry: string;
  ministryEn: string;
  ministrySi: string;
  issuingInstitution: string;
  issuingInstitutionEn: string;
  issuingInstitutionSi: string;
  publishedDate?: string | null;
  autoRemoveDate?: string | null;
  closingTime: string;
  regionOrDistrict?: string | null;
  regionOrDistrictEn?: string | null;
  regionOrDistrictSi?: string | null;
  nonRefundableDocFee?: string | null;
  nonRefundableDocFeeEn?: string | null;
  nonRefundableDocFeeSi?: string | null;
  bidSecurityOrBond?: string | null;
  bidSecurityOrBondEn?: string | null;
  bidSecurityOrBondSi?: string | null;
  contactPhone: string;
  officialEmail?: string | null;
  noticeImageUrl: string;
  fullNoticeDetails: string;
  fullNoticeDetailsEn: string;
  fullNoticeDetailsSi: string;
  submissionInstructions: string;
  submissionInstructionsEn: string;
  submissionInstructionsSi: string;
  isActive: boolean;
  documents?: AgriNoticeDocumentItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AgriNoticeFormOptions {
  categories: AgriNoticeCategoryItem[];
  departments: AgriNoticeDepartmentItem[];
  institutions: AgriNoticeInstitutionItem[];
  documentTypes: AgriDocumentTypeItem[];
}

export type NoticeLookupTabKey = 'categories' | 'departments' | 'institutions' | 'documentTypes';

export interface NoticeLookupConfig {
  key: NoticeLookupTabKey;
  endpoint: string;
  singularLabel: string;
  pluralLabel: string;
  countField: 'notices' | 'documents';
  countLabel: string;
  placeholderEn: string;
  placeholderSi: string;
}

export const NOTICE_LOOKUP_CONFIGS: Record<NoticeLookupTabKey, NoticeLookupConfig> = {
  categories: {
    key: 'categories',
    endpoint: 'agri-notices/categories',
    singularLabel: 'Notice Category',
    pluralLabel: 'Notice Categories',
    countField: 'notices',
    countLabel: 'Notices',
    placeholderEn: 'e.g., Procurement & Tenders, Gazette Notices',
    placeholderSi: 'උදා: ප්‍රසම්පාදන හා ටෙන්ඩර් දැන්වීම්, ගැසට් නිවේදන',
  },
  departments: {
    key: 'departments',
    endpoint: 'agri-notices/departments',
    singularLabel: 'Department / Ministry',
    pluralLabel: 'Departments & Ministries',
    countField: 'notices',
    countLabel: 'Notices',
    placeholderEn: 'e.g., Ministry of Agriculture, Department of Agriculture',
    placeholderSi: 'උදා: කෘෂිකර්ම අමාත්‍යාංශය, කෘෂිකර්ම දෙපාර්තමේන්තුව',
  },
  institutions: {
    key: 'institutions',
    endpoint: 'agri-notices/institutions',
    singularLabel: 'Issuing Institution',
    pluralLabel: 'Issuing Institutions',
    countField: 'notices',
    countLabel: 'Notices',
    placeholderEn: 'e.g., Horticultural Crop Research & Development Institute',
    placeholderSi: 'උදා: උද්‍යාන බෝග පර්යේෂණ හා සංවර්ධන ආයතනය',
  },
  documentTypes: {
    key: 'documentTypes',
    endpoint: 'agri-notices/document-types',
    singularLabel: 'Document Type',
    pluralLabel: 'Document Types',
    countField: 'documents',
    countLabel: 'Documents',
    placeholderEn: 'e.g., Bidding Document, Application Form',
    placeholderSi: 'උදා: ටෙන්ඩර් ලියකියවිලි, අයදුම්පත',
  },
};
