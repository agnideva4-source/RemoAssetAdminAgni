import { useAuth } from "@/app/Providers/AuthProvider";
import type { AdminRole } from "@/lib/auth/cognito";

/**
 * useRole - Hook for role-based access control
 *
 * @example
 * // Check if user is super admin
 * const { isSuperAdmin } = useRole();
 * if (isSuperAdmin) {
 *   // Show super admin UI
 * }
 *
 * @example
 * // Check specific role requirement
 * const { hasRole } = useRole();
 * if (hasRole('SUPER_ADMIN')) {
 *   // Only SUPER_ADMIN can see this
 * }
 *
 * @example
 * // Conditional rendering
 * const { renderIfSuperAdmin } = useRole();
 * return renderIfSuperAdmin(<SuperAdminPanel />);
 */
export function useRole() {
  const { user, role, isSuperAdmin, isAdmin, hasRole, isLoading } = useAuth();

  /**
   * Render component only if user is SUPER_ADMIN
   */
  const renderIfSuperAdmin = <T,>(component: T): T | null => {
    return isSuperAdmin ? component : null;
  };

  /**
   * Render component only if user is ADMIN or SUPER_ADMIN
   */
  const renderIfAdmin = <T,>(component: T): T | null => {
    return isAdmin ? component : null;
  };

  /**
   * Render component only if user has the specified role
   */
  const renderIfRole = <T,>(requiredRole: AdminRole, component: T): T | null => {
    return hasRole(requiredRole) ? component : null;
  };

  /**
   * Get role display name
   */
  const getRoleDisplayName = (roleToDisplay?: AdminRole | null): string => {
    const r = roleToDisplay ?? role;
    switch (r) {
      case "SUPER_ADMIN":
        return "Super Admin";
      case "ADMIN":
        return "Admin";
      default:
        return "Unknown";
    }
  };

  /**
   * Get role badge color (Tailwind classes)
   */
  const getRoleBadgeColor = (
    roleToDisplay?: AdminRole | null,
  ): { bg: string; text: string; border: string } => {
    const r = roleToDisplay ?? role;
    switch (r) {
      case "SUPER_ADMIN":
        return {
          bg: "bg-primary-orange",
          text: "text-white",
          border: "border-primary-orange",
        };
      case "ADMIN":
        return {
          bg: "bg-transparent",
          text: "text-primary-orange",
          border: "border-primary-orange",
        };
      default:
        return {
          bg: "bg-gray-100",
          text: "text-gray-700",
          border: "border-gray-200",
        };
    }
  };

  return {
    // User info
    user,
    role,
    groups: user?.groups || [],

    // Role checks
    isSuperAdmin,
    isAdmin,
    hasRole,
    isLoading,

    // Render helpers
    renderIfSuperAdmin,
    renderIfAdmin,
    renderIfRole,

    // Display utilities
    getRoleDisplayName,
    getRoleBadgeColor,
  };
}

export default useRole;

