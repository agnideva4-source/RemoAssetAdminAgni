// Device Types

export interface HardwareType {
  id: string;
  name: string;
}

export interface Device {
  id: string;
  name: string;
  brand: string;
  displaySize: string;
  ram: string;
  image: string;
  diskSpace: string;
  processor: string;
  visible: boolean;
  sortOrder: number;
  recommended: boolean;
  hardwareType?: HardwareType | string | null;
  status?: "rental" | "purchase" | "refurbished" | "disabled" | "deleted";
  originalStatus?: "rental" | "purchase" | "refurbished"; // Original status before being disabled/deleted
  price?: string;
  serialNumber?: string; // Serial number for refurbished devices
  platform?: string;
  companyName?: string;
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
  rentalPlans?: ("3" | "6" | "12" | "24" | "32")[]; // Rental plan durations in months
  requiresDeposit?: boolean; // Whether advance deposit is required for rental devices
  createdAt: string;
  updatedAt: string;
}

export interface DevicesListResponse {
  success?: boolean;
  data: Device[];
}

export type DeviceQueryParams = Record<string, unknown>;
