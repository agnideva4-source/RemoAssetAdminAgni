/**
 * Manual Shipments Types
 * System for handling manual shipment requests outside EasyShip integration
 */

export interface Address {
  line_1: string;
  line_2?: string;
  city: string;
  state: string;
  postal_code: string;
  country_alpha2: string;
  country_name: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
}

export interface PackageDetails {
  weight: number; // in kg
  length: number; // in cm
  width: number; // in cm
  height: number; // in cm
  description: string;
  value: number; // monetary value
  currency: string; // e.g., "USD"
}

export interface QuoteOption {
  id: string;
  courierName: string;
  serviceLevel: string;
  estimatedCost: number;
  currency: string;
  estimatedDays: number;
  notes?: string;
  createdAt: string;
}

export type ManualShipmentStatus =
  | "pending_quote"
  | "quote_provided"
  | "quote_selected"
  | "payment_completed"
  | "tracking_provided"
  | "completed"
  | "cancelled";

export interface ManualShipmentRequest {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  organizationName?: string;
  deviceId: string;
  deviceName?: string;
  status: ManualShipmentStatus;
  originAddress: Address;
  destinationAddress: Address;
  packageDetails: PackageDetails;
  userNotes?: string;
  adminNotes?: string;

  // Quote phase
  quoteOptions?: QuoteOption[];
  quoteProvidedAt?: string;

  // Selection phase
  selectedQuoteId?: string;
  selectedQuote?: QuoteOption;

  // Payment phase
  paymentIntentId?: string;
  paidAmount?: number;
  paidCurrency?: string;
  paymentCompletedAt?: string;

  // Tracking phase
  trackingNumber?: string;
  trackingUrl?: string;
  courierName?: string;
  estimatedDeliveryDate?: string;
  trackingProvidedAt?: string;

  // Completion
  actualDeliveryDate?: string;
  completedAt?: string;

  // Cancellation
  cancelledAt?: string;
  cancellationReason?: string;

  createdAt: string;
  updatedAt: string;
}

export interface CreateManualShipmentRequestPayload {
  deviceId: string;
  originAddress: Address;
  destinationAddress: Address;
  packageDetails: PackageDetails;
  userNotes?: string;
}

export interface ProvideQuotePayload {
  requestId: string;
  quoteOptions: Omit<QuoteOption, "createdAt">[];
  adminNotes?: string;
}

export interface SelectQuotePayload {
  requestId: string;
  quoteId: string;
}

export interface CreatePaymentPayload {
  requestId: string;
}

export interface ConfirmPaymentPayload {
  requestId: string;
  paymentIntentId: string;
}

export interface ProvideTrackingPayload {
  requestId: string;
  trackingNumber: string;
  trackingUrl?: string;
  courierName: string;
  estimatedDeliveryDate?: string;
  adminNotes?: string;
}

export interface CancelRequestPayload {
  requestId: string;
  reason?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  details?: string[];
}

export interface CreatePaymentResponse {
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
  currency: string;
}

// Stats for admin dashboard
export interface ManualShipmentStats {
  total: number;
  pendingQuote: number;
  quoteProvided: number;
  quoteSelected: number;
  paymentCompleted: number;
  trackingProvided: number;
  completed: number;
  cancelled: number;
}

