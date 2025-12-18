import { useEffect } from "react";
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
  useEffect(() => {
    if (editDevice && open) {
      const platform = detectPlatformFromDevice(editDevice);
      const hardwareTypeId = getHardwareTypeIdFromDevice(editDevice, platform);
      const formStatus = getFormStatusFromDevice(editDevice);

      setActiveTab(platform);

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
        price: editDevice.price || "",
        platform: platform,
        serialNumber: editDevice.serialNumber || "",
        devicesAvailableIn: editDevice.devicesAvailableIn || [],
        deliveryCountries: editDevice.deliveryCountries || [],
        rentalPlans: editDevice.rentalPlans || [],
      });
      setImagePreview(editDevice.image || "");
    }
  }, [editDevice, open, setActiveTab, setFormData, setImagePreview]);
}
