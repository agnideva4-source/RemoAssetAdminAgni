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
export const fetchInvoices = async (status?: "paid" | "unpaid" | "pending" | "accepted" | "rejected"): Promise<Invoice[]> => {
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
export const fetchInvoiceByIdServer = async (id: string): Promise<Invoice> => {
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

  // For server-side, use axios directly without interceptors
  const axios = (await import("axios")).default;
  const response = await axios.get<Invoice>(
    `${API_BASE_URL}/invoices/${id}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

/**
 * Update invoice status
 * Endpoint: PATCH /invoices/:id/status
 */
export const updateInvoiceStatus = async (
  id: string,
  payload: UpdateInvoiceStatusPayload
): Promise<Invoice> => {
  const response = await apiClient.patch<Invoice>(`/invoices/${id}/status`, payload);
  return response.data;
};

