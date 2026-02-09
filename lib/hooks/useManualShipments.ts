/**
 * React Query hooks for Manual Shipments
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { manualShipmentApi } from "@/lib/api/manual-shipments";
import type {
  ProvideTrackingPayload,
  ProvideQuotePayload,
} from "@/lib/interface/manual-shipments";

// Query keys
export const MANUAL_SHIPMENT_KEYS = {
  all: ["manual-shipments"] as const,
  myRequests: () => [...MANUAL_SHIPMENT_KEYS.all, "my-requests"] as const,
  request: (id: string) => [...MANUAL_SHIPMENT_KEYS.all, "request", id] as const,
  device: (deviceId: string) => [...MANUAL_SHIPMENT_KEYS.all, "device", deviceId] as const,
  adminPending: () => [...MANUAL_SHIPMENT_KEYS.all, "admin", "pending"] as const,
  adminPaid: () => [...MANUAL_SHIPMENT_KEYS.all, "admin", "paid"] as const,
  adminAll: () => [...MANUAL_SHIPMENT_KEYS.all, "admin", "all"] as const,
  adminStats: () => [...MANUAL_SHIPMENT_KEYS.all, "admin", "stats"] as const,
};

/**
 * USER HOOKS
 */

// Get user's own requests
export function useMyManualShipmentRequests() {
  return useQuery({
    queryKey: MANUAL_SHIPMENT_KEYS.myRequests(),
    queryFn: async () => {
      const response = await manualShipmentApi.user.getMyRequests();
      return response.data || [];
    },
  });
}

// Get specific request by ID
export function useManualShipmentRequest(requestId: string) {
  return useQuery({
    queryKey: MANUAL_SHIPMENT_KEYS.request(requestId),
    queryFn: async () => {
      const response = await manualShipmentApi.user.getRequestById(requestId);
      return response.data;
    },
    enabled: !!requestId,
  });
}

// Get requests by device
export function useManualShipmentsByDevice(deviceId: string) {
  return useQuery({
    queryKey: MANUAL_SHIPMENT_KEYS.device(deviceId),
    queryFn: async () => {
      const response = await manualShipmentApi.user.getRequestsByDevice(deviceId);
      return response.data || [];
    },
    enabled: !!deviceId,
  });
}

/**
 * ADMIN HOOKS
 */

// Get pending requests (need quotes)
export function usePendingManualShipments() {
  return useQuery({
    queryKey: MANUAL_SHIPMENT_KEYS.adminPending(),
    queryFn: async () => {
      const response = await manualShipmentApi.admin.getPendingRequests();
      return response.data || [];
    },
  });
}

// Get paid requests (need tracking)
export function usePaidManualShipments() {
  return useQuery({
    queryKey: MANUAL_SHIPMENT_KEYS.adminPaid(),
    queryFn: async () => {
      const response = await manualShipmentApi.admin.getPaidRequests();
      return response.data || [];
    },
  });
}

// Get all requests
export function useAllManualShipments() {
  return useQuery({
    queryKey: MANUAL_SHIPMENT_KEYS.adminAll(),
    queryFn: async () => {
      const response = await manualShipmentApi.admin.getAllRequests();
      return response.data || [];
    },
  });
}

// Get admin stats
export function useManualShipmentStats() {
  return useQuery({
    queryKey: MANUAL_SHIPMENT_KEYS.adminStats(),
    queryFn: async () => {
      const response = await manualShipmentApi.admin.getStats();
      return response.data || {
        total: 0,
        pendingQuote: 0,
        quoteProvided: 0,
        quoteSelected: 0,
        paymentCompleted: 0,
        trackingProvided: 0,
        completed: 0,
        cancelled: 0,
      };
    },
  });
}

/**
 * MUTATION HOOKS
 */

// Provide quote
export function useProvideQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProvideQuotePayload) =>
      manualShipmentApi.admin.provideQuote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminPending() });
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminAll() });
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminStats() });
    },
  });
}

// Provide tracking
export function useProvideTracking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProvideTrackingPayload) =>
      manualShipmentApi.admin.provideTracking(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminPaid() });
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminAll() });
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminStats() });
    },
  });
}

// Mark as completed
export function useMarkManualShipmentCompleted() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (requestId: string) =>
      manualShipmentApi.admin.markAsCompleted(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminAll() });
      queryClient.invalidateQueries({ queryKey: MANUAL_SHIPMENT_KEYS.adminStats() });
    },
  });
}


