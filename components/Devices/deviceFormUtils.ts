import type {
  Device,
  RentalPlanPrices,
  RentalTermItem,
} from "@/lib/interface/devices";
import { HARDWARE_TYPES, PLATFORM_HARDWARE_TYPES } from "./deviceConstants";
import type { AddDeviceFormData } from "./AddDeviceDialog";

/**
 * Detects the platform from device brand and hardware type
 */
export function detectPlatformFromDevice(editDevice: Device): string {
  // Use platform from device if available, otherwise determine from brand/hardwareType
  // Normalize platform to lowercase
  let platform = (
    editDevice.platform ||
    editDevice.companyName ||
    "apple"
  ).toLowerCase();

  // If no platform data, try to determine from brand
  if (!editDevice.platform && !editDevice.companyName) {
    const brand = editDevice.brand?.toLowerCase() || "";

    // Get hardware type name (handle both string and object format)
    let hardwareTypeName = "";
    if (typeof editDevice.hardwareType === "string") {
      hardwareTypeName = editDevice.hardwareType.toLowerCase();
    } else if (editDevice.hardwareType?.name) {
      hardwareTypeName = editDevice.hardwareType.name.toLowerCase();
    }

    if (brand.includes("apple")) {
      platform = "apple";
    } else if (
      brand.includes("microsoft") ||
      brand.includes("dell") ||
      brand.includes("hp") ||
      brand.includes("lenovo") ||
      brand.includes("asus") ||
      brand.includes("acer") ||
      brand.includes("msi")
    ) {
      platform = "windows";
    } else if (
      hardwareTypeName.includes("accessory") ||
      hardwareTypeName.includes("headphone") ||
      hardwareTypeName.includes("mouse") ||
      hardwareTypeName.includes("keyboard")
    ) {
      platform = "accessories";
    } else {
      // Default to windows for generic laptops
      platform = "windows";
    }
  }

  // Normalize platform to ensure it matches our keys
  if (platform === "macos") platform = "apple";

  return platform;
}

/**
 * Gets hardware type ID from device (handles both string and object formats)
 */
export function getHardwareTypeIdFromDevice(
  editDevice: Device,
  platform: string
): string {
  let hardwareTypeId = "";

  if (typeof editDevice.hardwareType === "string") {
    // Backend returns string like "Laptop", need to find matching ID
    const hardwareTypeName = editDevice.hardwareType;

    // First try to find in platform-specific types
    const platformTypes = PLATFORM_HARDWARE_TYPES[platform] || [];
    let matchingType = platformTypes.find(
      (ht) => ht.name.toLowerCase() === hardwareTypeName.toLowerCase()
    );

    // If not found in platform types, search all types
    if (!matchingType) {
      const allHardwareTypes = [
        ...HARDWARE_TYPES,
        ...Object.values(PLATFORM_HARDWARE_TYPES).flat(),
      ];
      matchingType = allHardwareTypes.find(
        (ht) => ht.name.toLowerCase() === hardwareTypeName.toLowerCase()
      );
    }

    hardwareTypeId = matchingType?.id || "";
  } else if (editDevice.hardwareType?.id) {
    // Frontend format with id
    hardwareTypeId = editDevice.hardwareType.id;
  }

  return hardwareTypeId;
}

/**
 * Determines form status from device status
 */
export function getFormStatusFromDevice(
  editDevice: Device
): "rental" | "purchase" | "refurbished" {
  if (
    editDevice.status === "rental" ||
    editDevice.status === "purchase" ||
    editDevice.status === "refurbished"
  ) {
    return editDevice.status;
  }

  if (editDevice.status === "disabled" || editDevice.status === "deleted") {
    // Rental devices have rentalPlanPrices or rentalPlans, purchase/refurbished devices don't
    return (editDevice.rentalPlanPrices &&
      Object.keys(editDevice.rentalPlanPrices).length > 0) ||
      (editDevice.rentalPlans && editDevice.rentalPlans.length > 0)
      ? "rental"
      : "purchase";
  }

  return "rental";
}

/**
 * Validates the device form data
 */
export function validateDeviceForm(
  formData: AddDeviceFormData,
  requiresTechnicalSpecs: boolean,
  isUploadingImage: boolean,
  currentAvailableQuantity?: number | null
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!formData.name.trim()) {
    errors.name = "Device name is required";
  }

  if (!formData.brand.trim()) {
    errors.brand = "Brand is required";
  }

  if (!formData.hardwareTypeId) {
    errors.hardwareTypeId = "Hardware type is required";
  }

  // Validate countries for rental and refurbished devices
  if (formData.status === "rental") {
    if (
      !formData.devicesAvailableIn ||
      formData.devicesAvailableIn.length === 0
    ) {
      errors.devicesAvailableIn = "At least one country is required";
    }
  } else if (formData.status === "refurbished") {
    if (
      !formData.devicesAvailableIn ||
      formData.devicesAvailableIn.length === 0
    ) {
      errors.devicesAvailableIn = "A country is required";
    } else if (formData.devicesAvailableIn.length > 1) {
      errors.devicesAvailableIn = "Only one country can be selected for refurbished devices";
    }
  }

  if (requiresTechnicalSpecs) {
    if (!formData.displaySize.trim()) {
      errors.displaySize = "Display size is required";
    }

    if (!formData.ram.trim()) {
      errors.ram = "RAM is required";
    }

    if (!formData.diskSpace.trim()) {
      errors.diskSpace = "Disk space is required";
    }

    if (!formData.processor.trim()) {
      errors.processor = "Processor is required";
    }
  }

  // Don't validate image if it's currently being uploaded
  if (!isUploadingImage && (!formData.image || !formData.image.trim())) {
    errors.image = "Device image is required";
  }

  // Validate rental plans and prices for rental devices
  if (formData.status === "rental") {
    // Validate rental plans for rental devices
    if (!formData.rentalPlans || formData.rentalPlans.length === 0) {
      errors.rentalPlans = "At least one rental plan must be selected";
    } else {
      // Validate that each selected plan has a price
      const planPrices = formData.rentalPlanPrices || {};
      const plansWithoutPrices = formData.rentalPlans.filter(
        (plan) => !planPrices[plan] || !planPrices[plan]?.trim()
      );
      if (plansWithoutPrices.length > 0) {
        errors.rentalPlanPrices = `Please set price for: ${plansWithoutPrices
          .map((p) => `${p} months`)
          .join(", ")}`;
      }
    }
  }

  // Validate price for refurbished devices
  if (formData.status === "refurbished") {
    if (!formData.price || !formData.price.trim()) {
      errors.price = "Price is required for refurbished devices";
    }

    // Validate total quantity for refurbished devices
    if (
      formData.totalQuantity === undefined ||
      formData.totalQuantity === null ||
      formData.totalQuantity <= 0
    ) {
      errors.totalQuantity = "Total quantity must be greater than 0";
    } else if (
      currentAvailableQuantity !== null &&
      currentAvailableQuantity !== undefined
    ) {
      // Calculate currently assigned devices
      const assignedDevices = formData.totalQuantity - currentAvailableQuantity;
      if (formData.totalQuantity < assignedDevices) {
        errors.totalQuantity = `Total quantity cannot be less than ${assignedDevices} (currently assigned devices)`;
      }
    }
  }

  // Validate physical dimensions - required for all devices
  if (!formData.height || !formData.height.trim()) {
    errors.height = "Height is required";
  }

  if (!formData.width || !formData.width.trim()) {
    errors.width = "Width is required";
  }

  if (!formData.weight || !formData.weight.trim()) {
    errors.weight = "Weight is required";
  }

  // Serial number is optional for all devices

  return errors;
}

/**
 * Builds the device payload from form data
 */
export function buildDevicePayload(
  formData: AddDeviceFormData,
  activeTab: string,
  hardwareTypeName: string
) {
  const payload: {
    name: string;
    brand: string;
    displaySize: string;
    ram: string;
    diskSpace: string;
    processor: string;
    image: string;
    hardwareType: string;
    status: "rental" | "purchase" | "refurbished";
    companyName: string;
    platform: string;
    serialNumber?: string;
    price?: string;
    totalQuantity?: number;
    height: string;
    width: string;
    weight: string;
    devicesAvailableIn?: string[];
    deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
    rentalPlans?: ("3" | "6" | "12" | "24")[];
    rentalPlanPrices?: RentalPlanPrices;
    rentalTermsAndConditions?: RentalTermItem[];
  } = {
    name: formData.name,
    brand: formData.brand,
    displaySize: formData.displaySize,
    ram: formData.ram,
    diskSpace: formData.diskSpace,
    processor: formData.processor,
    image: formData.image,
    hardwareType: hardwareTypeName,
    status: formData.status,
    companyName: formData.companyName,
    platform: activeTab,
    height: formData.height,
    width: formData.width,
    weight: formData.weight,
    devicesAvailableIn:
      formData.status === "rental" || formData.status === "refurbished"
        ? formData.devicesAvailableIn || []
        : undefined,
  };

  // Add serial number for all device types
  if (formData.serialNumber) {
    payload.serialNumber = formData.serialNumber;
  }

  // Add price and total quantity for refurbished devices
  if (formData.status === "refurbished") {
    if (formData.price) {
      payload.price = formData.price;
    }
    if (
      formData.totalQuantity !== undefined &&
      formData.totalQuantity !== null &&
      formData.totalQuantity > 0
    ) {
      payload.totalQuantity = formData.totalQuantity;
    }
  }

  // Physical dimensions are now included in the base payload as required fields

  // Add rental plans and prices for rental devices
  if (
    formData.status === "rental" &&
    formData.rentalPlans &&
    formData.rentalPlans.length > 0
  ) {
    payload.rentalPlans = formData.rentalPlans;

    // Add rental plan prices
    if (
      formData.rentalPlanPrices &&
      Object.keys(formData.rentalPlanPrices).length > 0
    ) {
      payload.rentalPlanPrices = formData.rentalPlanPrices;
    }
  }

  // Add delivery data for rental devices
  if (
    formData.status === "rental" &&
    formData.deliveryCountries &&
    formData.deliveryCountries.length > 0
  ) {
    payload.deliveryCountries = formData.deliveryCountries.map((entry) => ({
      country: entry.country,
      estimatedDays: entry.estimatedDays,
    }));
  }

  // Add rental terms and conditions for rental devices
  if (
    formData.status === "rental" &&
    formData.rentalTermsAndConditions &&
    formData.rentalTermsAndConditions.length > 0
  ) {
    // Filter out empty terms (custom terms that weren't filled)
    const validTerms = formData.rentalTermsAndConditions.filter(
      (term) => term.heading.trim() && term.description.trim()
    );
    if (validTerms.length > 0) {
      payload.rentalTermsAndConditions = validTerms;
    }
  }

  return payload;
}

/**
 * Extracts error message from API error response
 */
export function extractErrorMessage(error: unknown): string {
  let errorMessage = "Failed to save device. Please try again.";

  // Check if it's an axios error with response data
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as {
      response?: { data?: { message?: string; error?: string } };
    };
    if (axiosError.response?.data) {
      errorMessage =
        axiosError.response.data.message ||
        axiosError.response.data.error ||
        errorMessage;
    }
  }

  return errorMessage;
}

/**
 * Checks if error is related to serial number
 */
export function isSerialNumberError(errorMessage: string): boolean {
  return (
    errorMessage.toLowerCase().includes("serial number") ||
    errorMessage.toLowerCase().includes("serialnumber")
  );
}
