// Buyback Types based on API documentation

export const BUYBACK_STATUSES = [
  "pending",
  "under_review",
  "quote_provided",
  "quote_accepted",
  "quote_rejected",
  "pickup_scheduled",
  "completed",
  "cancelled",
] as const;

export const BUYBACK_CONDITIONS = [
  "excellent",
  "good",
  "fair",
  "poor",
] as const;

export const BATTERY_HEALTH = [
  "excellent",
  "good",
  "fair",
  "poor",
  "not_applicable",
] as const;

export const BUYBACK_METHODS = [
  "Cash/Bank Transfer",
  "Credit toward new device",
  "Company asset retirement (no payment)",
  "Donation",
] as const;

export const BUYBACK_URGENCY_LEVELS = [
  "Low - Within 2 weeks",
  "Medium - Within 1 week",
  "High - Within 3 days",
  "Critical - Immediately",
] as const;

// Buyback Request Interface (matching actual API response)
export interface BuybackRequest {
  id: string;
  userId: string;
  company?: string; // Encrypted company/organization ID
  requestedBy: string;
  requestedByName: string;
  employeeId?: string;
  ownedDeviceId?: string; // Reference to the owned device

  // Organization Information (from API response)
  organizationName?: string;
  organizationId?: string;

  // Device Information
  deviceType: string;
  brand: string;
  modelName: string;
  yearOfPurchase?: string;
  originalPrice?: number;
  serialNumber?: string;
  assetTag?: string;

  // Device Specifications
  processor?: string;
  ram?: string;
  storage?: string;
  screenSize?: string;

  // Condition Information
  overallCondition: (typeof BUYBACK_CONDITIONS)[number];
  isFullyFunctional: boolean;
  physicalDamage?: string;
  batteryHealth?: (typeof BATTERY_HEALTH)[number];
  screenCondition?: string;
  missingAccessories?: string[];
  waterDamage?: boolean;
  knownIssues?: string;

  // Request Details
  reason: string;
  urgency?: (typeof BUYBACK_URGENCY_LEVELS)[number];
  preferredBuybackMethod: string; // Can be any string from user
  additionalNotes?: string;
  country?: string;

  // Status and Review
  status: (typeof BUYBACK_STATUSES)[number];
  reviewNotes?: string;

  // Quote Information
  priceType?: "fixed" | "range"; // Price type: fixed (single price) or range (min-max)
  quotedPrice?: number; // Legacy field - computed as average of min/max
  quotedMinPrice?: number;
  quotedMaxPrice?: number;
  quotedBy?: string;
  quotedAt?: string;
  quoteNotes?: string;
  quoteValidUntil?: string;
  pickupDetails?: string;

  // Pickup Scheduling
  pickupDate?: string;
  pickupTime?: string;
  pickupAddress?: string;
  pickupNotes?: string;

  // User Response (actual API field names)
  quoteAccepted?: boolean;
  quoteRespondedAt?: string;
  userResponseNotes?: string;

  // Completion
  completionNotes?: string;

  // Photos (actual API field name)
  devicePhotos?: string[]; // Array of S3 URLs

  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface BuybackRequestWithOrg extends BuybackRequest {
  organizationName?: string;
  organizationId?: string;
}

export interface BuybackListResponse {
  success: boolean;
  message: string;
  data: BuybackRequest[];
  totalCount?: number;
  returnedCount?: number;
}

export interface BuybackQuoteRequest {
  priceType: "fixed" | "range";
  quotedMinPrice: number;
  quotedMaxPrice: number;
  quoteNotes?: string;
  quoteValidUntil?: string;
  pickupDetails?: string;
}

export interface BuybackQuoteResponse {
  success: boolean;
  message: string;
  data: BuybackRequest;
}

export interface BuybackStatusUpdate {
  status: (typeof BUYBACK_STATUSES)[number];
  reviewNotes?: string;
}

export interface BuybackAcceptRejectRequest {
  accepted: boolean;
  userNotes?: string;
}

export interface BuybackSchedulePickupRequest {
  pickupDate: string;
  pickupTime: string;
  pickupAddress: string;
  pickupNotes?: string;
}

export interface BuybackCompleteRequest {
  completionNotes?: string;
}

export type BuybackQueryParams = Record<string, unknown>;
