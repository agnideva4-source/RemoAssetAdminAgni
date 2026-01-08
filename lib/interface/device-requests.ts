// Device Request Types

export const CATEGORIES = [
  "Laptop",
  "Desktop",
  "Tablet",
  "Monitor",
  "Keyboard",
  "Mouse",
  "Headphones",
  "Webcam",
  "Other",
] as const;

export const REQUEST_STATUSES = [
  "pending",
  "quoted",
  "rejected",
  "completed",
] as const;

export const DEVICE_REQUEST_URGENCY_LEVELS = [
  "Low - Within 2 weeks",
  "Medium - Within 1 week",
  "High - Within 3 days",
  "Critical - Within 24 hours",
  "Other",
] as const;

// Actual API response structure for individual device requests
export interface DeviceRequest {
  id: string;
  extractWindowsHash: boolean;
  enrollInAppleBusinessManager: boolean;
  custom: boolean;
  deliveryDate: string;
  additionalNotes: string;
  selectedDevices: Array<{
    deviceId: string;
    quantity: number;
    country?: string; // Country for this specific device
    deliveryDate?: string; // Delivery date for this specific device (YYYY-MM-DD format)
    deviceDetails?: {
      id: string;
      name: string;
      brand: string;
      image: string;
      displaySize: string;
      ram: string;
      diskSpace: string;
      processor: string;
    };
  }>;
  status: (typeof REQUEST_STATUSES)[number];
  createdAt: string;
  updatedAt: string;
  // Optional fields from API
  deviceType?: string;
  specifications?: Record<string, unknown>;
  employeeCountry?: string;
  employeeId?: string;
  // Order type: factory_new (purchase) or refurbished
  orderType?: "factory_new" | "refurbished";
  // Assignment type fields
  assignmentType?: "inventory" | "employee" | "office_location" | "custom";
  country?: string;
  selectedOfficeLocationId?: string;
  officeAddress?: string;
  // Quote fields (added by admin)
  quotedPrice?: number;
  quotedAt?: string;
  quoteNotes?: string;
  quoteValidUntil?: string;
  quotedBy?: string;
  vatPercentage?: number; // VAT percentage (0-100)
  shippingAddress?: string; // Shipping address or "free shipping"
  vendorName?: string; // Vendor name for the quote
}

export interface DeviceRequestWithUser extends DeviceRequest {
  userId: string;
  requestedByName?: string;
  organizationName?: string;
  organizationId?: string;
  // Review fields (may be added by admin actions)
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  // Quote fields (added by admin)
  quotedPrice?: number;
  quotedAt?: string;
  quoteNotes?: string;
  quoteValidUntil?: string;
  quotedBy?: string;
  vatPercentage?: number; // VAT percentage (0-100)
  shippingAddress?: string; // Shipping address or "free shipping"
  vendorName?: string; // Vendor name for the quote
  employeeCountry?: string;
  country?: string;
  // Order type: factory_new (purchase) or refurbished
  orderType?: "factory_new" | "refurbished";
  // Assignment type fields
  assignmentType?: "inventory" | "employee" | "office_location" | "custom";
  selectedOfficeLocationId?: string;
  officeAddress?: string;
  // Per-country quotes for multi-country orders
  countryQuotes?: Array<{
    country: string;
    countryName: string;
    deliveryDate?: string;
    quotedPrice: number;
    vatPercentage?: number;
    quoteValidUntil?: string;
    quoteNotes?: string;
    shippingRequired: boolean;
    shippingAddress?: string;
    vendorName?: string;
    // Per-device quotes within this country
    deviceQuotes?: DeviceQuote[];
  }>;
}

// API response structure - requests grouped by user
export interface DeviceRequestGroup {
  id: string; // This is the userId (cognitoUserId)
  userId: string;
  requests: DeviceRequest[];
  createdAt: string;
  updatedAt: string;
  // Organization and user fields (populated from user data)
  organizationName?: string;
  organizationId?: string;
  requestedByName?: string;
}

export interface DeviceRequestListResponse {
  success: boolean;
  message: string;
  data: DeviceRequestGroup[];
  totalCount: number;
  returnedCount: number;
}

// Legacy interface for backward compatibility (flattened structure)
export interface LegacyDeviceRequest {
  id: string;
  userId: string;
  requestedBy: string;
  requestedByName: string;
  organizationId?: string;
  organizationName?: string;
  deviceName: string;
  category: (typeof CATEGORIES)[number];
  brand: string;
  processor: string;
  ram: string;
  storage: string;
  screenSize: string;
  operatingSystem: string;
  budget: string;
  urgency: (typeof DEVICE_REQUEST_URGENCY_LEVELS)[number];
  additionalRequirements?: string;
  justification: string;
  status: (typeof REQUEST_STATUSES)[number];
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
  // Custom device fields
  custom?: boolean;
  modelName?: string;
  deviceType?: string;
  additionalNotes?: string;
  specifications?: {
    processor?: string;
    ram?: string;
    storage?: string;
  };
  // Original request ID (for composite IDs created from order requests)
  originalRequestId?: string;
}

export interface LegacyDeviceRequestListResponse {
  success: boolean;
  data: Partial<LegacyDeviceRequest>[];
}

// Per-device quote data within a country
export interface DeviceQuote {
  deviceId: string; // Device ID
  deviceName?: string; // Device name for display
  quantity: number; // Quantity of this device
  pricePerUnit: number; // Price per unit for this device
  totalPrice: number; // Total price for this device (pricePerUnit * quantity)
  vatPercentage?: number; // VAT percentage for this device (0-100)
  shippingRequired?: boolean; // Whether shipping is required for this device
  shippingAddress?: string; // Shipping address for this device
  vendorName?: string; // Vendor name for this device
}

// Per-country quote data
export interface CountryQuote {
  country: string; // Country code
  countryName: string; // Country display name
  deliveryDate?: string; // Delivery date for this country
  quotedPrice: number;
  vatPercentage?: number; // VAT percentage (0-100)
  quoteValidUntil?: string;
  quoteNotes?: string;
  shippingRequired: boolean;
  shippingAddress?: string; // Shipping address or "free shipping"
  vendorName?: string; // Vendor name for the quote
  // Per-device quotes within this country
  deviceQuotes?: DeviceQuote[];
}

export interface QuoteRequest {
  requestId: string;
  quotedPrice: number;
  quoteNotes?: string;
  quoteValidUntil?: string;
  quotedAt?: string;
  quotedBy?: string;
  vatPercentage?: number; // VAT percentage (0-100)
  country?: string; // Country for inventory assignment type
  shippingAddress?: string; // Shipping address or "free shipping"
  vendorName?: string; // Vendor name for the quote
  request?: DeviceRequestWithUser; // Optional: full request data for email sending
  // Per-country quotes for multi-country orders
  countryQuotes?: CountryQuote[];
}

export interface QuoteResponse {
  success: boolean;
  data: {
    requestId: string;
    quotedPrice: number;
    quoteNotes?: string;
    quotedAt: string;
    quotedBy: string;
    status: "quoted";
  };
}

export type DeviceRequestQueryParams = Record<string, unknown>;
