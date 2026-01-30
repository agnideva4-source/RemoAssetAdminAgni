"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  Shipment,
  ShipmentStatus,
  ShipmentStats,
  ShipmentEmployee,
} from "@/lib/interface/shipment";

// Mock data for development
const mockShipments: Shipment[] = [
  {
    id: "ship-001",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    type: "deployment",
    status: "in_transit",
    device: {
      id: "dev-001",
      name: "MacBook Pro 14\"",
      brand: "Apple",
      serialNumber: "C02XL3QRJHD2",
      category: "Laptop",
    },
    assignedEmployee: {
      id: "emp-001",
      name: "John Doe",
      email: "john.doe@acme.com",
      department: "Engineering",
    },
    fromAddress: {
      name: "RemoAsset Warehouse",
      line1: "123 Warehouse St",
      city: "San Francisco",
      state: "CA",
      postalCode: "94102",
      country: "USA",
    },
    toAddress: {
      name: "John Doe",
      company: "Acme Corporation",
      line1: "456 Office Ave",
      city: "Los Angeles",
      state: "CA",
      postalCode: "90001",
      country: "USA",
    },
    carrier: {
      name: "FedEx",
      trackingNumber: "794644790132",
      trackingUrl: "https://www.fedex.com/fedextrack/?trknbr=794644790132",
    },
    labelCreatedAt: "2026-01-20T10:00:00Z",
    proposedPickupDate: "2026-01-22T09:00:00Z",
    confirmedPickupDate: "2026-01-22T09:00:00Z",
    pickupConfirmedBy: "client",
    estimatedDeliveryDate: "2026-01-27T17:00:00Z",
    events: [
      {
        id: "evt-001",
        status: "label_created",
        timestamp: "2026-01-20T10:00:00Z",
        description: "Shipping label created",
      },
      {
        id: "evt-002",
        status: "pickup_scheduled",
        timestamp: "2026-01-21T14:00:00Z",
        description: "Pickup scheduled",
      },
      {
        id: "evt-003",
        status: "in_transit",
        timestamp: "2026-01-22T11:00:00Z",
        location: "San Francisco, CA",
        description: "Package picked up and in transit",
      },
    ],
    createdAt: "2026-01-20T10:00:00Z",
    updatedAt: "2026-01-22T11:00:00Z",
    createdBy: "admin",
  },
  {
    id: "ship-002",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    type: "deployment",
    status: "delivered",
    device: {
      id: "dev-002",
      name: "iPhone 15 Pro",
      brand: "Apple",
      serialNumber: "DNQXK2ABC123",
      category: "Phone",
    },
    assignedEmployee: {
      id: "emp-002",
      name: "Jane Smith",
      email: "jane.smith@acme.com",
      department: "Marketing",
    },
    fromAddress: {
      name: "RemoAsset Warehouse",
      line1: "123 Warehouse St",
      city: "San Francisco",
      state: "CA",
      postalCode: "94102",
      country: "USA",
    },
    toAddress: {
      name: "Jane Smith",
      company: "Acme Corporation",
      line1: "789 Marketing Blvd",
      city: "Chicago",
      state: "IL",
      postalCode: "60601",
      country: "USA",
    },
    carrier: {
      name: "UPS",
      trackingNumber: "1Z999AA10123456784",
      trackingUrl: "https://www.ups.com/track?tracknum=1Z999AA10123456784",
    },
    labelCreatedAt: "2026-01-15T08:00:00Z",
    proposedPickupDate: "2026-01-17T09:00:00Z",
    confirmedPickupDate: "2026-01-17T09:00:00Z",
    pickupConfirmedBy: "admin",
    estimatedDeliveryDate: "2026-01-20T17:00:00Z",
    actualDeliveryDate: "2026-01-20T14:30:00Z",
    events: [
      {
        id: "evt-004",
        status: "label_created",
        timestamp: "2026-01-15T08:00:00Z",
        description: "Shipping label created",
      },
      {
        id: "evt-005",
        status: "pickup_scheduled",
        timestamp: "2026-01-16T10:00:00Z",
        description: "Pickup scheduled",
      },
      {
        id: "evt-006",
        status: "in_transit",
        timestamp: "2026-01-17T10:30:00Z",
        location: "San Francisco, CA",
        description: "Package in transit",
      },
      {
        id: "evt-007",
        status: "delivered",
        timestamp: "2026-01-20T14:30:00Z",
        location: "Chicago, IL",
        description: "Package delivered",
      },
    ],
    createdAt: "2026-01-15T08:00:00Z",
    updatedAt: "2026-01-20T14:30:00Z",
    createdBy: "admin",
  },
  {
    id: "ship-003",
    organizationId: "org-2",
    organizationName: "TechStart Inc",
    type: "reassignment",
    status: "pickup_scheduled",
    device: {
      id: "dev-003",
      name: "Dell XPS 15",
      brand: "Dell",
      serialNumber: "5CG8192H3Z",
      category: "Laptop",
    },
    assignedEmployee: {
      id: "emp-003",
      name: "Bob Wilson",
      email: "bob.wilson@techstart.com",
      department: "Sales",
    },
    previousEmployee: {
      id: "emp-004",
      name: "Alice Brown",
      email: "alice.brown@techstart.com",
      department: "Product",
    },
    fromAddress: {
      name: "Alice Brown",
      company: "TechStart Inc",
      line1: "321 Product Lane",
      city: "Seattle",
      state: "WA",
      postalCode: "98101",
      country: "USA",
    },
    toAddress: {
      name: "Bob Wilson",
      company: "TechStart Inc",
      line1: "654 Sales Dr",
      city: "Denver",
      state: "CO",
      postalCode: "80201",
      country: "USA",
    },
    carrier: {
      name: "FedEx",
      trackingNumber: "794644790133",
      trackingUrl: "https://www.fedex.com/fedextrack/?trknbr=794644790133",
    },
    labelCreatedAt: "2026-01-23T09:00:00Z",
    proposedPickupDate: "2026-01-28T09:00:00Z",
    estimatedDeliveryDate: "2026-01-31T17:00:00Z",
    events: [
      {
        id: "evt-008",
        status: "label_created",
        timestamp: "2026-01-23T09:00:00Z",
        description: "Shipping label created for reassignment",
      },
      {
        id: "evt-009",
        status: "pickup_scheduled",
        timestamp: "2026-01-24T11:00:00Z",
        description: "Pickup scheduled - awaiting confirmation",
      },
    ],
    createdAt: "2026-01-23T09:00:00Z",
    updatedAt: "2026-01-24T11:00:00Z",
    createdBy: "admin",
  },
  {
    id: "ship-004",
    organizationId: "org-2",
    organizationName: "TechStart Inc",
    type: "retrieval",
    status: "label_created",
    device: {
      id: "dev-004",
      name: "ThinkPad X1 Carbon",
      brand: "Lenovo",
      serialNumber: "PF2ABCD1",
      category: "Laptop",
    },
    assignedEmployee: {
      id: "emp-005",
      name: "Charlie Davis",
      email: "charlie.davis@techstart.com",
      department: "Finance",
    },
    fromAddress: {
      name: "Charlie Davis",
      company: "TechStart Inc",
      line1: "987 Finance Way",
      city: "Austin",
      state: "TX",
      postalCode: "73301",
      country: "USA",
    },
    toAddress: {
      name: "RemoAsset Warehouse",
      line1: "123 Warehouse St",
      city: "San Francisco",
      state: "CA",
      postalCode: "94102",
      country: "USA",
    },
    labelCreatedAt: "2026-01-25T14:00:00Z",
    proposedPickupDate: "2026-01-29T09:00:00Z",
    events: [
      {
        id: "evt-010",
        status: "label_created",
        timestamp: "2026-01-25T14:00:00Z",
        description: "Return shipping label created",
      },
    ],
    createdAt: "2026-01-25T14:00:00Z",
    updatedAt: "2026-01-25T14:00:00Z",
    createdBy: "admin",
  },
  {
    id: "ship-005",
    organizationId: "org-3",
    organizationName: "GlobalTech Solutions",
    type: "deployment",
    status: "out_for_delivery",
    device: {
      id: "dev-005",
      name: "MacBook Air M3",
      brand: "Apple",
      serialNumber: "FVFXW2JKPHDD",
      category: "Laptop",
    },
    assignedEmployee: {
      id: "emp-006",
      name: "Diana Evans",
      email: "diana.evans@globaltech.com",
      department: "Design",
    },
    fromAddress: {
      name: "RemoAsset Warehouse",
      line1: "123 Warehouse St",
      city: "San Francisco",
      state: "CA",
      postalCode: "94102",
      country: "USA",
    },
    toAddress: {
      name: "Diana Evans",
      company: "GlobalTech Solutions",
      line1: "555 Design Studio",
      city: "Portland",
      state: "OR",
      postalCode: "97201",
      country: "USA",
    },
    carrier: {
      name: "DHL",
      trackingNumber: "1234567890",
      trackingUrl: "https://www.dhl.com/track?tracknum=1234567890",
    },
    labelCreatedAt: "2026-01-21T11:00:00Z",
    proposedPickupDate: "2026-01-23T09:00:00Z",
    confirmedPickupDate: "2026-01-23T09:00:00Z",
    pickupConfirmedBy: "client",
    estimatedDeliveryDate: "2026-01-26T17:00:00Z",
    events: [
      {
        id: "evt-011",
        status: "label_created",
        timestamp: "2026-01-21T11:00:00Z",
        description: "Shipping label created",
      },
      {
        id: "evt-012",
        status: "pickup_scheduled",
        timestamp: "2026-01-22T09:00:00Z",
        description: "Pickup scheduled",
      },
      {
        id: "evt-013",
        status: "in_transit",
        timestamp: "2026-01-23T10:00:00Z",
        location: "San Francisco, CA",
        description: "Package in transit",
      },
      {
        id: "evt-014",
        status: "out_for_delivery",
        timestamp: "2026-01-26T08:00:00Z",
        location: "Portland, OR",
        description: "Out for delivery",
      },
    ],
    createdAt: "2026-01-21T11:00:00Z",
    updatedAt: "2026-01-26T08:00:00Z",
    createdBy: "admin",
  },
  {
    id: "ship-006",
    organizationId: "org-3",
    organizationName: "GlobalTech Solutions",
    type: "buyback",
    status: "failed",
    device: {
      id: "dev-006",
      name: "iPad Pro 12.9\"",
      brand: "Apple",
      serialNumber: "DMPXY1ABC789",
      category: "Tablet",
    },
    assignedEmployee: {
      id: "emp-007",
      name: "Edward Ford",
      email: "edward.ford@globaltech.com",
      department: "Operations",
    },
    fromAddress: {
      name: "Edward Ford",
      company: "GlobalTech Solutions",
      line1: "888 Ops Center",
      city: "Phoenix",
      state: "AZ",
      postalCode: "85001",
      country: "USA",
    },
    toAddress: {
      name: "RemoAsset Buyback Center",
      line1: "456 Buyback Ave",
      city: "San Francisco",
      state: "CA",
      postalCode: "94103",
      country: "USA",
    },
    carrier: {
      name: "FedEx",
      trackingNumber: "794644790134",
      trackingUrl: "https://www.fedex.com/fedextrack/?trknbr=794644790134",
    },
    labelCreatedAt: "2026-01-18T10:00:00Z",
    proposedPickupDate: "2026-01-20T09:00:00Z",
    confirmedPickupDate: "2026-01-20T09:00:00Z",
    pickupConfirmedBy: "client",
    events: [
      {
        id: "evt-015",
        status: "label_created",
        timestamp: "2026-01-18T10:00:00Z",
        description: "Buyback shipping label created",
      },
      {
        id: "evt-016",
        status: "pickup_scheduled",
        timestamp: "2026-01-19T09:00:00Z",
        description: "Pickup scheduled",
      },
      {
        id: "evt-017",
        status: "in_transit",
        timestamp: "2026-01-20T10:30:00Z",
        location: "Phoenix, AZ",
        description: "Package in transit",
      },
      {
        id: "evt-018",
        status: "failed",
        timestamp: "2026-01-22T15:00:00Z",
        location: "San Francisco, CA",
        description: "Delivery failed - address incorrect",
      },
    ],
    createdAt: "2026-01-18T10:00:00Z",
    updatedAt: "2026-01-22T15:00:00Z",
    createdBy: "admin",
    notes: "Address verification needed",
  },
];

// Fetch all shipments
export function useShipments() {
  return useQuery({
    queryKey: ["shipments"],
    queryFn: async (): Promise<Shipment[]> => {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500));
      return mockShipments;
    },
  });
}

// Fetch single shipment
export function useShipment(shipmentId: string | null) {
  return useQuery({
    queryKey: ["shipment", shipmentId],
    queryFn: async (): Promise<Shipment | null> => {
      if (!shipmentId) return null;
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockShipments.find((s) => s.id === shipmentId) || null;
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
