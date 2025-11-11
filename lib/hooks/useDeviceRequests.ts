import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api/client";
import type {
  DeviceRequest,
  DeviceRequestGroup,
  DeviceRequestListResponse,
  DeviceRequestQueryParams,
  DeviceRequestWithUser,
  LegacyDeviceRequest,
  QuoteRequest,
  QuoteResponse,
} from "@/lib/interface/device-requests";
import type { User } from "@/lib/interface/users";
import {
  extractEmailDataFromRequest,
  getUserEmailFromUserId,
  sendQuoteEmail,
  sendRejectionEmail,
} from "@/lib/services/emailService";

// Query keys for consistent caching
export const deviceRequestKeys = {
  all: ["device-requests"] as const,
  lists: () => [...deviceRequestKeys.all, "list"] as const,
  list: (params?: DeviceRequestQueryParams) =>
    [...deviceRequestKeys.lists(), params] as const,
};

// Type union for handling both current and legacy request formats
type RequestWithNotes = DeviceRequest | LegacyDeviceRequest;

// Helper function to safely extract additional notes from either format
function getAdditionalNotes(request: RequestWithNotes): string {
  if ('additionalNotes' in request && request.additionalNotes) {
    return request.additionalNotes;
  }
  if ('additionalRequirements' in request && request.additionalRequirements) {
    return request.additionalRequirements;
  }
  return '';
}

// Helper function to flatten grouped device requests
function flattenDeviceRequests(
  groups: DeviceRequestGroup[],
): DeviceRequestWithUser[] {
  return groups.flatMap((group) =>
    group.requests.map((request) => ({
      ...request,
      userId: group.userId,
      organizationName: group.organizationName,
      organizationId: group.organizationId,
      requestedByName: group.requestedByName || "Employee Not Yet Assigned",
      // Map legacy field to current interface
      additionalNotes: getAdditionalNotes(request),
    })),
  );
}

// Hook to fetch all device requests
export function useDeviceRequests(params?: DeviceRequestQueryParams) {
  return useQuery({
    queryKey: deviceRequestKeys.list(params),
    queryFn: async (): Promise<DeviceRequestWithUser[]> => {
      // Fetch both device requests and users in parallel
      const [deviceResponse, usersResponse] = await Promise.all([
        apiClient.get<DeviceRequestListResponse>("/devices/admin/raw"),
        apiClient.get("/users"),
      ]);

      if (!deviceResponse.data.success) {
        throw new Error("Failed to fetch device requests");
      }

      // Create a map of users by cognitoUserId for quick lookup
      const users = Array.isArray(usersResponse.data)
        ? usersResponse.data
        : usersResponse.data?.data || [];
      const usersById = new Map(
        users.map((user: User) => [user.cognitoUserId, user]),
      );

      // Populate organization data in the groups
      const groupsWithOrgs = deviceResponse.data.data.map((group) => {
        const user = usersById.get(group.userId) as User | undefined;
        return {
          ...group,
          organizationName: user?.company || "Unassigned",
          organizationId: user?.company || "unassigned",
          requestedByName: user
            ? `${user.firstName} ${user.lastName}`
            : "Employee Not Yet Assigned",
        };
      });

      return flattenDeviceRequests(groupsWithOrgs);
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
      quotedPrice,
      quoteNotes,
      quoteValidUntil,
      quotedAt,
      quotedBy,
      request: _request, // Not used in mutationFn but needed in type
    }: {
      requestId: string;
      status: "pending" | "rejected" | "completed" | "quoted";
      reviewNotes?: string;
      reviewedAt?: string;
      quotedPrice?: number;
      quoteNotes?: string;
      quoteValidUntil?: string;
      quotedAt?: string;
      quotedBy?: string;
      request?: DeviceRequestWithUser; // Optional: full request data for email sending
    }) => {
      const body = {
        status,
        // Include reviewNotes if provided (required when status is rejected, but backend should validate)
        ...(reviewNotes && { reviewNotes }),
        ...(reviewedAt && { reviewedAt }),
        ...(status === "quoted" && {
          quotedPrice,
          quoteNotes,
          quoteValidUntil,
          quotedAt: quotedAt || new Date().toISOString(),
          quotedBy: quotedBy || "Admin",
        }),
      };

      const response = await apiClient.patch(
        `/devices/request/${requestId}/status`,
        body,
      );

      return response.data;
    },
    onMutate: async ({
      requestId,
      status,
      reviewNotes,
      quotedPrice,
      quoteNotes,
      quoteValidUntil,
      quotedAt,
      quotedBy,
      request: _request, // Not used in onMutate but needed in type
    }) => {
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
              if (matches) {
                return {
                  ...req,
                  status: status as typeof req.status,
                  ...(status === "rejected" &&
                    reviewNotes && { reviewNotes }),
                  ...(status === "quoted" && {
                    quotedPrice,
                    quoteNotes,
                    quoteValidUntil,
                    quotedAt: quotedAt || new Date().toISOString(),
                    quotedBy: quotedBy || "Admin",
                  }),
                  // Preserve additionalNotes from the existing request
                  additionalNotes: getAdditionalNotes(req),
                };
              }
              return req;
            }) || [],
        );
      }

      return { previousRequests };
    },
    onError: (error, _variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousRequests) {
        queryClient.setQueryData(
          deviceRequestKeys.lists(),
          context.previousRequests,
        );
      }

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update device request status";

      toast.error(errorMessage);
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        `Device request ${
          variables.status === "rejected"
            ? "rejected"
            : variables.status === "quoted"
              ? "quoted"
              : "updated"
        } successfully!`,
      );

      // Send email notification if request was rejected
      if (variables.status === "rejected" && variables.request) {
        const request = variables.request;

        if (!request.userId) {
          console.error(
            `Rejection email: userId is missing for requestId: ${variables.requestId}`,
          );
        } else {
          console.log(
            `Rejection email: Attempting to send email for requestId: ${variables.requestId}, userId: ${request.userId}`,
          );
          // Send email asynchronously without blocking
          getUserEmailFromUserId(request.userId)
            .then(async (userEmail) => {
              if (!userEmail) {
                console.error(
                  `Rejection email: Could not retrieve user email for userId: ${request.userId}`,
                );
                return Promise.resolve({ success: false });
              }
              console.log(
                `Rejection email: Retrieved user email: ${userEmail} for userId: ${request.userId}`,
              );
              const emailData = await extractEmailDataFromRequest(
                request,
                userEmail,
              );
              return sendRejectionEmail({
                ...emailData,
                rejectionReason: variables.reviewNotes || "Request rejected",
                reviewedBy: "Admin",
                reviewedAt: variables.reviewedAt || new Date().toISOString(),
              });
            })
            .then((result) => {
              if (result.success) {
                console.log("Rejection email sent successfully");
              } else {
                console.error("Rejection email failed to send");
              }
            })
            .catch((error) => {
              // Silently handle email errors - don't affect main flow
              console.error("Failed to send rejection email:", error);
            });
        }
      } else if (variables.status === "rejected" && !variables.request) {
        console.warn(
          `Rejection email: Request data not provided for requestId: ${variables.requestId}. Email will not be sent.`,
        );
      }

      // Invalidate and refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: deviceRequestKeys.lists() });
    },
    onSettled: () => {
      // Always refetch after error or success to ensure server state is consistent
      queryClient.invalidateQueries({ queryKey: deviceRequestKeys.lists() });
    },
  });
}

// Hook to send quote for device request
export function useSendQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (quoteData: QuoteRequest) => {
      const body = {
        quotedPrice: quoteData.quotedPrice,
        quoteNotes: quoteData.quoteNotes,
        quoteValidUntil: quoteData.quoteValidUntil,
        quotedAt: quoteData.quotedAt || new Date().toISOString(),
        quotedBy: quoteData.quotedBy || "Admin", // TODO: Get from auth context
        status: "quoted",
      };

      const response = await apiClient.patch<QuoteResponse>(
        `/devices/request/${quoteData.requestId}/status`,
        body,
      );

      return response.data;
    },
    onMutate: async (quoteData) => {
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
              const matches = req.id === quoteData.requestId;
              return matches
                ? {
                    ...req,
                    status: "quoted" as typeof req.status,
                    quotedPrice: quoteData.quotedPrice,
                    quotedAt: quoteData.quotedAt || new Date().toISOString(),
                    quoteNotes: quoteData.quoteNotes,
                    quoteValidUntil: quoteData.quoteValidUntil,
                    quotedBy: quoteData.quotedBy || "Admin",
                  }
                : req;
            }) || [],
        );
      }

      return { previousRequests };
    },
    onError: (error, _variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousRequests) {
        queryClient.setQueryData(
          deviceRequestKeys.lists(),
          context.previousRequests,
        );
      }

      const errorMessage =
        error instanceof Error ? error.message : "Failed to send quote";

      toast.error(errorMessage);
    },
    onSuccess: async (_data, variables) => {
      toast.success(`Quote of $${variables.quotedPrice} sent successfully!`);

      // Send email notification for quote
      if (variables.request) {
        const request = variables.request;

        if (!request.userId) {
          console.error(
            `Quote email: userId is missing for requestId: ${variables.requestId}`,
          );
        } else {
          console.log(
            `Quote email: Attempting to send email for requestId: ${variables.requestId}, userId: ${request.userId}`,
          );
          // Send email asynchronously without blocking
          getUserEmailFromUserId(request.userId)
            .then(async (userEmail) => {
              if (!userEmail) {
                console.error(
                  `Quote email: Could not retrieve user email for userId: ${request.userId}`,
                );
                return Promise.resolve({ success: false });
              }
              console.log(
                `Quote email: Retrieved user email: ${userEmail} for userId: ${request.userId}`,
              );
              const emailData = await extractEmailDataFromRequest(
                request,
                userEmail,
              );
              return sendQuoteEmail({
                ...emailData,
                quotedPrice: variables.quotedPrice,
                quoteNotes: variables.quoteNotes,
                quoteValidUntil: variables.quoteValidUntil,
                quotedBy: variables.quotedBy || "Admin",
                quotedAt: variables.quotedAt || new Date().toISOString(),
                isRequoted: request.status === "rejected", // Check if this was previously rejected
                viewQuoteUrl: `https://dev.d1p57wkvj2uutb.amplifyapp.com/order-requests/${request.id}`,
              });
            })
            .then((result) => {
              if (result.success) {
                console.log("Quote email sent successfully");
              } else {
                console.error("Quote email failed to send");
              }
            })
            .catch((error) => {
              // Silently handle email errors - don't affect main flow
              console.error("Failed to send quote email:", error);
            });
        }
      } else {
        console.warn(
          `Quote email: Request data not provided for requestId: ${variables.requestId}. Email will not be sent.`,
        );
      }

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
