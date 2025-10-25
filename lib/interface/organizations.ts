// Organization Types
// Based on backend API response format

export interface Organization {
  id: string; // Organization name (used as ID)
  name: string; // Organization name
  totalRequestsCount: number; // Total number of device requests
  pendingRequestsCount: number; // Number of pending requests
  domain: string | null; // Email domain (optional, currently null)
  totalEmployees: number | null; // Number of employees (optional, currently null)
  createdAt: string; // ISO 8601 date string (earliest request)
  updatedAt: string; // ISO 8601 date string (latest request)
}

export interface OrganizationListResponse {
  success: boolean;
  data: Organization[];
}

export type OrganizationQueryParams = Record<string, unknown>;
