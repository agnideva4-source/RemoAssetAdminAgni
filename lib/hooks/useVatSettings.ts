import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getVatSettings, updateVatSettings, type UpdateVatSettingsDto, type VatSettings } from "../api/vat";

/**
 * Hook to fetch VAT settings
 */
export function useVatSettings() {
  return useQuery<VatSettings>({
    queryKey: ["vatSettings"],
    queryFn: getVatSettings,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
}

/**
 * Hook to update VAT settings
 */
export function useUpdateVatSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UpdateVatSettingsDto) => updateVatSettings(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vatSettings"] });
    },
  });
}

