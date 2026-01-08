import { useEffect, useRef } from "react";
import type { Device } from "@/lib/interface/devices";
import type { AddDeviceFormData } from "./AddDeviceDialog";
import {
  detectPlatformFromDevice,
  getHardwareTypeIdFromDevice,
  getFormStatusFromDevice,
} from "./deviceFormUtils";

interface UseEditDeviceFormProps {
  editDevice: Device | null;
  open: boolean;
  setActiveTab: (tab: string) => void;
  setFormData: React.Dispatch<React.SetStateAction<AddDeviceFormData>>;
  setImagePreview: (preview: string) => void;
}

/**
 * Custom hook to handle form initialization when editing a device
 */
export function useEditDeviceForm({
  editDevice,
  open,
  setActiveTab,
  setFormData,
  setImagePreview,
}: UseEditDeviceFormProps) {
  // Track the last editDevice ID we've populated to avoid re-populating on every render
  const lastPopulatedDeviceIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Only populate if we have a device, dialog is open, and we haven't already populated for this device
    if (
      editDevice &&
      open &&
      editDevice.id &&
      lastPopulatedDeviceIdRef.current !== editDevice.id
    ) {
      const platform = detectPlatformFromDevice(editDevice);
      const hardwareTypeId = getHardwareTypeIdFromDevice(editDevice, platform);
      const formStatus = getFormStatusFromDevice(editDevice);

      setActiveTab(platform);

      // Filter to only include valid rental plans (filter out any legacy/deprecated values)
      const validPlans = ["3", "6", "12", "24"] as const;
      const filteredRentalPlans = (editDevice.rentalPlans || []).filter(
        (plan): plan is "3" | "6" | "12" | "24" =>
          validPlans.includes(plan as (typeof validPlans)[number])
      );

      // Use terms from backend only - no default terms
      const rentalTerms = editDevice.rentalTermsAndConditions || [];

      setFormData({
        name: editDevice.name || "",
        brand: editDevice.brand || "",
        displaySize: editDevice.displaySize || "",
        ram: editDevice.ram || "",
        diskSpace: editDevice.diskSpace || "",
        processor: editDevice.processor || "",
        image: editDevice.image || "",
        hardwareTypeId: hardwareTypeId,
        status: formStatus,
        companyName: platform,
        platform: platform,
        serialNumber: editDevice.serialNumber || "",
        price: editDevice.price || "",
        totalQuantity: editDevice.totalQuantity || 0,
        height: editDevice.height || "",
        width: editDevice.width || "",
        weight: editDevice.weight || "",
        devicesAvailableIn: editDevice.devicesAvailableIn || [],
        deliveryCountries: editDevice.deliveryCountries || [],
        rentalPlans: filteredRentalPlans,
        rentalPlanPrices: editDevice.rentalPlanPrices || {},
        rentalTermsAndConditions: rentalTerms,
      });
      setImagePreview(editDevice.image || "");

      // Mark this device as populated
      lastPopulatedDeviceIdRef.current = editDevice.id;
    }

    // Reset the ref when dialog closes
    if (!open) {
      lastPopulatedDeviceIdRef.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editDevice?.id, open]);
}
