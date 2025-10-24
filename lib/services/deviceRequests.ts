"use server";

import { cookies } from "next/headers";
import type { DeviceRequestListResponse } from "@/lib/interface/device-requests";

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

export async function getAllDeviceRequests(): Promise<DeviceRequestListResponse> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Not authenticated");
    }

    const response = await fetch(`${API_BASE_URL}/devices/request/admin/all`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch device requests: ${response.statusText}`,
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
        limit: 20,
        offset: 0,
        hasMore: false,
      },
    };
  }
}

export async function updateDeviceRequestStatus(
  requestId: string,
  status: "pending" | "approved" | "rejected" | "fulfilled",
  reviewNotes?: string,
) {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Not authenticated");
    }

    const response = await fetch(
      `${API_BASE_URL}/devices/request/${requestId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, reviewNotes }),
      },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to update device request: ${response.statusText}`,
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Error updating device request:", error);
    throw error;
  }
}
