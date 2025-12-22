import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import type {
  InviteUserRequest,
  InviteUserResponse,
  RemoveUserRequest,
  ResendInviteRequest,
  UpdateUserPermissionsRequest,
  UpdateUserPermissionsResponse,
  UsersManagementListResponse,
  UserWithPermissions,
} from "@/lib/interface/settings";

// Query keys for consistent caching
export const userManagementKeys = {
  all: ["user-management"] as const,
  lists: () => [...userManagementKeys.all, "list"] as const,
  list: () => [...userManagementKeys.lists()] as const,
  detail: (id: string) => [...userManagementKeys.all, "detail", id] as const,
};

// Hook to fetch all users with permissions
export function useUserManagement() {
  return useQuery({
    queryKey: userManagementKeys.list(),
    queryFn: async (): Promise<UserWithPermissions[]> => {
      const response =
        await apiClient.get<UsersManagementListResponse>("/admin/users");

      if (response.data.success) {
        return response.data.data;
      }

      throw new Error("Failed to fetch users");
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: (failureCount, error) => {
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to invite a new user
export function useInviteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      inviteData: InviteUserRequest,
    ): Promise<InviteUserResponse> => {
      const response = await apiClient.post<InviteUserResponse>(
        "/admin/users/invite",
        inviteData,
      );
      
      // Check if the response indicates failure
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to invite user");
      }
      
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch users list
      queryClient.invalidateQueries({ queryKey: userManagementKeys.lists() });
    },
    onError: (error) => {
      console.error("Failed to invite user:", error);
    },
  });
}

// Hook to update user permissions
export function useUpdateUserPermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      updateData: UpdateUserPermissionsRequest,
    ): Promise<UpdateUserPermissionsResponse> => {
      const { userId, ...data } = updateData;
      const response = await apiClient.patch<UpdateUserPermissionsResponse>(
        `/admin/users/${userId}/permissions`,
        data,
      );
      
      // Check if the response indicates failure
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to update user permissions");
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userManagementKeys.lists() });
    },
    onError: (error) => {
      console.error("Failed to update user permissions:", error);
    },
  });
}

// Hook to resend invite
export function useResendInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: ResendInviteRequest,
    ): Promise<{ success: boolean }> => {
      const response = await apiClient.post<{ success: boolean }>(
        `/admin/users/${data.userId}/resend-invite`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userManagementKeys.lists() });
    },
    onError: (error) => {
      console.error("Failed to resend invite:", error);
    },
  });
}

// Hook to remove user
export function useRemoveUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: RemoveUserRequest,
    ): Promise<{ success: boolean; message?: string }> => {
      // Use query parameter instead of body for DELETE request
      const url = `/admin/users/${data.userId}${
        data.confirmationEmail
          ? `?confirmationEmail=${encodeURIComponent(data.confirmationEmail)}`
          : ""
      }`;
      
      const response = await apiClient.delete<{ success: boolean; message?: string }>(url);
      
      // Check if the response indicates failure
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to remove user");
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userManagementKeys.lists() });
    },
    onError: (error) => {
      console.error("Failed to remove user:", error);
    },
  });
}

// Hook to enable user
export function useEnableUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      userId: string,
    ): Promise<{ success: boolean; message?: string }> => {
      const response = await apiClient.post<{ success: boolean; message?: string }>(
        `/admin/users/${userId}/enable`,
      );
      
      // Check if the response indicates failure
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to enable user");
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userManagementKeys.lists() });
    },
    onError: (error) => {
      console.error("Failed to enable user:", error);
    },
  });
}

// Hook to refresh user management data
export function useRefreshUserManagement() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: userManagementKeys.lists() });
  };
}
