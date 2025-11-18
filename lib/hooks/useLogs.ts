import { useQuery } from "@tanstack/react-query";
import type { LogUnion, LogQueryParams } from "@/lib/interface/logs";
import {
  mockAllLogs,
  mockDeviceLogs,
  mockEmployeeLogs,
  mockActivityLogs,
  mockBuybackLogs,
  mockQuoteLogs,
} from "@/lib/data/mockLogs";

export const logKeys = {
  all: ["logs"] as const,
  lists: () => [...logKeys.all, "list"] as const,
  list: (params?: LogQueryParams) => [...logKeys.lists(), params] as const,
  detail: (id: string) => [...logKeys.all, "detail", id] as const,
};

// Hook to fetch logs with optional filtering
export function useLogs(params?: LogQueryParams) {
  return useQuery({
    queryKey: logKeys.list(params),
    enabled: !!params?.organizationId, // Only fetch when organization is selected
    queryFn: async (): Promise<LogUnion[]> => {
      // For now, always return mock data for development/demo
      // TODO: Replace with actual API call when backend is ready
      
      // Filter mock data based on params
      let mockData: LogUnion[] = [];
      
      if (params?.type) {
        switch (params.type) {
          case "device":
            mockData = [...mockDeviceLogs];
            break;
          case "employee":
            mockData = [...mockEmployeeLogs];
            break;
          case "activity":
            mockData = [...mockActivityLogs];
            break;
          case "buyback":
            mockData = [...mockBuybackLogs];
            break;
          case "quote":
            mockData = [...mockQuoteLogs];
            break;
          default:
            mockData = [...mockAllLogs];
        }
      } else {
        mockData = [...mockAllLogs];
      }
      
      // Update organizationId and organizationName to match selected organization
      // This ensures mock data works with any selected organization
      if (params?.organizationId) {
        // If organizationId doesn't look like an ID (contains spaces or is a name),
        // use it as the name. Otherwise, use a default name.
        // In this app, organization IDs are often the organization names themselves
        const isLikelyName = !params.organizationId.includes("org-") && 
                             !params.organizationId.includes("-") &&
                             params.organizationId.length > 3;
        
        const orgName = isLikelyName 
          ? params.organizationId 
          : params.organizationId || "Acme Corporation";
        
        const organizationId = params.organizationId;
        mockData = mockData.map((log) => ({
          ...log,
          organizationId,
          organizationName: orgName,
        }));
      }
      
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 300));
      
      return mockData;
      
      /* 
      // Uncomment below when API is ready:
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

      try {
        const response = await apiClient.get<LogsListResponse>(
          `/logs/admin${queryString}`,
        );

        if (response.data.success) {
          return response.data.data;
        }

        throw new Error(response.data.message || "Failed to fetch logs");
      } catch (error) {
        // Fallback to mock data if API fails
        console.warn("Logs endpoint not available, returning mock data");
        return mockData;
      }
      */
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    retry: (failureCount, error) => {
      // Don't retry on 404 errors (endpoint might not exist yet)
      if (error instanceof Error && error.message.includes("404")) {
        return false;
      }
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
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

