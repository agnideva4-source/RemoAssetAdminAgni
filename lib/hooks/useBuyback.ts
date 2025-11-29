import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api/client";
import type {
  BuybackListResponse,
  BuybackQueryParams,
  BuybackQuoteRequest,
  BuybackQuoteResponse,
  BuybackRequestWithOrg,
  BuybackSchedulePickupRequest,
  BuybackStatusUpdate,
} from "@/lib/interface/buyback";
import type { User } from "@/lib/interface/users";

// Query keys for consistent caching
export const buybackKeys = {
  all: ["buyback-requests"] as const,
  lists: () => [...buybackKeys.all, "list"] as const,
  list: (params?: BuybackQueryParams) =>
    [...buybackKeys.lists(), params] as const,
  detail: (id: string) => [...buybackKeys.all, "detail", id] as const,
};

// Hook to fetch all buyback requests (Admin endpoint)
export function useBuybackRequests(params?: BuybackQueryParams) {
  return useQuery({
    queryKey: buybackKeys.list(params),
    queryFn: async (): Promise<BuybackRequestWithOrg[]> => {
      // Build query string from params
      const queryString = params
        ? `?${new URLSearchParams(params as Record<string, string>).toString()}`
        : "";

      // Fetch both buyback requests and users in parallel
      const [buybackResponse, usersResponse] = await Promise.all([
        apiClient.get<BuybackListResponse>(`/buyback/admin/all${queryString}`),
        apiClient.get("/users"),
      ]);

      if (!buybackResponse.data.success) {
        throw new Error("Failed to fetch buyback requests");
      }

      // Create a map of users by both id and cognitoUserId for quick lookup
      const users = Array.isArray(usersResponse.data)
        ? usersResponse.data
        : usersResponse.data?.data || [];

      // Create two maps for flexible user lookup
      const usersByCognitoId = new Map(
        users.map((user: User) => [user.cognitoUserId, user])
      );
      const usersById = new Map(users.map((user: User) => [user.id, user]));

      // Populate organization data in the buyback requests
      const requestsWithOrgs = buybackResponse.data.data.map((request) => {
        // Try to find user by userId - check both id and cognitoUserId
        const user =
          (usersById.get(request.userId) as User | undefined) ||
          (usersByCognitoId.get(request.userId) as User | undefined);

        // Cast request to BuybackRequestWithOrg to access organization fields
        const requestWithOrg = request as BuybackRequestWithOrg;

        // Use the organization data from the request if available
        // Otherwise, try to use the user's company field for organization name
        let organizationName = requestWithOrg.organizationName || "Unassigned";
        const organizationId = requestWithOrg.organizationId || null;

        // Fallback to user's company if organization data is not in the request
        if (!requestWithOrg.organizationName && user?.company) {
          organizationName = user.company;
        } else if (!requestWithOrg.organizationName && request.company) {
          // Try to find user by company field (check both id types)
          const userByCompanyId =
            (usersById.get(request.company) as User | undefined) ||
            (usersByCognitoId.get(request.company) as User | undefined);
          if (userByCompanyId?.company) {
            organizationName = userByCompanyId.company;
          }
        }

        return {
          ...request,
          organizationName,
          organizationId: organizationId || undefined,
          requestedByName:
            request.requestedByName ||
            (user ? `${user.firstName} ${user.lastName}` : "Unknown User"),
        } as BuybackRequestWithOrg;
      });

      return requestsWithOrgs;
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

// Hook to fetch a single buyback request by ID
export function useBuybackRequest(quoteId: string) {
  return useQuery({
    queryKey: buybackKeys.detail(quoteId),
    queryFn: async (): Promise<BuybackRequestWithOrg> => {
      const response = await apiClient.get<{
        success: boolean;
        data: BuybackRequestWithOrg;
      }>(`/buyback/request/${quoteId}`);

      if (!response.data.success) {
        throw new Error("Failed to fetch buyback request");
      }

      return response.data.data;
    },
    enabled: !!quoteId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

// Hook to update buyback request status
export function useUpdateBuybackStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      quoteId,
      status,
      reviewNotes,
    }: BuybackStatusUpdate & { quoteId: string }) => {
      const response = await apiClient.patch(
        `/buyback/request/${quoteId}/status`,
        { status, reviewNotes }
      );

      return response.data;
    },
    onMutate: async ({ quoteId, status, reviewNotes }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: buybackKeys.lists() });

      // Snapshot the previous value
      const previousRequests = queryClient.getQueryData<
        BuybackRequestWithOrg[]
      >(buybackKeys.lists());

      // Optimistically update to the new value
      if (previousRequests) {
        queryClient.setQueryData<BuybackRequestWithOrg[]>(
          buybackKeys.lists(),
          (old) =>
            old?.map((req) =>
              req.id === quoteId ? { ...req, status, reviewNotes } : req
            ) || []
        );
      }

      return { previousRequests };
    },
    onError: (error, _variables, context) => {
      if (context?.previousRequests) {
        queryClient.setQueryData(buybackKeys.lists(), context.previousRequests);
      }

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update buyback status";

      toast.error(errorMessage);
    },
    onSuccess: (_data, variables) => {
      toast.success(`Buyback request status updated to ${variables.status}!`);
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
  });
}

// Hook to provide quote for buyback request
export function useProvideBuybackQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      quoteId,
      ...quoteData
    }: BuybackQuoteRequest & { quoteId: string }) => {
      const response = await apiClient.post<BuybackQuoteResponse>(
        `/buyback/request/${quoteId}/quote`,
        quoteData
      );

      return response.data;
    },
    onMutate: async ({ quoteId, ...quoteData }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: buybackKeys.lists() });

      // Snapshot the previous value
      const previousRequests = queryClient.getQueryData<
        BuybackRequestWithOrg[]
      >(buybackKeys.lists());

      // Optimistically update to the new value
      if (previousRequests) {
        queryClient.setQueryData<BuybackRequestWithOrg[]>(
          buybackKeys.lists(),
          (old) =>
            old?.map((req) =>
              req.id === quoteId
                ? {
                    ...req,
                    status: "quote_provided",
                    priceType: quoteData.priceType,
                    quotedMinPrice: quoteData.quotedMinPrice,
                    quotedMaxPrice: quoteData.quotedMaxPrice,
                    quoteNotes: quoteData.quoteNotes,
                    quoteValidUntil: quoteData.quoteValidUntil,
                    pickupDetails: quoteData.pickupDetails,
                  }
                : req
            ) || []
        );
      }

      return { previousRequests };
    },
    onError: (error, _variables, context) => {
      if (context?.previousRequests) {
        queryClient.setQueryData(buybackKeys.lists(), context.previousRequests);
      }

      const errorMessage =
        error instanceof Error ? error.message : "Failed to provide quote";

      toast.error(errorMessage);
    },
    onSuccess: (_data, _variables) => {
      toast.success(`Quote provided successfully!`);
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
  });
}

// Hook to schedule pickup for buyback
export function useScheduleBuybackPickup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      quoteId,
      ...pickupData
    }: BuybackSchedulePickupRequest & { quoteId: string }) => {
      const response = await apiClient.post(
        `/buyback/request/${quoteId}/schedule-pickup`,
        pickupData
      );

      return response.data;
    },
    onError: (error) => {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to schedule pickup";

      toast.error(errorMessage);
    },
    onSuccess: (_data, variables) => {
      toast.success(
        `Pickup scheduled for ${new Date(
          variables.pickupDate
        ).toLocaleDateString()}!`
      );
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
  });
}

// Hook to complete buyback
export function useCompleteBuyback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      quoteId,
      completionNotes,
    }: {
      quoteId: string;
      completionNotes?: string;
    }) => {
      const response = await apiClient.patch(
        `/buyback/request/${quoteId}/complete`,
        { completionNotes }
      );

      return response.data;
    },
    onError: (error) => {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to complete buyback";

      toast.error(errorMessage);
    },
    onSuccess: () => {
      toast.success("Buyback completed successfully!");
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
  });
}

// Hook to delete buyback request
export function useDeleteBuybackRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (quoteId: string) => {
      const response = await apiClient.delete(`/buyback/request/${quoteId}`);
      return response.data;
    },
    onError: (error) => {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to delete buyback request";

      toast.error(errorMessage);
    },
    onSuccess: () => {
      toast.success("Buyback request deleted successfully!");
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
    },
  });
}

// Hook to refresh buyback requests data
export function useRefreshBuybackRequests() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: buybackKeys.lists() });
  };
}
