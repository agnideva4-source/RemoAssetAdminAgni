"use server";

import { cookies } from "next/headers";
import type {
  DeviceRequestListResponse,
  DeviceRequestQueryParams,
} from "@/lib/interface/device-requests";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

async function getAuthToken(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const cookieNames = allCookies.map((cookie) => cookie.name);

    // Find the LastAuthUser cookie to get the user pool ID
    const lastAuthUserCookie = cookieNames.find((name) =>
      name.includes("LastAuthUser"),
    );

    if (!lastAuthUserCookie) {
      return null;
    }

    const userPoolId = cookieStore.get(lastAuthUserCookie)?.value;
    if (!userPoolId || userPoolId.trim() === "") {
      return null;
    }

    // Find the access token cookie
    const accessTokenCookie = cookieNames.find(
      (name) =>
        name.includes("CognitoIdentityServiceProvider") &&
        name.includes(userPoolId) &&
        name.includes("accessToken"),
    );

    if (!accessTokenCookie) {
      return null;
    }

    const accessToken = cookieStore.get(accessTokenCookie)?.value;
    return accessToken || null;
  } catch (error) {
    console.error("Error getting auth token:", error);
    return null;
  }
}

export async function getAllDeviceRequests(
  params: DeviceRequestQueryParams = {},
): Promise<DeviceRequestListResponse> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Not authenticated");
    }

    // Build query parameters
    const queryParams = new URLSearchParams();
    if (params.status) queryParams.append("status", params.status);
    if (params.organizationId)
      queryParams.append("organizationId", params.organizationId);
    if (params.limit !== undefined)
      queryParams.append("limit", params.limit.toString());
    if (params.offset !== undefined)
      queryParams.append("offset", params.offset.toString());
    if (params.sortBy) queryParams.append("sortBy", params.sortBy);
    if (params.order) queryParams.append("order", params.order);

    const queryString = queryParams.toString();
    const url = `${API_BASE_URL}/api/devices/request/admin/all${queryString ? `?${queryString}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Failed to fetch device requests:", errorText);
      throw new Error(
        `Failed to fetch device requests: ${response.status} ${response.statusText}`,
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching device requests:", error);
    return {
      success: false,
      data: [],
      pagination: {
        total: 0,
        limit: params.limit || 20,
        offset: params.offset || 0,
        hasMore: false,
      },
    };
  }
}

export async function updateDeviceRequestStatus(
  requestId: string,
  status: "pending" | "approved" | "rejected" | "fulfilled",
  reviewNotes?: string,
  reviewedAt?: string,
) {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Not authenticated");
    }

    const url = `${API_BASE_URL}/api/devices/request/${requestId}/status`;
    const body = {
      status,
      ...(reviewNotes && { reviewNotes }),
      ...(reviewedAt && { reviewedAt }),
    };

    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();

      let errorData: { error?: string; message?: string };
      try {
        errorData = JSON.parse(errorText);
      } catch (_e) {
        errorData = { error: errorText };
      }

      throw new Error(
        errorData.error ||
          errorData.message ||
          `Failed to update device request: ${response.statusText}`,
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error updating device request:", error);
    throw error;
  }
}
