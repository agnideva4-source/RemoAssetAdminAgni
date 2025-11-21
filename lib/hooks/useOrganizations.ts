import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import type { Organization } from "@/lib/interface/organizations";
import { useDeviceRequests } from "./useDeviceRequests";
import { logOrganizationsKeys } from "./useLogs";
import apiClient from "@/lib/api/client";

interface LogOrganization {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface LogOrganizationsResponse {
  success: boolean;
  data: LogOrganization[];
  message: string;
}

// Hook to fetch organizations from logs
function useLogOrganizations() {
  return useQuery({
    queryKey: logOrganizationsKeys.list(),
    queryFn: async (): Promise<LogOrganization[]> => {
      try {
        const response = await apiClient.get<LogOrganizationsResponse>(
          "/logs/admin/organizations"
        );
        if (response.data.success) {
          return response.data.data;
        }
        return [];
      } catch (error) {
        // Silently fail if endpoint doesn't exist or fails
        console.warn("Failed to fetch organizations from logs:", error);
        return [];
      }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: false, // Don't retry on failure
  });
}

// Hook to extract organizations from device requests (organization data is already populated)
export function useOrganizations() {
  const { data: deviceRequests, ...deviceQueryState } = useDeviceRequests();
  const { data: logOrganizations = [] } = useLogOrganizations();

  // Extract and aggregate organization data from device requests
  const organizations = useMemo(() => {
    const orgMap = new Map<string, Organization>();

    // First, add organizations from logs (these might not have device requests)
    logOrganizations.forEach((logOrg) => {
      if (!orgMap.has(logOrg.id)) {
        orgMap.set(logOrg.id, {
          id: logOrg.id,
          name: logOrg.name,
          totalRequestsCount: 0,
          pendingRequestsCount: 0,
          domain: null,
          totalEmployees: null,
          createdAt: logOrg.createdAt,
          updatedAt: logOrg.updatedAt,
        });
      }
    });

    // Then, add/update organizations from device requests
    if (deviceRequests) {
      deviceRequests.forEach((request) => {
        const orgName = request.organizationName || "Unassigned";
        const orgId = request.organizationId || "unassigned";

        if (!orgMap.has(orgId)) {
          orgMap.set(orgId, {
            id: orgId,
            name: orgName,
            totalRequestsCount: 0,
            pendingRequestsCount: 0,
            domain: null,
            totalEmployees: null,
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
    }

    return Array.from(orgMap.values());
  }, [deviceRequests, logOrganizations]);

  return {
    data: organizations,
    ...deviceQueryState,
  };
}

// Hook to refresh organizations data (uses same queries as device requests, logs, and users)
export function useRefreshOrganizations() {
  const queryClient = useQueryClient();

  return () => {
    // Invalidate both device requests and log organizations
    queryClient.invalidateQueries({ queryKey: ["device-requests", "list"] });
    queryClient.invalidateQueries({ queryKey: logOrganizationsKeys.list() });
  };
}
