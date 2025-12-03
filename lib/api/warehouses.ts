import { apiClient } from "./client";

export interface CapacityBreakdown {
  laptops?: number;
  desktops?: number;
  mobiles?: number;
  tablets?: number;
  monitors?: number;
  peripherals?: number;
  accessories?: number;
  other?: number;
}

export type WarehouseFeature =
  | "climate-controlled"
  | "24-7-security"
  | "cctv-monitoring"
  | "fire-suppression"
  | "loading-docks"
  | "forklift-access"
  | "esd-protected"
  | "asset-tracking"
  | "same-day-dispatch"
  | "express-shipping"
  | "international-shipping"
  | "customs-clearance"
  | "device-testing"
  | "device-sanitization"
  | "data-wiping"
  | "device-repair"
  | "inventory-management"
  | "barcode-scanning"
  | "rfid-tracking"
  | "insurance-coverage";

export type WarehouseStatus = "active" | "inactive" | "maintenance";

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string | null;
  country: string;
  postalCode: string;
  region: string;
  contactEmail: string;
  contactPhone: string;
  managerName: string | null;
  totalCapacity: number;
  currentUtilization: number;
  capacityBreakdown: CapacityBreakdown;
  features: WarehouseFeature[];
  status: WarehouseStatus;
  operatingHours: string;
  timezone: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWarehouseDto {
  name: string;
  code: string;
  address: string;
  city: string;
  state?: string | null;
  country: string;
  postalCode: string;
  region: string;
  contactEmail: string;
  contactPhone: string;
  managerName?: string | null;
  totalCapacity: number;
  currentUtilization?: number;
  capacityBreakdown?: CapacityBreakdown;
  features?: WarehouseFeature[];
  status?: WarehouseStatus;
  operatingHours?: string;
  timezone?: string;
  notes?: string | null;
}

export interface UpdateWarehouseDto extends Partial<CreateWarehouseDto> {}

export interface GetWarehousesResponse {
  success: boolean;
  data: Warehouse[];
  message?: string;
}

export interface GetWarehouseResponse {
  success: boolean;
  data: Warehouse;
  message?: string;
}

export interface MutateWarehouseResponse {
  success: boolean;
  data: Warehouse;
  message?: string;
}

export interface DeleteWarehouseResponse {
  success: boolean;
  message: string;
}

// Feature display names mapping
export const featureDisplayNames: Record<WarehouseFeature, string> = {
  "climate-controlled": "Climate Controlled",
  "24-7-security": "24/7 Security",
  "cctv-monitoring": "CCTV Monitoring",
  "fire-suppression": "Fire Suppression System",
  "loading-docks": "Loading Docks",
  "forklift-access": "Forklift Access",
  "esd-protected": "ESD Protected Areas",
  "asset-tracking": "Real-time Asset Tracking",
  "same-day-dispatch": "Same-day Dispatch",
  "express-shipping": "Express Shipping",
  "international-shipping": "International Shipping",
  "customs-clearance": "Customs Clearance",
  "device-testing": "Device Testing & QA",
  "device-sanitization": "Device Sanitization",
  "data-wiping": "Certified Data Wiping",
  "device-repair": "Device Repair Services",
  "inventory-management": "Inventory Management System",
  "barcode-scanning": "Barcode Scanning",
  "rfid-tracking": "RFID Tracking",
  "insurance-coverage": "Full Insurance Coverage",
};

// All available features for selection
export const allFeatures: WarehouseFeature[] = [
  "climate-controlled",
  "24-7-security",
  "cctv-monitoring",
  "fire-suppression",
  "loading-docks",
  "forklift-access",
  "esd-protected",
  "asset-tracking",
  "same-day-dispatch",
  "express-shipping",
  "international-shipping",
  "customs-clearance",
  "device-testing",
  "device-sanitization",
  "data-wiping",
  "device-repair",
  "inventory-management",
  "barcode-scanning",
  "rfid-tracking",
  "insurance-coverage",
];

// Region options
export const regionOptions = [
  "North America",
  "Europe",
  "Asia Pacific",
  "Middle East",
  "South America",
  "Africa",
  "Australia & Oceania",
];

// Get all warehouses (admin - includes inactive)
export const getWarehousesAdmin = async (): Promise<Warehouse[]> => {
  const response = await apiClient.get<GetWarehousesResponse>(
    "/settings/warehouses/admin/all"
  );
  return response.data.data;
};

// Get a single warehouse
export const getWarehouse = async (warehouseId: string): Promise<Warehouse> => {
  const response = await apiClient.get<GetWarehouseResponse>(
    `/settings/warehouses/${warehouseId}`
  );
  return response.data.data;
};

// Create a new warehouse
export const createWarehouse = async (
  data: CreateWarehouseDto
): Promise<Warehouse> => {
  const response = await apiClient.post<MutateWarehouseResponse>(
    "/settings/warehouses/admin",
    data
  );
  return response.data.data;
};

// Update a warehouse
export const updateWarehouse = async (
  warehouseId: string,
  data: UpdateWarehouseDto
): Promise<Warehouse> => {
  const response = await apiClient.put<MutateWarehouseResponse>(
    `/settings/warehouses/admin/${warehouseId}`,
    data
  );
  return response.data.data;
};

// Delete a warehouse
export const deleteWarehouse = async (warehouseId: string): Promise<void> => {
  await apiClient.delete<DeleteWarehouseResponse>(
    `/settings/warehouses/admin/${warehouseId}`
  );
};

