import { apiClient } from "./client";

export interface VatSettings {
  id: string;
  vatRate: number;
  vatLabel: string;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VatSettingsResponse {
  success: boolean;
  data: VatSettings;
}

export interface UpdateVatSettingsDto {
  vatRate: number;
  vatLabel?: string;
  isEnabled?: boolean;
}

/**
 * Get VAT settings
 */
export async function getVatSettings(): Promise<VatSettings> {
  const response = await apiClient.get<VatSettingsResponse>("/settings/vat");
  return response.data;
}

/**
 * Update VAT settings
 */
export async function updateVatSettings(dto: UpdateVatSettingsDto): Promise<VatSettings> {
  const response = await apiClient.put<VatSettingsResponse>("/settings/vat", dto);
  return response.data;
}

