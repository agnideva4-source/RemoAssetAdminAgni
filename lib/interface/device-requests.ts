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
  "approved",
  "rejected",
  "fulfilled",
] as const;

export const URGENCY_LEVELS = [
  "Low - Within 2 weeks",
  "Medium - Within 1 week",
  "High - Within 3 days",
  "Critical - Within 24 hours",
  "Other",
] as const;

export interface DeviceRequest {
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
  urgency: (typeof URGENCY_LEVELS)[number];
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

export interface DeviceRequestListResponse {
  success: boolean;
  data: Partial<DeviceRequest>[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface DeviceRequestQueryParams {
  status?: (typeof REQUEST_STATUSES)[number];
  organizationId?: string;
  limit?: number;
  offset?: number;
  sortBy?: "createdAt" | "updatedAt" | "urgency";
  order?: "asc" | "desc";
}
