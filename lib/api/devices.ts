import { apiClient } from "@/lib/api/client";
import type { Device } from "@/lib/interface";

export interface DevicesPaginatedResponse {
  devices: Device[];
  nextToken: string | null;
}

export interface FetchDevicesPaginatedOptions {
  limit?: number;
  nextToken?: string;
  status?: string;
  country?: string;
}

/**
 * Fetch devices using the latest paginated API.
 * GET /devices?limit=&nextToken=&status=&country=
 */
export async function fetchDevicesPaginated(
  options: FetchDevicesPaginatedOptions = {}
): Promise<DevicesPaginatedResponse> {
  const params = new URLSearchParams();
  if (options.limit) params.set("limit", String(options.limit));
  if (options.nextToken) params.set("nextToken", options.nextToken);
  if (options.status) params.set("status", options.status);
  if (options.country) params.set("country", options.country);

  const url = params.toString() ? `/devices?${params}` : "/devices";
  const response = await apiClient.get<DevicesPaginatedResponse>(url);

  const devices = response.data?.devices ?? [];
  const nextToken = response.data?.nextToken ?? null;

  return { devices, nextToken };
}
