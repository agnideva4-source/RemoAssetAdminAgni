"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  Shipment,
  ShipmentStatus,
  ShipmentStats,
  ShipmentEmployee,
} from "@/lib/interface/shipment";

// Fetch all shipments (no static data; integrate with API when available)
export function useShipments() {
  return useQuery({
    queryKey: ["shipments"],
    queryFn: async (): Promise<Shipment[]> => {
      return [];
    },
  });
}

// Fetch single shipment (no static data; integrate with API when available)
export function useShipment(shipmentId: string | null) {
  return useQuery({
    queryKey: ["shipment", shipmentId],
    queryFn: async (): Promise<Shipment | null> => {
      if (!shipmentId) return null;
      return null;
    },
    enabled: !!shipmentId,
  });
}

// Get shipment stats
export function useShipmentStats() {
  const { data: shipments } = useShipments();

  const stats: ShipmentStats = {
    total: shipments?.length || 0,
    labelCreated:
      shipments?.filter((s) => s.status === "label_created").length || 0,
    pickupScheduled:
      shipments?.filter(
        (s) =>
          s.status === "pickup_scheduled" || s.status === "pickup_confirmed"
      ).length || 0,
    inTransit:
      shipments?.filter(
        (s) => s.status === "in_transit" || s.status === "out_for_delivery"
      ).length || 0,
    delivered: shipments?.filter((s) => s.status === "delivered").length || 0,
    failed: shipments?.filter((s) => s.status === "failed").length || 0,
  };

  return stats;
}

// Update shipment status
export function useUpdateShipmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      shipmentId,
      status,
    }: {
      shipmentId: string;
      status: ShipmentStatus;
    }) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { shipmentId, status };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
  });
}

// Reassign device
export function useReassignDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      shipmentId,
      newEmployee,
      createNewShipment,
    }: {
      shipmentId: string;
      newEmployee: ShipmentEmployee;
      createNewShipment: boolean;
    }) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { shipmentId, newEmployee, createNewShipment };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
  });
}

// Cancel shipment
export function useCancelShipment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ shipmentId }: { shipmentId: string }) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { shipmentId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
  });
}
