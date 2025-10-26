import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type {
  Device,
  DevicesListResponse,
  DeviceQueryParams,
} from "@/lib/interface/devices";

// Query keys for consistent caching
export const deviceKeys = {
  all: ["devices"] as const,
  lists: () => [...deviceKeys.all, "list"] as const,
  list: (params?: DeviceQueryParams) =>
    [...deviceKeys.lists(), params] as const,
};

// Hook to fetch all devices
export function useDevices(params?: DeviceQueryParams) {
  return useQuery({
    queryKey: deviceKeys.list(params),
    queryFn: async (): Promise<Device[]> => {
      const response = await apiClient.get<DevicesListResponse>("/devices");

      if (response.data.success !== false) {
        // API returns array directly or wrapped in data property
        return Array.isArray(response.data)
          ? response.data
          : response.data.data;
      }

      throw new Error("Failed to fetch devices");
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

// Hook to get a specific device by ID
export function useDevice(deviceId: string) {
  const { data: devices } = useDevices();

  return devices?.find((device) => device.id === deviceId);
}

// Hook to refresh devices data
export function useRefreshDevices() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });
  };
}
