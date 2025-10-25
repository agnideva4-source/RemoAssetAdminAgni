import { useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import type { Organization } from "@/lib/interface/organizations";
import { useDeviceRequests } from "./useDeviceRequests";
import { useUsers } from "./useUsers";
import type { User } from "@/lib/interface/users";

// Hook to extract organizations from device requests and users data
export function useOrganizations() {
  const { data: deviceRequests, ...deviceQueryState } = useDeviceRequests();
  const { data: users, ...userQueryState } = useUsers();

  // Create a map of users by cognitoUserId for quick lookup
  const usersById = useMemo(() => {
    if (!users) return new Map<string, User>();
    return new Map(users.map((user) => [user.cognitoUserId, user]));
  }, [users]);

  // Extract and aggregate organization data from device requests and users
  const organizations = useMemo(() => {
    if (!deviceRequests) return [];

    const orgMap = new Map<string, Organization>();

    deviceRequests.forEach((request) => {
      // Get user data to find the organization name
      const user = usersById.get(request.userId);
      const orgName = user?.company || "Unassigned";
      const orgId = user?.company || "unassigned"; // Use company name as org ID

      if (!orgMap.has(orgId)) {
        orgMap.set(orgId, {
          id: orgId,
          name: orgName,
          totalRequestsCount: 0,
          pendingRequestsCount: 0,
          domain: null, // Not available in current API response
          totalEmployees: null, // Not available in current API response
          createdAt: request.createdAt || new Date().toISOString(),
          updatedAt: request.updatedAt || new Date().toISOString(),
        });
      }

      const org = orgMap.get(orgId);
      if (!org) return;
      org.totalRequestsCount++;

      if (request.status === "pending") {
        org.pendingRequestsCount++;
      }

      // Update creation date to earliest request
      if (
        request.createdAt &&
        new Date(request.createdAt) < new Date(org.createdAt)
      ) {
        org.createdAt = request.createdAt;
      }

      // Update modification date to latest request
      if (
        request.updatedAt &&
        new Date(request.updatedAt) > new Date(org.updatedAt)
      ) {
        org.updatedAt = request.updatedAt;
      }
    });

    return Array.from(orgMap.values());
  }, [deviceRequests, usersById]);

  // Loading state is true if either query is loading
  const isLoading = deviceQueryState.isLoading || userQueryState.isLoading;
  const error = deviceQueryState.error || userQueryState.error;

  return {
    data: organizations,
    isLoading,
    error,
  };
}

// Hook to refresh organizations data (uses same queries as device requests and users)
export function useRefreshOrganizations() {
  const queryClient = useQueryClient();

  return () => {
    // Since organizations are derived from device requests and users, invalidate both
    queryClient.invalidateQueries({ queryKey: ["device-requests", "list"] });
    queryClient.invalidateQueries({ queryKey: ["users", "list"] });
  };
}
