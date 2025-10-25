"use server";

import { cookies } from "next/headers";
import axios from "axios";
import type {
  OrganizationListResponse,
  OrganizationQueryParams,
} from "@/lib/interface/organizations";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

async function getAuthToken(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const cookieNames = allCookies.map((cookie) => cookie.name);

    // Find the LastAuthUser cookie to get the user pool ID
    const lastAuthUserCookie = cookieNames.find((name) =>
      name.includes("LastAuthUser")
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
        name.includes("accessToken")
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

export async function getAllOrganizations(
  params: OrganizationQueryParams = {}
): Promise<OrganizationListResponse> {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Not authenticated");
    }

    const response = await axios.get(`${API_BASE_URL}/api/devices/admin/raw`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching organizations:", error);
    return {
      success: false,
      data: [],
    };
  }
}
