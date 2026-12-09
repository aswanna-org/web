/**
 * Standardized Admin Component Contracts (LSP & ISP).
 * Shared base interfaces for admin modals and master-data lookup tables.
 */

export interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface EntityViewModalProps<T> extends BaseModalProps {
  item: T | null;
  onEdit?: (item: T) => void;
}

export interface BilingualLookupItem {
  id: string;
  slug?: string | null;
  name?: string | null;
  nameEn?: string | null;
  nameSi?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LookupCrudConfig {
  endpoint: string;
  singularLabel: string;
  pluralLabel: string;
  placeholderEn: string;
  placeholderSi: string;
}
