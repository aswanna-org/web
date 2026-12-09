import {
  apiClient,
  extractList,
  extractPagination,
  type PaginationMeta,
} from './apiClient';
import type {
  Loan,
  LoanLookups,
  LoanMainBranch,
  LoanPdfAttachment,
  LoanPdfType,
  LoanSector,
  LoanSubCategory,
  LoanTargetBeneficiary,
  LoanTaxonomyType,
} from '../admin/components/loan/types';

const TAXONOMY_ENDPOINT: Record<LoanTaxonomyType, string> = {
  sector: 'sectors',
  beneficiary: 'target-beneficiaries',
  branch: 'main-branches',
  subCategory: 'sub-categories',
  pdfType: 'pdf-types',
};

export interface LoanQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sectorId?: string;
  targetBeneficiaryId?: string;
  mainBranchId?: string;
  isOngoing?: string;
  signal?: AbortSignal;
}

export interface LoanListResult {
  items: Loan[];
  pagination: PaginationMeta;
}

export interface PublicLoanAttachment {
  id: string;
  slug: string;
  name: string;
  fileSize: string | null;
  fileUrl: string;
  pdfType?: {
    id: string;
    slug: string;
    nameSi: string | null;
    nameEn: string | null;
    imageUrl?: string | null;
  } | null;
}

export interface PublicLoanDetail {
  id: string;
  slug: string;
  programNameSi: string | null;
  programNameEn: string | null;
  institutionName: string | null;
  institutionNameSi: string | null;
  institutionNameEn: string | null;
  ministryOrParentOrg: string | null;
  ministryOrParentOrgSi: string | null;
  ministryOrParentOrgEn: string | null;
  maxLoanAmount: string | null;
  annualInterestRate: string | null;
  repaymentPeriod: string | null;
  gracePeriod: string | null;
  benefitOrValue?: string | null;
  benefitOrValueSi?: string | null;
  benefitOrValueEn?: string | null;
  institutionContribution?: number | null;
  farmerContribution?: number | null;
  logoBadgeUrl: string | null;
  coverBannerUrl: string | null;
  closingDate: string | null;
  isOngoing: boolean;
  isActive: boolean;
  description?: string | null;
  descriptionSi?: string | null;
  descriptionEn?: string | null;
  additionalDetails?: string | null;
  additionalDetailsSi?: string | null;
  additionalDetailsEn?: string | null;
  eligibilityCriteria: string | null;
  eligibilityCriteriaSi: string | null;
  eligibilityCriteriaEn: string | null;
  requiredDocuments: string | null;
  requiredDocumentsSi: string | null;
  requiredDocumentsEn: string | null;
  howToApply: string | null;
  howToApplySi: string | null;
  howToApplyEn: string | null;
  hotline: string | null;
  email: string | null;
  website: string | null;
  authorityAddress: string | null;
  sector?: { id: string; nameSi: string | null; nameEn: string | null; imageUrl?: string | null } | null;
  targetBeneficiary?: { id: string; nameSi: string | null; nameEn: string | null; imageUrl?: string | null } | null;
  mainBranch?: { id: string; nameSi: string | null; nameEn: string | null; imageUrl?: string | null } | null;
  subCategory?: { id: string; nameSi: string | null; nameEn: string | null; imageUrl?: string | null } | null;
  pdfAttachments?: PublicLoanAttachment[];
}

export interface PublicLoanInstitution {
  name: string;
  nameSi: string | null;
  nameEn: string | null;
  slug: string;
  logoBadgeUrl: string | null;
  coverBannerUrl: string | null;
  ministryOrParentOrg: string | null;
  ministryOrParentOrgSi: string | null;
  ministryOrParentOrgEn: string | null;
  authorityAddress: string | null;
  hotline: string | null;
  email: string | null;
  website: string | null;
  loanCount: number;
  loans?: PublicLoanScheme[];
}

export interface PublicLoanScheme {
  id: string;
  slug: string;
  programNameSi: string | null;
  programNameEn: string | null;
  institutionName: string | null;
  institutionNameSi: string | null;
  institutionNameEn: string | null;
  ministryOrParentOrg: string | null;
  ministryOrParentOrgSi: string | null;
  ministryOrParentOrgEn: string | null;
  maxLoanAmount: string | null;
  annualInterestRate: string | null;
  repaymentPeriod: string | null;
  gracePeriod: string | null;
  benefitOrValue: string | null;
  benefitOrValueSi: string | null;
  benefitOrValueEn: string | null;
  institutionContribution: number | null;
  farmerContribution: number | null;
  logoBadgeUrl: string | null;
  coverBannerUrl: string | null;
  closingDate: string | null;
  isOngoing: boolean;
  isActive: boolean;
  sector?: { id: string; nameSi: string | null; nameEn: string | null } | null;
  targetBeneficiary?: { id: string; nameSi: string | null; nameEn: string | null } | null;
  mainBranch?: { id: string; slug: string; nameSi: string | null; nameEn: string | null } | null;
  subCategory?: { id: string; slug: string; nameSi: string | null; nameEn: string | null } | null;
}

export interface PublicLoanInstitutionDetail {
  name: string;
  nameSi: string | null;
  nameEn: string | null;
  slug: string;
  logoBadgeUrl: string | null;
  coverBannerUrl: string | null;
  ministryOrParentOrg: string | null;
  ministryOrParentOrgSi: string | null;
  ministryOrParentOrgEn: string | null;
  authorityAddress: string | null;
  hotline: string | null;
  email: string | null;
  website: string | null;
  loanCount: number;
  loans: PublicLoanScheme[];
}

export const loanService = {
  async getMainBranches(signal?: AbortSignal): Promise<LoanMainBranch[]> {
    return extractList<LoanMainBranch>(await apiClient.get('/loans/main-branches', { signal }));
  },

  async getSubCategories(signal?: AbortSignal): Promise<LoanSubCategory[]> {
    return extractList<LoanSubCategory>(await apiClient.get('/loans/sub-categories', { signal }));
  },

  async getLoanBySlug(slug: string): Promise<PublicLoanDetail | null> {
    const json = await apiClient.get<{ data?: PublicLoanDetail; loan?: PublicLoanDetail }>(
      `/loans/slug/${encodeURIComponent(slug)}`
    );
    return json?.data ?? json?.loan ?? null;
  },

  async getPublicInstitution(slug: string): Promise<PublicLoanInstitutionDetail | null> {
    const json = await apiClient.get<{ data?: PublicLoanInstitutionDetail; institution?: PublicLoanInstitutionDetail }>(
      `/loans/public/institutions/${encodeURIComponent(slug)}`
    );
    return json?.data ?? json?.institution ?? null;
  },

  async getPublicInstitutions(subCategorySlug: string): Promise<PublicLoanInstitution[]> {
    const json = await apiClient.get<{ institutions?: PublicLoanInstitution[] }>(
      '/loans/public/institutions', { params: { subCategorySlug } }
    );
    return extractList<PublicLoanInstitution>(json?.institutions ?? json);
  },

  async getPublicLoans(subCategorySlug: string): Promise<PublicLoanScheme[]> {
    const json = await apiClient.get('/loans', { params: { subCategorySlug, isActive: true } });
    return extractList<PublicLoanScheme>(json);
  },

  async getLookups(signal?: AbortSignal): Promise<LoanLookups> {
    const [secRes, benRes, branchRes, subRes, pdfRes] = await Promise.all([
      apiClient.get<unknown>('/loans/sectors', { signal }),
      apiClient.get<unknown>('/loans/target-beneficiaries', { signal }),
      loanService.getMainBranches(signal),
      loanService.getSubCategories(signal),
      apiClient.get<unknown>('/loans/pdf-types', { signal }),
    ]);

    return {
      sectors: extractList<LoanSector>(secRes),
      beneficiaries: extractList<LoanTargetBeneficiary>(benRes),
      mainBranches: branchRes,
      subCategories: subRes,
      pdfTypes: extractList<LoanPdfType>(pdfRes),
    };
  },

  async getLoans(query: LoanQueryParams = {}): Promise<LoanListResult> {
    const { signal, ...rest } = query;
    const json = await apiClient.get<unknown>('/loans', {
      params: {
        page: rest.page ?? 1,
        limit: rest.limit ?? 15,
        sort: 'createdAt',
        order: 'desc',
        search: rest.search?.trim() || undefined,
        sectorId: rest.sectorId && rest.sectorId !== 'all' ? rest.sectorId : undefined,
        targetBeneficiaryId:
          rest.targetBeneficiaryId && rest.targetBeneficiaryId !== 'all'
            ? rest.targetBeneficiaryId
            : undefined,
        mainBranchId:
          rest.mainBranchId && rest.mainBranchId !== 'all' ? rest.mainBranchId : undefined,
        isOngoing: rest.isOngoing && rest.isOngoing !== 'all' ? rest.isOngoing : undefined,
      },
      signal,
    });

    const items = extractList<Loan>(json);
    const pagination = extractPagination(json, items.length, rest.limit ?? 15);
    return { items, pagination };
  },

  async getLoanById(id: string, signal?: AbortSignal): Promise<Loan | null> {
    const json = await apiClient.get<{ data?: Loan; loan?: Loan }>(`/loans/${id}`, { signal });
    return json.data || json.loan || null;
  },

  async saveLoan(formData: FormData, editingId?: string): Promise<Loan | null> {
    const json = editingId
      ? await apiClient.put<{ loan?: Loan; data?: Loan }>(`/loans/${editingId}`, formData, {
          auth: true,
        })
      : await apiClient.post<{ loan?: Loan; data?: Loan }>('/loans', formData, {
          auth: true,
        });
    return json.loan || json.data || null;
  },

  async toggleLoanStatus(id: string): Promise<void> {
    await apiClient.patch<unknown>(`/loans/${id}/status`, undefined, { auth: true });
  },

  async deleteLoan(id: string): Promise<void> {
    await apiClient.delete<unknown>(`/loans/${id}`, { auth: true });
  },

  async addAttachment(loanId: string, formData: FormData): Promise<LoanPdfAttachment | null> {
    const json = await apiClient.post<{ data?: LoanPdfAttachment; attachment?: LoanPdfAttachment }>(
      `/loans/${loanId}/attachments`,
      formData,
      { auth: true }
    );
    return json.data || json.attachment || null;
  },

  async deleteAttachment(attachmentId: string): Promise<void> {
    await apiClient.delete<unknown>(`/loans/attachments/${attachmentId}`, { auth: true });
  },

  async saveTaxonomy(
    type: LoanTaxonomyType,
    formData: FormData,
    editingId?: string
  ): Promise<void> {
    const endpoint = TAXONOMY_ENDPOINT[type];
    if (editingId) {
      await apiClient.put<unknown>(`/loans/${endpoint}/${editingId}`, formData, { auth: true });
    } else {
      await apiClient.post<unknown>(`/loans/${endpoint}`, formData, { auth: true });
    }
  },

  async deleteTaxonomy(type: LoanTaxonomyType, id: string): Promise<void> {
    const endpoint = TAXONOMY_ENDPOINT[type];
    await apiClient.delete<unknown>(`/loans/${endpoint}/${id}`, { auth: true });
  },
};
