import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export interface OwnedDevice {
  id: string;
  originalDeviceId: string;
  deviceId?: string;
  name: string;
  brand?: string;
  image?: string;
  serialNumber?: string;
  employeeId?: string;
  officeLocationId?: string;
  currentLocation?: string;
  locationId?: string;
  assigned?: boolean;
  status?: string;
  isRental?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface OwnedDevicesCollection {
  id: string;
  userId: string;
  devices: OwnedDevice[];
  createdAt: string;
  updatedAt: string;
}

interface OwnedDevicesResponse {
  success: boolean;
  data: OwnedDevicesCollection;
}

interface ApiError {
  response?: {
    status?: number;
  };
  status?: number;
  message?: string;
}

// Query keys for consistent caching
export const ownedDeviceKeys = {
  all: ["ownedDevices"] as const,
  lists: () => [...ownedDeviceKeys.all, "list"] as const,
  list: (userId?: string) => [...ownedDeviceKeys.lists(), userId] as const,
};

// Hook to fetch owned devices for a specific user/organization
export function useOwnedDevicesByUser(userId?: string) {
  return useQuery({
    queryKey: ownedDeviceKeys.list(userId),
    queryFn: async (): Promise<OwnedDevice[]> => {
      if (!userId) return [];

      try {
        const response = await apiClient.get<OwnedDevicesResponse>(
          `/owned-devices/user/${userId}`
        );

        if (response.data.success && response.data.data?.devices) {
          return response.data.data.devices;
        }

        return [];
      } catch (error) {
        const apiError = error as ApiError;
        const statusCode = apiError?.response?.status || apiError?.status;

        // Return empty array on 404 - no owned devices for this user
        if (statusCode === 404) {
          return [];
        }

        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      const apiError = error as ApiError;
      const statusCode = apiError?.response?.status || apiError?.status;
      if (statusCode === 404 || statusCode === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

