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

export interface CheckoutDeviceAssignment {
  deviceId: string;
  employeeId?: string;
  officeLocationId?: string;
  needsMdm?: boolean;
  rentalPlan?: "3" | "6" | "12" | "24";
}

export interface Checkout {
  id: string;
  userId: string;
  requestId?: string;
  deviceAssignments: CheckoutDeviceAssignment[];
  status: "pending" | "processing" | "completed" | "failed" | "rejected";
  createdAt: string;
  updatedAt: string;
}

// Fetch checkout by requestId
export async function getCheckoutByRequestId(
  requestId: string,
  cookieStore: ReadonlyRequestCookies
): Promise<Checkout | null> {
  try {
    const token = getAuthToken(cookieStore);

    if (!token) {
      throw new Error("Authentication required");
    }

    const response = await fetch(
      `${API_BASE_URL}/orders/checkout/request/${requestId}`,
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
        // Checkout not found for this request - this is okay, return null
        return null;
      }
      throw new Error(
        `Failed to fetch checkout: ${response.statusText}`
      );
    }

    const data = await response.json();

    if (!data.success || !data.data) {
      return null;
    }

    return data.data as Checkout;
  } catch (error) {
    console.error("Error fetching checkout by requestId:", error);
    // Return null instead of throwing - checkout might not exist yet
    return null;
  }
}





