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

      // Filter to only include valid rental plans (filter out any legacy/deprecated values)
      const validPlans = ["3", "6", "12", "24"] as const;
      const filteredRentalPlans = (editDevice.rentalPlans || []).filter(
        (plan): plan is "3" | "6" | "12" | "24" => 
          validPlans.includes(plan as typeof validPlans[number])
      );

      // Default rental terms for new rental devices or devices without terms
      const defaultRentalTerms = [
        { heading: "Rental Period", description: "The rental period begins on the delivery date and continues for the selected plan duration. Early termination may incur fees." },
        { heading: "Refundable Deposit", description: "A security deposit equivalent to 2 months' rental is required upfront. This will be refunded upon return of the device in good working condition." },
        { heading: "Monthly Payments", description: "Rental fees are charged monthly in advance. Late payments may result in service suspension or additional charges." },
        { heading: "Device Care", description: "The renter is responsible for maintaining the device in good condition. Normal wear and tear is acceptable; damage due to negligence, misuse, or unauthorized modifications will incur repair or replacement costs." },
        { heading: "Insurance", description: "Basic damage protection is included. Additional coverage options may be available." },
        { heading: "Return Policy", description: "Devices must be returned within 7 days of the rental period ending, in original packaging with all accessories. Failure to return may result in forfeiture of the deposit and additional charges." },
        { heading: "Ownership", description: "The device remains the property of the rental provider throughout the rental period. No modifications, repairs, or alterations are permitted without prior written consent." },
        { heading: "Data & Privacy", description: "The renter is responsible for backing up their data before returning the device. All data will be securely wiped upon return." },
        { heading: "Technical Support", description: "24/7 technical support is available for device-related issues covered under the rental agreement." },
        { heading: "Renewal & Extension", description: "Rental periods can be extended subject to device availability. Contact support at least 7 days before the end of your rental period." },
      ];

      // Use existing terms if available, otherwise use defaults for rental devices
      const rentalTerms = editDevice.rentalTermsAndConditions && editDevice.rentalTermsAndConditions.length > 0
        ? editDevice.rentalTermsAndConditions
        : formStatus === "rental" ? defaultRentalTerms : [];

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
        devicesAvailableIn: editDevice.devicesAvailableIn || [],
        deliveryCountries: editDevice.deliveryCountries || [],
        rentalPlans: filteredRentalPlans,
        rentalPlanPrices: editDevice.rentalPlanPrices || {},
        rentalTermsAndConditions: rentalTerms,
      });
      setImagePreview(editDevice.image || "");
    }
  }, [editDevice, open, setActiveTab, setFormData, setImagePreview]);
}
