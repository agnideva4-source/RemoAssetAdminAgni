/**
 * Manual Shipments API Client
 * Handles all API calls for manual shipment requests
 */

import { apiClient } from "./client";
import type {
  ManualShipmentRequest,
  CreateManualShipmentRequestPayload,
  ProvideQuotePayload,
  SelectQuotePayload,
  CreatePaymentPayload,
  CreatePaymentResponse,
  ConfirmPaymentPayload,
  ProvideTrackingPayload,
  ApiResponse,
  ManualShipmentStats,
} from "@/lib/interface/manual-shipments";

const BASE_PATH = "/easyship/manual-shipments";

/**
 * USER APIs
 */
export const manualShipmentUserApi = {
  /**
   * Create a new manual shipment request
   * POST /easyship/manual-shipments/request
   */
  createRequest: async (
    payload: CreateManualShipmentRequestPayload
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const response = await apiClient.post<ApiResponse<ManualShipmentRequest>>(
      `${BASE_PATH}/request`,
      payload
    );
    return response.data;
  },

  /**
   * Get user's own shipment requests
   * GET /easyship/manual-shipments/my-requests
   */
  getMyRequests: async (): Promise<ApiResponse<ManualShipmentRequest[]>> => {
    const response = await apiClient.get<ApiResponse<ManualShipmentRequest[]>>(
      `${BASE_PATH}/my-requests`
    );
    return response.data;
  },

  /**
   * Get a specific request by ID
   * GET /easyship/manual-shipments/request/:id
   */
  getRequestById: async (
    requestId: string
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const response = await apiClient.get<ApiResponse<ManualShipmentRequest>>(
      `${BASE_PATH}/request/${requestId}`
    );
    return response.data;
  },

  /**
   * Get requests for a specific device
   * GET /easyship/manual-shipments/device/:deviceId
   */
  getRequestsByDevice: async (
    deviceId: string
  ): Promise<ApiResponse<ManualShipmentRequest[]>> => {
    const response = await apiClient.get<ApiResponse<ManualShipmentRequest[]>>(
      `${BASE_PATH}/device/${deviceId}`
    );
    return response.data;
  },

  /**
   * Select a quote option
   * POST /easyship/manual-shipments/select-quote
   */
  selectQuote: async (
    payload: SelectQuotePayload
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const response = await apiClient.post<ApiResponse<ManualShipmentRequest>>(
      `${BASE_PATH}/select-quote`,
      payload
    );
    return response.data;
  },

  /**
   * Create payment intent
   * POST /easyship/manual-shipments/create-payment
   */
  createPayment: async (
    payload: CreatePaymentPayload
  ): Promise<ApiResponse<CreatePaymentResponse>> => {
    const response = await apiClient.post<
      ApiResponse<CreatePaymentResponse>
    >(`${BASE_PATH}/create-payment`, payload);
    return response.data;
  },

  /**
   * Confirm payment after Stripe payment
   * POST /easyship/manual-shipments/confirm-payment
   */
  confirmPayment: async (
    payload: ConfirmPaymentPayload
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const response = await apiClient.post<ApiResponse<ManualShipmentRequest>>(
      `${BASE_PATH}/confirm-payment`,
      payload
    );
    return response.data;
  },

  /**
   * Cancel a request
   * DELETE /easyship/manual-shipments/request/:id
   */
  cancelRequest: async (
    requestId: string,
    reason?: string
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const url = reason
      ? `${BASE_PATH}/request/${requestId}?reason=${encodeURIComponent(reason)}`
      : `${BASE_PATH}/request/${requestId}`;
    const response = await apiClient.delete<ApiResponse<ManualShipmentRequest>>(
      url
    );
    return response.data;
  },
};

/**
 * ADMIN APIs
 */
export const manualShipmentAdminApi = {
  /**
   * Get all pending requests (need quotes)
   * GET /easyship/manual-shipments/admin/pending
   */
  getPendingRequests: async (): Promise<
    ApiResponse<ManualShipmentRequest[]>
  > => {
    const response = await apiClient.get<ApiResponse<ManualShipmentRequest[]>>(
      `${BASE_PATH}/admin/pending`
    );
    return response.data;
  },

  /**
   * Get all paid requests (need tracking)
   * GET /easyship/manual-shipments/admin/paid
   */
  getPaidRequests: async (): Promise<ApiResponse<ManualShipmentRequest[]>> => {
    const response = await apiClient.get<ApiResponse<ManualShipmentRequest[]>>(
      `${BASE_PATH}/admin/paid`
    );
    return response.data;
  },

  /**
   * Get all requests (for admin overview)
   * GET /easyship/manual-shipments/admin/all
   */
  getAllRequests: async (): Promise<ApiResponse<ManualShipmentRequest[]>> => {
    const response = await apiClient.get<ApiResponse<ManualShipmentRequest[]>>(
      `${BASE_PATH}/admin/all`
    );
    return response.data;
  },

  /**
   * Provide quote options to user
   * POST /easyship/manual-shipments/admin/provide-quote
   */
  provideQuote: async (
    payload: ProvideQuotePayload
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const response = await apiClient.post<ApiResponse<ManualShipmentRequest>>(
      `${BASE_PATH}/admin/provide-quote`,
      payload
    );
    return response.data;
  },

  /**
   * Provide tracking information
   * POST /easyship/manual-shipments/admin/provide-tracking
   */
  provideTracking: async (
    payload: ProvideTrackingPayload
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const response = await apiClient.post<ApiResponse<ManualShipmentRequest>>(
      `${BASE_PATH}/admin/provide-tracking`,
      payload
    );
    return response.data;
  },

  /**
   * Mark request as completed
   * PATCH /easyship/manual-shipments/admin/:id/complete
   */
  markAsCompleted: async (
    requestId: string
  ): Promise<ApiResponse<ManualShipmentRequest>> => {
    const response = await apiClient.patch<ApiResponse<ManualShipmentRequest>>(
      `${BASE_PATH}/admin/${requestId}/complete`
    );
    return response.data;
  },

  /**
   * Get stats for admin dashboard
   * GET /easyship/manual-shipments/admin/stats
   */
  getStats: async (): Promise<ApiResponse<ManualShipmentStats>> => {
    const response = await apiClient.get<ApiResponse<ManualShipmentStats>>(
      `${BASE_PATH}/admin/stats`
    );
    return response.data;
  },
};

// Export all APIs
export const manualShipmentApi = {
  user: manualShipmentUserApi,
  admin: manualShipmentAdminApi,
};

