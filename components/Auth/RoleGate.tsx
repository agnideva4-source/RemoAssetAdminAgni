"use client";

import type { ReactNode } from "react";
import { useRole } from "@/lib/hooks/useRole";
import type { AdminRole } from "@/lib/auth/cognito";

interface RoleGateProps {
  /**
   * Required role(s) to view the children
   * If array, user must have at least one of the roles
   */
  allowedRoles: AdminRole | AdminRole[];
  /**
   * Content to show when user has the required role
   */
  children: ReactNode;
  /**
   * Optional fallback content when user doesn't have the required role
   */
  fallback?: ReactNode;
  /**
   * Optional loading state while auth is loading
   */
  loading?: ReactNode;
}

/**
 * RoleGate - Declarative component for role-based access control
 *
 * @example
 * // Only SUPER_ADMIN can see this
 * <RoleGate allowedRoles="SUPER_ADMIN">
 *   <SuperAdminPanel />
 * </RoleGate>
 *
 * @example
 * // With fallback for unauthorized users
 * <RoleGate
 *   allowedRoles="SUPER_ADMIN"
 *   fallback={<p>You need Super Admin access to view this</p>}
 * >
 *   <SuperAdminPanel />
 * </RoleGate>
 *
 * @example
 * // Multiple allowed roles
 * <RoleGate allowedRoles={["ADMIN", "SUPER_ADMIN"]}>
 *   <AdminContent />
 * </RoleGate>
 */
export function RoleGate({
  allowedRoles,
  children,
  fallback = null,
  loading = null,
}: RoleGateProps) {
  const { hasRole, isLoading } = useRole();

  // Show loading state while auth is loading
  if (isLoading) {
    return <>{loading}</>;
  }

  // Normalize to array
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  // Check if user has any of the allowed roles
  const hasAccess = roles.some((role) => hasRole(role));

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * SuperAdminGate - Shorthand for SUPER_ADMIN-only content
 */
export function SuperAdminGate({
  children,
  fallback = null,
  loading = null,
}: Omit<RoleGateProps, "allowedRoles">) {
  return (
    <RoleGate allowedRoles="SUPER_ADMIN" fallback={fallback} loading={loading}>
      {children}
    </RoleGate>
  );
}

/**
 * AdminGate - Shorthand for ADMIN or SUPER_ADMIN content
 */
export function AdminGate({
  children,
  fallback = null,
  loading = null,
}: Omit<RoleGateProps, "allowedRoles">) {
  return (
    <RoleGate
      allowedRoles={["ADMIN", "SUPER_ADMIN"]}
      fallback={fallback}
      loading={loading}
    >
      {children}
    </RoleGate>
  );
}

export default RoleGate;

