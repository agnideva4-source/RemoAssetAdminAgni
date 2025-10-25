import { useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import type { Organization } from "@/lib/interface/organizations";
import { useDeviceRequests } from "./useDeviceRequests";

// Hook to extract organizations from device requests (organization data is already populated)
export function useOrganizations() {
  const { data: deviceRequests, ...deviceQueryState } = useDeviceRequests();

  // Extract and aggregate organization data from device requests
  const organizations = useMemo(() => {
    if (!deviceRequests) return [];

    const orgMap = new Map<string, Organization>();

    deviceRequests.forEach((request) => {
      const orgName = request.organizationName || "Unassigned";
      const orgId = request.organizationId || "unassigned";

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
  }, [deviceRequests]);

  return {
    data: organizations,
    ...deviceQueryState,
  };
}

// Hook to refresh organizations data (uses same queries as device requests and users)
export function useRefreshOrganizations() {
  const queryClient = useQueryClient();

  return () => {
    // Since organizations are derived from device requests, invalidate device requests
    queryClient.invalidateQueries({ queryKey: ["device-requests", "list"] });
  };
}
