import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type {
  Organization,
  OrganizationListResponse,
  OrganizationQueryParams,
} from "@/lib/interface/organizations";

// Query keys for consistent caching
export const organizationKeys = {
  all: ["organizations"] as const,
  lists: () => [...organizationKeys.all, "list"] as const,
  list: (params?: OrganizationQueryParams) =>
    [...organizationKeys.lists(), params] as const,
};

// Hook to fetch all organizations
export function useOrganizations(params?: OrganizationQueryParams) {
  return useQuery({
    queryKey: organizationKeys.list(params),
    queryFn: async (): Promise<Organization[]> => {
      const response = await apiClient.get<OrganizationListResponse>(
        "/devices/admin/raw"
      );

      if (response.data.success) {
        return response.data.data;
      }

      throw new Error("Failed to fetch organizations");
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

// Hook to refresh organizations data
export function useRefreshOrganizations() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
  };
}
