// User role types
export type UserRole = "admin" | "super_admin";

// User status types
export type UserStatus = "active" | "pending" | "inactive" | "suspended";

// User permission interface
export interface UserPermission {
  module: string;
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canCreate: boolean;
}

// User with permissions interface
export interface UserWithPermissions {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  permissions?: UserPermission[];
  createdAt: string;
  updatedAt?: string;
  lastActive?: string;
  invitedBy?: string;
  location?: string;
}

// Invite user request
export interface InviteUserRequest {
  email: string;
  name: string;
  role: UserRole;
  permissions?: UserPermission[];
  location?: string;
}

// Update user permissions request
export interface UpdateUserPermissionsRequest {
  userId: string;
  role?: UserRole;
  permissions?: UserPermission[];
  status?: UserStatus;
}

// Resend invite request
export interface ResendInviteRequest {
  userId: string;
}

// Delete/Remove user request
export interface RemoveUserRequest {
  userId: string;
}

// API Response types
export interface InviteUserResponse {
  success: boolean;
  message?: string;
  data?: UserWithPermissions;
}

export interface UpdateUserPermissionsResponse {
  success: boolean;
  message?: string;
  data?: UserWithPermissions;
}

export interface UsersManagementListResponse {
  success: boolean;
  data: UserWithPermissions[];
  total?: number;
}

