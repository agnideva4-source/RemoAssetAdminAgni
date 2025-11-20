import { useQuery } from "@tanstack/react-query";
import type { LogUnion, LogQueryParams, LogsListResponse } from "@/lib/interface/logs";
import apiClient from "@/lib/api/client";

export const logKeys = {
  all: ["logs"] as const,
  lists: () => [...logKeys.all, "list"] as const,
  list: (params?: LogQueryParams) => [...logKeys.lists(), params] as const,
  detail: (id: string) => [...logKeys.all, "detail", id] as const,
};

// Query keys for log organizations (used in useOrganizations and useRefreshAll)
export const logOrganizationsKeys = {
  all: ["logs", "organizations"] as const,
  list: () => [...logOrganizationsKeys.all, "list"] as const,
};

// Hook to fetch logs with optional filtering
export function useLogs(params?: LogQueryParams) {
  return useQuery({
    queryKey: logKeys.list(params),
    enabled: !!params?.organizationId, // Only fetch when organization is selected
    queryFn: async (): Promise<LogUnion[]> => {
      if (!params?.organizationId) {
        throw new Error("Organization ID is required to fetch logs");
      }

      // Build query string from params
      const queryString = params
        ? `?${new URLSearchParams(
            Object.entries(params).reduce(
              (acc, [key, value]) => {
                if (value !== undefined && value !== null && value !== "") {
                  acc[key] = String(value);
                }
                return acc;
              },
              {} as Record<string, string>,
            ),
          ).toString()}`
        : "";

      const response = await apiClient.get<LogsListResponse>(
        `/logs/admin${queryString}`,
      );

      if (response.data.success) {
        return response.data.data;
      }

      throw new Error(response.data.message || "Failed to fetch logs");
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    retry: (failureCount, error) => {
      // Don't retry on 404 errors (endpoint doesn't exist)
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number } };
        if (axiosError.response?.status === 404) {
          return false;
        }
        // Don't retry on auth/authorization errors
        if (axiosError.response?.status === 401 || axiosError.response?.status === 403) {
          return false;
        }
      }
      return failureCount < 2;
    },
  });
}

// Hook to fetch logs by type
export function useLogsByType(
  type: LogUnion["type"],
  organizationId?: string,
) {
  return useLogs({
    type,
    organizationId,
  });
}

