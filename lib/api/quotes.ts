import type { QuoteFormValues } from "@/components/Quotes/QuotePDFDocument/quoteFormSchema";
import apiClient from "./client";

export interface Quote {
  id: string;
  quoteId: string;
  clientName: string;
  emailAddress: string;
  address: string;
  cityState: string;
  organizationName: string;
  contactNumber: string;
  country: string;
  quoteValidity: string;
  quoteDate: string;
  description?: string;
  termsAndConditions?: string;
  leaseTenure?: string;
  monthlyRental?: number;
  oneTimeSetup?: number;
  securityMDM?: number;
  totalProposalValue?: number;
  lineItems: Array<{
    type: string;
    description?: string;
    country?: string;
    qty?: number | null;
    pricePerUnit?: number | null;
  }>;
  subtotal?: number;
  tax?: number;
  taxAmount?: number;
  grandTotal: number;
  status: "draft" | "saved" | "sent" | "accepted" | "rejected";
  createdAt: string;
  updatedAt: string;
}

export interface QuotesListResponse {
  success: boolean;
  data: Quote[];
  message?: string;
}

export interface SaveQuotePayload {
  // Client Details
  clientName: string;
  emailAddress: string;
  address: string;
  cityState: string;
  organizationName: string;
  contactNumber: string;
  country: string;

  // Quote Details
  quoteValidity: string;
  quoteDate?: string; // ISO date string

  // Line Items
  lineItems: Array<{
    type: string;
    description?: string;
    country?: string;
    qty?: number | null;
    pricePerUnit?: number | null;
  }>;

  // Description/Notes
  description?: string;

  // Terms & Conditions
  termsAndConditions?: string;

  // Proposal Summary Fields
  leaseTenure?: string;
  monthlyRental?: number;
  oneTimeSetup?: number;
  securityMDM?: number;
  totalProposalValue?: number;

  // Calculated fields (optional, can be calculated on backend too)
  subtotal?: number;
  tax?: number;
  taxAmount?: number;
  grandTotal?: number;

  // Status
  status?: "draft" | "saved" | "sent" | "accepted" | "rejected";
}

export interface SaveQuoteResponse {
  success: boolean;
  data: {
    id: string;
    quoteId: string;
    createdAt: string;
    updatedAt: string;
  };
  message?: string;
}

export const saveQuote = async (
  data: QuoteFormValues,
  status: "draft" | "saved" = "draft"
): Promise<SaveQuoteResponse> => {
  // Calculate totals
  const lineItems = data.lineItems || [];
  const subtotal = lineItems.reduce((sum, item) => {
    const qty = item.qty ?? 0;
    const price = item.pricePerUnit ?? 0;
    return sum + qty * price;
  }, 0);
  const tax = data.tax ?? 0;
  const taxAmount = (subtotal * tax) / 100;
  const grandTotal = subtotal + taxAmount;

  // Prepare payload
  const payload: SaveQuotePayload = {
    clientName: data.clientName || "",
    emailAddress: data.emailAddress,
    address: data.address || "",
    cityState: data.cityState || "",
    organizationName: data.organizationName || "",
    contactNumber: data.contactNumber || "",
    country: data.country || "",
    quoteValidity: data.quoteValidity || "",
    quoteDate: data.quoteDate
      ? new Date(data.quoteDate).toISOString()
      : undefined,
    lineItems: (data.lineItems || []).map((item) => ({
      type: item.type || "",
      description: item.description,
      country: item.country,
      qty: item.qty ?? null,
      pricePerUnit: item.pricePerUnit ?? null,
    })),
    description: data.description,
    termsAndConditions: data.termsAndConditions,
    leaseTenure: data.leaseTenure,
    monthlyRental: data.monthlyRental ?? undefined,
    oneTimeSetup: data.oneTimeSetup ?? undefined,
    securityMDM: data.securityMDM ?? undefined,
    totalProposalValue: data.totalProposalValue ?? undefined,
    subtotal,
    tax,
    taxAmount,
    grandTotal,
    status,
  };

  const response = await apiClient.post<SaveQuoteResponse>(
    "/quote-admin",
    payload
  );

  return response.data;
};

/**
 * Update an existing quote
 *
 * Endpoint: PUT /quote-admin/:id
 */
export const updateQuote = async (
  id: string,
  data: QuoteFormValues,
  status: "draft" | "saved" = "draft"
): Promise<SaveQuoteResponse> => {
  // Calculate totals
  const lineItems = data.lineItems || [];
  const subtotal = lineItems.reduce((sum, item) => {
    const qty = item.qty ?? 0;
    const price = item.pricePerUnit ?? 0;
    return sum + qty * price;
  }, 0);
  const tax = data.tax ?? 0;
  const taxAmount = (subtotal * tax) / 100;
  const grandTotal = subtotal + taxAmount;

  // Prepare payload
  const payload: SaveQuotePayload = {
    clientName: data.clientName || "",
    emailAddress: data.emailAddress,
    address: data.address || "",
    cityState: data.cityState || "",
    organizationName: data.organizationName || "",
    contactNumber: data.contactNumber || "",
    country: data.country || "",
    quoteValidity: data.quoteValidity || "",
    quoteDate: data.quoteDate
      ? new Date(data.quoteDate).toISOString()
      : undefined,
    lineItems: (data.lineItems || []).map((item) => ({
      type: item.type || "",
      description: item.description,
      country: item.country,
      qty: item.qty ?? null,
      pricePerUnit: item.pricePerUnit ?? null,
    })),
    description: data.description,
    termsAndConditions: data.termsAndConditions,
    leaseTenure: data.leaseTenure,
    monthlyRental: data.monthlyRental ?? undefined,
    oneTimeSetup: data.oneTimeSetup ?? undefined,
    securityMDM: data.securityMDM ?? undefined,
    totalProposalValue: data.totalProposalValue ?? undefined,
    subtotal,
    tax,
    taxAmount,
    grandTotal,
    status,
  };

  const response = await apiClient.put<SaveQuoteResponse>(
    `/quote-admin/${id}`,
    payload
  );

  return response.data;
};

/**
 * Fetch all quotes from the API
 *
 * Endpoint: GET /quote-admin
 * Full URL: http://localhost:4000/api/quote-admin/
 */
export const fetchQuotes = async (): Promise<Quote[]> => {
  const response = await apiClient.get<QuotesListResponse>("/quote-admin");

  if (response.data.success) {
    return response.data.data;
  }

  throw new Error(response.data.message || "Failed to fetch quotes");
};

/**
 * Fetch a single quote by ID (Client-side)
 * Uses apiClient which automatically adds auth token
 *
 * Endpoint: GET /quote-admin/:id
 */
export const fetchQuoteById = async (id: string): Promise<Quote> => {
  const response = await apiClient.get<{ success: boolean; data: Quote }>(
    `/quote-admin/${id}`
  );

  if (response.data.success) {
    return response.data.data;
  }

  throw new Error("Failed to fetch quote");
};

/**
 * Fetch a single quote by ID (Server-side compatible)
 * This function can be used in server components
 * Endpoint: GET /quote-admin/:id
 */
export const fetchQuoteByIdServer = async (
  id: string,
  cookies?: {
    getAll: () => Array<{ name: string; value: string }>;
    get: (name: string) => { value: string } | undefined;
  }
): Promise<Quote> => {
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

  const url = `${API_BASE_URL}/quote-admin/${id}`;

  try {
    const response = await axios.get<{ success: boolean; data: Quote }>(url, {
      headers,
    });

    if (response.data.success) {
      return response.data.data;
    }

    throw new Error("Failed to fetch quote");
  } catch (error: unknown) {
    // Log detailed error information for debugging
    const axiosError = error as {
      message?: string;
      response?: { status?: number; statusText?: string; data?: unknown };
    };
    console.error("API Error fetching quote:", {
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
