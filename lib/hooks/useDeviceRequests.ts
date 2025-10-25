import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api/client";
import type {
  DeviceRequest,
  DeviceRequestGroup,
  DeviceRequestWithUser,
  DeviceRequestListResponse,
  DeviceRequestQueryParams,
} from "@/lib/interface/device-requests";

// Query keys for consistent caching
export const deviceRequestKeys = {
  all: ["device-requests"] as const,
  lists: () => [...deviceRequestKeys.all, "list"] as const,
  list: (params?: DeviceRequestQueryParams) =>
    [...deviceRequestKeys.lists(), params] as const,
};

// Helper function to flatten grouped device requests
function flattenDeviceRequests(
  groups: DeviceRequestGroup[]
): DeviceRequestWithUser[] {
  return groups.flatMap((group) =>
    group.requests.map((request) => ({
      ...request,
      userId: group.userId,
    }))
  );
}

// Hook to fetch all device requests
export function useDeviceRequests(params?: DeviceRequestQueryParams) {
  return useQuery({
    queryKey: deviceRequestKeys.list(params),
    queryFn: async (): Promise<DeviceRequestWithUser[]> => {
      const response = await apiClient.get<DeviceRequestListResponse>(
        "/devices/admin/raw"
      );

      if (response.data.success) {
        return flattenDeviceRequests(response.data.data);
      }

      throw new Error("Failed to fetch device requests");
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to update device request status
export function useUpdateDeviceRequestStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      requestId,
      status,
      reviewNotes,
      reviewedAt,
    }: {
      requestId: string;
      status: "pending" | "approved" | "rejected" | "fulfilled";
      reviewNotes?: string;
      reviewedAt?: string;
    }) => {
      const body = {
        status,
        ...(reviewNotes && { reviewNotes }),
        ...(reviewedAt && { reviewedAt }),
      };

      const response = await apiClient.patch(
        `/devices/request/${requestId}/status`,
        body
      );

      return response.data;
    },
    onMutate: async ({ requestId, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: deviceRequestKeys.lists() });

      // Snapshot the previous value
      const previousRequests = queryClient.getQueryData<
        DeviceRequestWithUser[]
      >(deviceRequestKeys.lists());

      // Optimistically update to the new value
      if (previousRequests) {
        queryClient.setQueryData<DeviceRequestWithUser[]>(
          deviceRequestKeys.lists(),
          (old) =>
            old?.map((req) => {
              // Match by exact ID only
              const matches = req.id === requestId;
              return matches
                ? { ...req, status: status as typeof req.status }
                : req;
            }) || []
        );
      }

      return { previousRequests };
    },
    onError: (error, _variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousRequests) {
        queryClient.setQueryData(
          deviceRequestKeys.lists(),
          context.previousRequests
        );
      }

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update device request status";

      toast.error(errorMessage);
    },
    onSuccess: (_data, variables) => {
      toast.success(
        `Device request ${
          variables.status === "approved" ? "approved" : "rejected"
        } successfully!`
      );

      // Invalidate and refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: deviceRequestKeys.lists() });
    },
    onSettled: () => {
      // Always refetch after error or success to ensure server state is consistent
      queryClient.invalidateQueries({ queryKey: deviceRequestKeys.lists() });
    },
  });
}

// Hook to refresh device requests data
export function useRefreshDeviceRequests() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: deviceRequestKeys.lists() });
  };
}
