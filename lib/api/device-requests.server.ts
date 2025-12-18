import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import type { User } from "@/lib/interface/users";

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

// Fetch all device requests and find the one with matching ID
export async function getDeviceRequestById(
  requestId: string,
  cookieStore: ReadonlyRequestCookies
): Promise<DeviceRequestWithUser | null> {
  try {
    const token = getAuthToken(cookieStore);

    if (!token) {
      throw new Error("Authentication required");
    }

    // Fetch all device requests
    const deviceResponse = await fetch(`${API_BASE_URL}/devices/admin/raw`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store", // Always fetch fresh data
    });

    if (!deviceResponse.ok) {
      throw new Error(
        `Failed to fetch device requests: ${deviceResponse.statusText}`
      );
    }

    const deviceData = await deviceResponse.json();

    if (!deviceData.success) {
      throw new Error("Failed to fetch device requests");
    }

    // Fetch users to populate organization data
    const usersResponse = await fetch(`${API_BASE_URL}/users`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!usersResponse.ok) {
      throw new Error(`Failed to fetch users: ${usersResponse.statusText}`);
    }

    const usersData = await usersResponse.json();
    const users = Array.isArray(usersData) ? usersData : usersData?.data || [];
    const usersById = new Map(
      users.map((user: User) => [user.cognitoUserId, user])
    );

    // Find the request in the grouped data
    console.log(`Searching for request ID: ${requestId}`);
    console.log(`Total groups: ${deviceData.data?.length || 0}`);

    for (const group of deviceData.data) {
      if (!group.requests || !Array.isArray(group.requests)) {
        continue;
      }

      const request = group.requests.find(
        (req: { id: string }) => req.id === requestId
      );

      if (request) {
        console.log(`Found request in group for user: ${group.userId}`);
        const user = usersById.get(group.userId) as User | undefined;

        return {
          ...request,
          userId: group.userId,
          organizationName: user?.company || "Unassigned",
          organizationId: user?.company || "unassigned",
          requestedByName: user
            ? `${user.firstName} ${user.lastName}`
            : "Employee Not Yet Assigned",
        };
      }
    }

    console.log(`Request ${requestId} not found in any group`);
    return null;
  } catch (error) {
    console.error("Error fetching device request:", error);
    throw error;
  }
}
