import { apiClient } from "./client";

export interface OrganizationCounters {
  totalEmployees: number;
  activeEmployees: number;
  ownedDevices: number;
  ownedRentalDevices: number;
}

export interface OrganizationCountersResponse {
  success: boolean;
  data: OrganizationCounters;
}

/**
 * Fetch organization counters for admin panel
 * @param userId - Plain user ID (organization owner)
 * @returns Promise<OrganizationCountersResponse>
 */
export async function getOrganizationCounters(
  userId: string
): Promise<OrganizationCountersResponse> {
  try {
    const response = await apiClient.get<OrganizationCountersResponse>(
      `/dashboard/admin/organization/${userId}`
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Failed to fetch organization counters:", error);
    return {
      success: false,
      data: {
        totalEmployees: 0,
        activeEmployees: 0,
        ownedDevices: 0,
        ownedRentalDevices: 0,
      },
    };
  }
}

