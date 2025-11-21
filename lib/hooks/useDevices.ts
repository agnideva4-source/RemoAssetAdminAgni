import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toast } from "sonner";
import type {
  Device,
  DeviceQueryParams,
  DevicesListResponse,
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

// Interface for creating a device
export interface CreateDevicePayload {
  name: string;
  brand: string;
  displaySize: string;
  ram: string;
  diskSpace: string;
  processor: string;
  image: string;
  hardwareType: string;
  status: "rental" | "purchase";
  companyName: string;
  platform?: string;
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
}

export interface CreateDeviceResponse {
  success: boolean;
  data: Device;
  message?: string;
}

// Hook to create a new device
export function useCreateDevice() {
  const queryClient = useQueryClient();

  return useMutation<CreateDeviceResponse, Error, CreateDevicePayload>({
    mutationFn: async (payload: CreateDevicePayload) => {
      const response = await apiClient.post<CreateDeviceResponse>(
        "/devices",
        payload
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });
      toast.success("Device created successfully!", {
        description:
          data.message || `${data.data.name} has been added to inventory.`,
      });
    },
    onError: (error) => {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to create device. Please try again.";
      toast.error("Failed to create device", {
        description: errorMessage,
      });
    },
  });
}
