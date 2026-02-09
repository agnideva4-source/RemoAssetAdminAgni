import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type {
  User,
  UserQueryParams,
  UsersListResponse,
  KYBData,
  MSAData,
} from "@/lib/interface/users";

// Query keys for consistent caching
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params?: UserQueryParams) => [...userKeys.lists(), params] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

// Hook to fetch all users
export function useUsers(params?: UserQueryParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: async (): Promise<User[]> => {
      const response = await apiClient.get<UsersListResponse>("/users");

      if (response.data.success !== false) {
        // API returns array directly or wrapped in data property
        return Array.isArray(response.data)
          ? response.data
          : response.data.data;
      }

      throw new Error("Failed to fetch users");
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to fetch a single user by ID
export function useUser(userId: string) {
  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: async (): Promise<User | null> => {
      const response = await apiClient.get<User>(`/users/${userId}`);
      return response.data;
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Don't retry on 404
      if (error instanceof Error && error.message.includes("404")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to refresh users data
export function useRefreshUsers() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: userKeys.lists() });
  };
}

// Hook to update KYB verification status
export function useUpdateKYBVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      kybData,
    }: {
      userId: string;
      kybData: KYBData;
    }) => {
      const response = await apiClient.post(`/users/${userId}/onboarding`, {
        kyb: kybData,
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate user detail query to refetch updated data
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      // Also invalidate the list
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

// Hook to update MSA status
export function useUpdateMSA() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      msaData,
    }: {
      userId: string;
      msaData: MSAData;
    }) => {
      const response = await apiClient.post(`/users/${userId}/onboarding`, {
        msa: msaData,
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate user detail query to refetch updated data
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      // Also invalidate the list
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

// Hook to update site access status
export function useUpdateSiteAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      userStatus,
    }: {
      userId: string;
      userStatus: "active" | "pending" | "inactive";
    }) => {
      const response = await apiClient.put(`/users/${userId}/site-access`, {
        userStatus,
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate user detail query to refetch updated data
      queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      // Also invalidate the list
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
