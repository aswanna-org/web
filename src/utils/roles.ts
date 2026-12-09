const ADMIN_ROLES = new Set(['ADMIN', 'SUPERADMIN', 'SUPER_ADMIN']);

/**
 * Checks whether a user role grants administrative dashboard privileges.
 * Note: Client-side role checks are for routing/UX only; authorization is enforced by the backend API.
 */
export function isAdminRole(role?: string | null): boolean {
  if (!role || typeof role !== 'string') return false;
  return ADMIN_ROLES.has(role.toUpperCase().trim());
}
