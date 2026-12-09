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

export const loanService = {
  async getLookups(signal?: AbortSignal): Promise<LoanLookups> {
    const [secRes, benRes, branchRes, subRes, pdfRes] = await Promise.all([
      apiClient.get<unknown>('/loans/sectors', { signal }),
      apiClient.get<unknown>('/loans/target-beneficiaries', { signal }),
      apiClient.get<unknown>('/loans/main-branches', { signal }),
      apiClient.get<unknown>('/loans/sub-categories', { signal }),
      apiClient.get<unknown>('/loans/pdf-types', { signal }),
    ]);

    return {
      sectors: extractList<LoanSector>(secRes),
      beneficiaries: extractList<LoanTargetBeneficiary>(benRes),
      mainBranches: extractList<LoanMainBranch>(branchRes),
      subCategories: extractList<LoanSubCategory>(subRes),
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
