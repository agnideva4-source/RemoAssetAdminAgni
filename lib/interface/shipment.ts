// Shipment Types

export type ShipmentStatus =
  | "label_created"
  | "pickup_scheduled"
  | "pickup_confirmed"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "failed"
  | "cancelled";

export type ShipmentType =
  | "deployment" // New device to employee
  | "retrieval" // Device return from employee
  | "reassignment" // Employee to employee
  | "buyback" // Device being bought back
  | "repair"; // Device going to repair

export interface ShipmentAddress {
  name: string;
  company?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface ShipmentCarrier {
  name: string; // "FedEx", "UPS", "DHL", etc.
  logo?: string;
  trackingNumber: string;
  trackingUrl?: string;
}

export interface ShipmentDevice {
  id: string;
  name: string;
  brand: string;
  serialNumber: string;
  imageUrl?: string;
  category?: string;
}

export interface ShipmentEmployee {
  id: string;
  name: string;
  email: string;
  department?: string;
  avatar?: string;
}

export interface ShipmentEvent {
  id: string;
  status: ShipmentStatus;
  timestamp: string;
  location?: string;
  description: string;
}

export interface Shipment {
  id: string;
  organizationId: string;
  organizationName: string;

  type: ShipmentType;
  status: ShipmentStatus;

  device: ShipmentDevice;
  assignedEmployee?: ShipmentEmployee;
  previousEmployee?: ShipmentEmployee; // For reassignments

  fromAddress: ShipmentAddress;
  toAddress: ShipmentAddress;

  carrier?: ShipmentCarrier;

  // Dates
  labelCreatedAt: string;
  proposedPickupDate?: string;
  confirmedPickupDate?: string;
  pickupConfirmedBy?: "admin" | "client";
  estimatedDeliveryDate?: string;
  actualDeliveryDate?: string;

  // Tracking history
  events: ShipmentEvent[];

  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  notes?: string;
}

// Filter types
export interface ShipmentFilters {
  organizationId?: string;
  status?: ShipmentStatus[];
  type?: ShipmentType[];
  dateRange?: {
    from: string;
    to: string;
  };
  search?: string;
}

// API Response types
export interface ShipmentListResponse {
  success: boolean;
  data: Shipment[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ShipmentDetailResponse {
  success: boolean;
  data: Shipment;
}

// Stats type
export interface ShipmentStats {
  total: number;
  labelCreated: number;
  pickupScheduled: number;
  inTransit: number;
  delivered: number;
  failed: number;
}
