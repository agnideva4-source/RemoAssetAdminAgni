import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";

// Helper to get auth token from cookies server-side
function getAuthToken(cookieStore: ReadonlyRequestCookies): string | null {
  const allCookies = cookieStore.getAll();

  // Find LastAuthUser cookie to get user pool ID
  const lastAuthUserCookie = allCookies.find((cookie) =>
    cookie.name.includes("LastAuthUser")
  );

  const userPoolId = lastAuthUserCookie?.value || null;

  // Find ID token (preferred for admin endpoints)
  const idTokenCookie = allCookies.find(
    (cookie) =>
      cookie.name.includes("CognitoIdentityServiceProvider") &&
      cookie.name.includes(userPoolId || "") &&
      cookie.name.includes("idToken")
  );

  if (idTokenCookie) {
    return idTokenCookie.value;
  }

  // Fallback to access token
  const accessTokenCookie = allCookies.find(
    (cookie) =>
      cookie.name.includes("CognitoIdentityServiceProvider") &&
      cookie.name.includes(userPoolId || "") &&
      cookie.name.includes("accessToken")
  );

  return accessTokenCookie?.value || null;
}

export interface OwnedDevice {
  id: string;
  originalDeviceId: string;
  deviceId?: string;
  name: string;
  brand?: string;
  image?: string;
  serialNumber?: string;
  employeeId?: string;
  officeLocationId?: string;
  currentLocation?: string;
  locationId?: string;
  assigned?: boolean;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OwnedDevicesCollection {
  id: string;
  userId: string;
  devices: OwnedDevice[];
  createdAt: string;
  updatedAt: string;
}

// Fetch owned devices by userId (for admin to see actual device assignments after purchase)
export async function getOwnedDevicesByUserId(
  userId: string,
  cookieStore: ReadonlyRequestCookies
): Promise<OwnedDevicesCollection | null> {
  try {
    const token = getAuthToken(cookieStore);

    if (!token) {
      throw new Error("Authentication required");
    }

    const response = await fetch(
      `${API_BASE_URL}/owned-devices/user/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store", // Always fetch fresh data
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        // No owned devices for this user - this is okay
        return null;
      }
      throw new Error(
        `Failed to fetch owned devices: ${response.statusText}`
      );
    }

    const data = await response.json();

    if (!data.success || !data.data) {
      return null;
    }

    return data.data as OwnedDevicesCollection;
  } catch (error) {
    console.error("Error fetching owned devices by userId:", error);
    // Return null instead of throwing - owned devices might not exist yet
    return null;
  }
}

