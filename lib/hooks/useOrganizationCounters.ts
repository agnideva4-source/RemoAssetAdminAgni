import { useQuery } from "@tanstack/react-query";
import {
  getOrganizationCounters,
  type OrganizationCountersResponse,
} from "@/lib/api/organizations";

// Query keys for consistent caching
export const organizationCountersKeys = {
  all: ["organizationCounters"] as const,
  detail: (userId: string) =>
    [...organizationCountersKeys.all, userId] as const,
};

/**
 * Hook to fetch organization counters (employees, devices) for admin panel
 * @param userId - Organization owner's user ID
 */
export function useOrganizationCounters(userId: string) {
  return useQuery<OrganizationCountersResponse>({
    queryKey: organizationCountersKeys.detail(userId),
    queryFn: () => getOrganizationCounters(userId),
    enabled: !!userId,
    staleTime: 30 * 1000, // 30 seconds
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

