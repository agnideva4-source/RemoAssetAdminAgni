import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toast } from "sonner";
import { AxiosError } from "axios";
import type {
  Device,
  DeviceQueryParams,
  DevicesListResponse,
} from "@/lib/interface";

// Helper function to extract error message from API response
function getApiErrorMessage(error: unknown, defaultMessage: string): string {
  if (error instanceof AxiosError && error.response?.data) {
    const data = error.response.data as { message?: string; error?: string };
    return data.message || data.error || defaultMessage;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return defaultMessage;
}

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
  status: "rental" | "purchase" | "refurbished";
  companyName: string;
  price?: string;
  platform?: string;
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
}

export interface CreateDeviceResponse {
  success: boolean;
  data: Device;
  message?: string;
}

export interface UpdateDeviceResponse {
  success: boolean;
  data: Device;
  message?: string;
}

// Hook to create a new device
export function useCreateDevice() {
  const queryClient = useQueryClient();

  return useMutation<CreateDeviceResponse, AxiosError, CreateDevicePayload>({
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
      const errorMessage = getApiErrorMessage(error, "Failed to create device. Please try again.");
      toast.error("Failed to create device", {
        description: errorMessage,
      });
    },
  });
}

// Hook to update a device
export function useUpdateDevice() {
  const queryClient = useQueryClient();

  return useMutation<
    CreateDeviceResponse,
    AxiosError,
    { id: string; data: CreateDevicePayload }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await apiClient.put<CreateDeviceResponse>(
        `/devices/${id}`,
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });
      toast.success("Device updated successfully!", {
        description: data.message || `${data.data.name} has been updated.`,
      });
    },
    onError: (error) => {
      const errorMessage = getApiErrorMessage(error, "Failed to update device. Please try again.");
      toast.error("Failed to update device", {
        description: errorMessage,
      });
    },
  });
}

// Hook to disable a device (change status to disabled, preserve original status)
export function useDisableDevice() {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateDeviceResponse, 
    AxiosError, 
    { id: string; originalStatus: "rental" | "purchase" | "refurbished" }
  >({
    mutationFn: async ({ id, originalStatus }) => {
      const response = await apiClient.patch<UpdateDeviceResponse>(
        `/devices/${id}`,
        { status: "disabled", originalStatus }
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });
      const deviceName = data?.data?.name || "Device";
      toast.success("Device disabled successfully!", {
        description: `${deviceName} is now hidden from DaaS.`,
      });
    },
    onError: (error) => {
      const errorMessage = getApiErrorMessage(error, "Failed to disable device. Please try again.");
      toast.error("Failed to disable device", {
        description: errorMessage,
      });
    },
  });
}

// Hook to enable a device (restore original status: rental, purchase, or refurbished)
export function useEnableDevice() {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateDeviceResponse,
    AxiosError,
    { id: string; originalStatus: "rental" | "purchase" | "refurbished" }
  >({
    mutationFn: async ({ id, originalStatus }) => {
      const response = await apiClient.patch<UpdateDeviceResponse>(
        `/devices/${id}`,
        { status: originalStatus }
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });
      const deviceName = data?.data?.name || "Device";
      toast.success("Device enabled successfully!", {
        description: `${deviceName} is now visible.`,
      });
    },
    onError: (error) => {
      const errorMessage = getApiErrorMessage(error, "Failed to enable device. Please try again.");
      toast.error("Failed to enable device", {
        description: errorMessage,
      });
    },
  });
}

// Hook to delete a device (change status to deleted)
export function useDeleteDevice() {
  const queryClient = useQueryClient();

  return useMutation<UpdateDeviceResponse, AxiosError, string>({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<UpdateDeviceResponse>(
        `/devices/${id}`,
        { status: "deleted" }
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });
      const deviceName = data?.data?.name || "Device";
      toast.success("Device deleted successfully!", {
        description: `${deviceName} has been removed.`,
      });
    },
    onError: (error) => {
      const errorMessage = getApiErrorMessage(error, "Failed to delete device. Please try again.");
      toast.error("Failed to delete device", {
        description: errorMessage,
      });
    },
  });
}

// Hook to toggle deposit requirement for rental devices
export function useToggleDepositRequirement() {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateDeviceResponse,
    AxiosError,
    { id: string; requiresDeposit: boolean }
  >({
    mutationFn: async ({ id, requiresDeposit }) => {
      const response = await apiClient.patch<UpdateDeviceResponse>(
        `/devices/${id}`,
        { requiresDeposit }
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });
      const deviceName = data?.data?.name || "Device";
      const status = data?.data?.requiresDeposit ? "accepted" : "declined";
      toast.success(`Deposit requirement ${status}`, {
        description: `${deviceName} deposit requirement has been ${status}.`,
      });
    },
    onError: (error) => {
      const errorMessage = getApiErrorMessage(error, "Failed to update deposit requirement. Please try again.");
      toast.error("Failed to update deposit requirement", {
        description: errorMessage,
      });
    },
  });
}
