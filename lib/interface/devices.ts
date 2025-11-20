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
  hardwareType?: HardwareType | null;
  status?: "rental" | "purchase";
  createdAt: string;
  updatedAt: string;
}

export interface DevicesListResponse {
  success?: boolean;
  data: Device[];
}

export type DeviceQueryParams = Record<string, unknown>;
