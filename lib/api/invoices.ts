import apiClient from "./client";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  referenceNumber?: string;
  userId: string;
  checkoutId?: string;
  requestId?: string;
  customerName: string;
  customerEmail: string;
  issuedDate: string;
  paymentDueDate: string;
  items: Array<{
    name: string;
    quantity: number;
    amount: number;
    total: number;
    // Device details (optional for backward compatibility)
    brand?: string;
    processor?: string;
    ram?: string;
    storage?: string;
    screenSize?: string;
    displaySize?: string;
    diskSpace?: string;
    image?: string;
    description?: string;
    modelName?: string;
    category?: string;
    employeeId?: string;
  }>;
  subtotal: number;
  vat: number;
  total: number;
  currency: string;
  paymentMethod?: string;
  status: "pending" | "paid" | "unpaid" | "accepted" | "rejected";
  createdAt: string;
  updatedAt: string;
  acceptedAt?: string;
  acceptedBy?: string;
}

export interface InvoicesListResponse {
  success: boolean;
  data: Invoice[];
  message?: string;
}

export interface UpdateInvoiceStatusPayload {
  status: "paid" | "unpaid" | "pending" | "accepted" | "rejected";
  acceptedBy?: string;
}

/**
 * Fetch all invoices from the API
 * Endpoint: GET /invoices?status=paid|unpaid|pending|accepted|rejected
 */
export const fetchInvoices = async (
  status?: "paid" | "unpaid" | "pending" | "accepted" | "rejected"
): Promise<Invoice[]> => {
  const url = status ? `/invoices?status=${status}` : "/invoices";
  const response = await apiClient.get<Invoice[]>(url);
  return Array.isArray(response.data) ? response.data : [];
};

/**
 * Fetch a single invoice by ID (Client-side)
 * Endpoint: GET /invoices/:id
 */
export const fetchInvoiceById = async (id: string): Promise<Invoice> => {
  const response = await apiClient.get<Invoice>(`/invoices/${id}`);
  return response.data;
};

/**
 * Fetch a single invoice by ID (Server-side compatible)
 * This function can be used in both client and server components
 * Endpoint: GET /invoices/:id
 */
export const fetchInvoiceByIdServer = async (
  id: string,
  cookies?: { getAll: () => Array<{ name: string; value: string }> }
): Promise<Invoice> => {
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";

  // For server-side, use axios directly without interceptors
  const axios = (await import("axios")).default;

  // Extract auth token from cookies if available (server-side)
  let authToken: string | undefined;
  if (cookies) {
    // Get all cookies
    const cookieMap = new Map<string, string>();
    cookies.getAll().forEach((cookie: { name: string; value: string }) => {
      cookieMap.set(cookie.name, cookie.value);
    });

    // Find LastAuthUser cookie to get user pool ID
    const lastAuthUserCookie = Array.from(cookieMap.keys()).find((name) =>
      name.includes("LastAuthUser")
    );
    const userPoolId = lastAuthUserCookie
      ? cookieMap.get(lastAuthUserCookie)
      : null;

    // Find ID token (preferred for admin endpoints) or access token
    if (userPoolId) {
      // Try ID token first
      for (const [name, value] of cookieMap.entries()) {
        if (
          name.includes("CognitoIdentityServiceProvider") &&
          name.includes(userPoolId) &&
          name.includes("idToken")
        ) {
          authToken = value;
          break;
        }
      }
      // Fallback to access token
      if (!authToken) {
        for (const [name, value] of cookieMap.entries()) {
          if (
            name.includes("CognitoIdentityServiceProvider") &&
            name.includes(userPoolId) &&
            name.includes("accessToken")
          ) {
            authToken = value;
            break;
          }
        }
      }
    } else {
      // Fallback: find any ID token or access token
      for (const [name, value] of cookieMap.entries()) {
        if (
          name.includes("CognitoIdentityServiceProvider") &&
          (name.includes("idToken") || name.includes("accessToken"))
        ) {
          authToken = value;
          break;
        }
      }
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  // Axios will handle URL encoding automatically, but we ensure the ID is properly formatted
  const url = `${API_BASE_URL}/invoices/${id}`;
  
  try {
    const response = await axios.get<Invoice>(url, {
      headers,
      // Axios will automatically encode the URL, but we can be explicit
      params: undefined, // No query params
    });

    return response.data;
  } catch (error: unknown) {
    // Log detailed error information for debugging
    const axiosError = error as { message?: string; response?: { status?: number; statusText?: string; data?: unknown } };
    console.error("API Error fetching invoice:", {
      id,
      url,
      status: axiosError?.response?.status,
      statusText: axiosError?.response?.statusText,
      data: axiosError?.response?.data,
      message: axiosError?.message,
      hasAuthToken: !!authToken,
      authTokenLength: authToken?.length || 0,
    });
    throw error;
  }
};

/**
 * Update invoice status
 * Endpoint: PATCH /invoices/:id/status
 */
export const updateInvoiceStatus = async (
  id: string,
  payload: UpdateInvoiceStatusPayload
): Promise<Invoice> => {
  const response = await apiClient.patch<Invoice>(
    `/invoices/${id}/status`,
    payload
  );
  return response.data;
};
