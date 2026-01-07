// Device Types

export interface HardwareType {
  id: string;
  name: string;
}

// Rental plan prices mapping (plan duration -> price)
export type RentalPlanPrices = {
  "3"?: string;
  "6"?: string;
  "12"?: string;
  "24"?: string;
};

// Rental terms and conditions item
export interface RentalTermItem {
  heading: string;
  description: string;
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
  serialNumber?: string; // Serial number for refurbished devices
  price?: string; // Price for refurbished devices
  totalQuantity?: number; // Total quantity for refurbished devices
  height?: string; // Device height - required for new devices
  width?: string; // Device width - required for new devices
  weight?: string; // Device weight - required for new devices
  platform?: string;
  companyName?: string;
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
  rentalPlans?: ("3" | "6" | "12" | "24")[]; // Rental plan durations in months
  rentalPlanPrices?: RentalPlanPrices; // Price for each rental plan duration
  requiresDeposit?: boolean; // Whether advance deposit is required for rental devices
  rentalTermsAndConditions?: RentalTermItem[]; // Dynamic terms and conditions for rental devices
  createdAt: string;
  updatedAt: string;
}

export interface DevicesListResponse {
  success?: boolean;
  data: Device[];
}

export type DeviceQueryParams = Record<string, unknown>;
