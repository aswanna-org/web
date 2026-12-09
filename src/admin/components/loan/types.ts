export interface LoanSector {
  id: string;
  slug: string;
  nameSi: string;
  nameEn: string;
  imageUrl?: string | null;
  _count?: { loans: number };
}

export interface LoanTargetBeneficiary {
  id: string;
  slug: string;
  nameSi: string;
  nameEn: string;
  imageUrl?: string | null;
  _count?: { loans: number };
}

export interface LoanMainBranch {
  id: string;
  slug: string;
  nameSi: string;
  nameEn: string;
  imageUrl?: string | null;
  subCategories?: LoanSubCategory[];
  _count?: { loans: number; subCategories: number };
}

export interface LoanSubCategory {
  id: string;
  slug: string;
  nameSi: string;
  nameEn: string;
  imageUrl?: string | null;
  mainBranchId: string;
  mainBranch?: LoanMainBranch;
  _count?: { loans: number };
}

export interface LoanPdfType {
  id: string;
  slug: string;
  nameSi: string;
  nameEn: string;
  imageUrl?: string | null;
  _count?: { attachments: number };
}

export interface LoanPdfAttachment {
  id: string;
  slug: string;
  loanId: string;
  pdfTypeId: string;
  name: string;
  fileSize?: string | null;
  fileUrl: string;
  pdfType?: LoanPdfType;
  createdAt?: string;
}

export interface StagedAttachment {
  id: string;
  name: string;
  pdfTypeId: string;
  pdfTypeName: string;
  file: File | null;
  fileUrl: string;
  fileSize?: string;
}

export interface Loan {
  id: string;
  slug: string;
  institutionName: string;
  ministryOrParentOrg?: string | null;
  programNameSi: string;
  programNameEn?: string | null;
  sectorId: string;
  targetBeneficiaryId: string;
  mainBranchId: string;
  subCategoryId: string;
  maxLoanAmount?: string | null;
  annualInterestRate?: string | null;
  repaymentPeriod?: string | null;
  gracePeriod?: string | null;
  benefitOrValue?: string | null;
  benefitOrValueSi?: string | null;
  benefitOrValueEn?: string | null;
  institutionContribution?: number | null;
  farmerContribution?: number | null;
  logoBadgeUrl?: string | null;
  coverBannerUrl?: string | null;
  closingDate?: string | null;
  isOngoing: boolean;
  isActive: boolean;
  description?: string | null;
  descriptionSi?: string | null;
  descriptionEn?: string | null;
  additionalDetails?: string | null;
  additionalDetailsSi?: string | null;
  additionalDetailsEn?: string | null;
  eligibilityCriteria?: string | null;
  eligibilityCriteriaSi?: string | null;
  eligibilityCriteriaEn?: string | null;
  requiredDocuments?: string | null;
  requiredDocumentsSi?: string | null;
  requiredDocumentsEn?: string | null;
  howToApply?: string | null;
  howToApplySi?: string | null;
  howToApplyEn?: string | null;
  hotline?: string | null;
  email?: string | null;
  website?: string | null;
  authorityAddress?: string | null;
  userId?: string | null;
  sector?: LoanSector;
  targetBeneficiary?: LoanTargetBeneficiary;
  mainBranch?: LoanMainBranch;
  subCategory?: LoanSubCategory;
  pdfAttachments?: LoanPdfAttachment[];
  createdAt?: string;
  updatedAt?: string;
}

export type LoanViewTab = 'loans' | 'sectors' | 'beneficiaries' | 'branches' | 'pdfTypes';

export type LoanTaxonomyType = 'sector' | 'beneficiary' | 'branch' | 'subCategory' | 'pdfType';

export type LoanTaxonomyItem =
  | LoanSector
  | LoanTargetBeneficiary
  | LoanMainBranch
  | LoanSubCategory
  | LoanPdfType;

export interface LoanLookups {
  sectors: LoanSector[];
  beneficiaries: LoanTargetBeneficiary[];
  mainBranches: LoanMainBranch[];
  subCategories: LoanSubCategory[];
  pdfTypes: LoanPdfType[];
}
