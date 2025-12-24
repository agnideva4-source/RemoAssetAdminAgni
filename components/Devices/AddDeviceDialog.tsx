"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DEVICE_BRANDS, type DeviceBrand } from "@/lib/api/upload";
import { useCountries } from "@/lib/hooks/useCountries";
import { useCreateDevice, useUpdateDevice } from "@/lib/hooks/useDevices";
import type { Device, RentalPlanPrices, RentalTermItem } from "@/lib/interface/devices";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CountryMultiSelect } from "./CountryMultiSelect";
import DeliveryDateFields from "./DeliveryDateFields";
import { HARDWARE_TYPES, PLATFORM_HARDWARE_TYPES } from "./deviceConstants";
import DeviceFormActions from "./DeviceFormActions";
import DeviceFormFields from "./DeviceFormFields";
import {
  buildDevicePayload,
  extractErrorMessage,
  isSerialNumberError,
  validateDeviceForm,
} from "./deviceFormUtils";
import { ImageUploadSection } from "./ImageUploadSection";
import PlatformSelect from "./PlatformSelect";
import { RentalPlansSelector } from "./RentalPlansSelector";
import { RentalTermsEditor } from "./RentalTermsEditor";
import { SerialNumberField } from "./SerialNumberField";
import TechnicalSpecsFields from "./TechnicalSpecsFields";
import { useEditDeviceForm } from "./useEditDeviceForm";
import { useImageHandling } from "./useImageHandling";

export interface AddDeviceFormData {
  name: string;
  brand: string;
  displaySize: string;
  ram: string;
  diskSpace: string;
  processor: string;
  image: string;
  hardwareTypeId: string;
  status: "rental" | "purchase" | "refurbished";
  companyName: string;
  platform?: string;
  serialNumber?: string; // Serial number for refurbished devices
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{
    country: string;
    estimatedDays: string;
  }>;
  rentalPlans?: ("3" | "6" | "12" | "24")[]; // Rental plan durations in months
  rentalPlanPrices?: RentalPlanPrices; // Price for each rental plan duration
  rentalTermsAndConditions?: RentalTermItem[]; // Dynamic terms and conditions for rental devices
}

interface AddDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deviceType?: "rental" | "normal" | "refurbished";
  editDevice?: Device | null;
}

export default function AddDeviceDialog({
  open,
  onOpenChange,
  deviceType = "normal",
  editDevice = null,
}: AddDeviceDialogProps) {
  const isEditMode = !!editDevice;
  const [activeTab, setActiveTab] = useState("apple");
  // Default rental terms and conditions with static headings
  const defaultRentalTerms: RentalTermItem[] = [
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

  const [formData, setFormData] = useState<AddDeviceFormData>({
    name: "",
    brand: "Apple",
    displaySize: "",
    ram: "",
    diskSpace: "",
    processor: "",
    image: "",
    hardwareTypeId: "",
    status: deviceType === "rental" ? "rental" : deviceType === "refurbished" ? "refurbished" : "purchase",
    companyName: "apple",
    platform: "apple",
    serialNumber: "", // Serial number for refurbished devices
    devicesAvailableIn: [],
    deliveryCountries: [],
    rentalPlans: [], // Rental plans for rental devices
    rentalPlanPrices: {}, // Price for each rental plan
    rentalTermsAndConditions: deviceType === "rental" ? defaultRentalTerms : [], // Default terms for rental devices
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadBrand, setUploadBrand] = useState<DeviceBrand>("apple");
  const [filterBrand, setFilterBrand] = useState<DeviceBrand | "all">("all");

  const {
    imagePreview,
    imageFile,
    isUploadingImage,
    availableImages,
    isLoadingImages,
    imageTab,
    setImagePreview,
    setImageTab,
    handleImageChange,
    handleRemoveImage,
    handleSelectExistingImage,
    resetImageState,
  } = useImageHandling({
    formData,
    setFormData,
    uploadBrand,
    filterBrand,
    open,
    setErrors,
  });

  const createDeviceMutation = useCreateDevice();
  const updateDeviceMutation = useUpdateDevice();
  const { data: countries = [], isLoading: isLoadingCountries } =
    useCountries();

  const basePlatformHardwareTypes =
    PLATFORM_HARDWARE_TYPES[activeTab] || HARDWARE_TYPES;

  // If editing and the current hardware type is not in platform-specific list, include it
  const currentHardwareTypes = useMemo(() => {
    if (isEditMode && formData.hardwareTypeId) {
      const hasCurrentType = basePlatformHardwareTypes.some(
        (ht) => ht.id === formData.hardwareTypeId
      );

      if (!hasCurrentType && editDevice?.hardwareType) {
        // Handle both string and object format
        if (typeof editDevice.hardwareType === "string") {
          // Find from all hardware types
          const allHardwareTypes = [
            ...HARDWARE_TYPES,
            ...Object.values(PLATFORM_HARDWARE_TYPES).flat(),
          ];
          const matchingType = allHardwareTypes.find(
            (ht) => ht.id === formData.hardwareTypeId
          );
          if (matchingType) {
            return [...basePlatformHardwareTypes, matchingType];
          }
        } else if (editDevice.hardwareType.id) {
          // Add the current hardware type object to the list
          return [...basePlatformHardwareTypes, editDevice.hardwareType];
        }
      }
    }
    return basePlatformHardwareTypes;
  }, [
    isEditMode,
    editDevice,
    formData.hardwareTypeId,
    basePlatformHardwareTypes,
  ]);

  const requiresTechnicalSpecs = activeTab !== "accessories";

  // Auto-set brand and companyName when tab is selected
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      companyName: activeTab,
      brand: activeTab === "apple" ? "Apple" : prev.brand,
    }));
    // Also sync uploadBrand with the platform for better UX
    if (DEVICE_BRANDS.some((b) => b.id === activeTab)) {
      setUploadBrand(activeTab as DeviceBrand);
    }
  }, [activeTab]);

  // Update status when deviceType changes (but not when editing, as edit useEffect will set it correctly)
  useEffect(() => {
    if (!isEditMode) {
      setFormData((prev) => ({
        ...prev,
        status:
          deviceType === "rental"
            ? "rental"
            : deviceType === "refurbished"
            ? "refurbished"
            : "purchase",
      }));
    }
  }, [deviceType, isEditMode]);

  // Populate form when editing a device
  useEditDeviceForm({
    editDevice,
    open,
    setActiveTab,
    setFormData,
    setImagePreview,
  });

  const handleFieldChange = (
    field: keyof AddDeviceFormData,
    value: unknown
  ) => {
    setFormData({ ...formData, [field]: value });
  };

  const validateForm = () => {
    const newErrors = validateDeviceForm(
      formData,
      requiresTechnicalSpecs,
      isUploadingImage
    );
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent submission while image is uploading
    if (isUploadingImage) {
      toast.error("Please wait for the image to finish uploading");
      return;
    }

    if (validateForm()) {
      try {
        // Ensure hardwareTypeId is included and not empty
        if (!formData.hardwareTypeId) {
          toast.error("Please select a hardware type");
          setErrors((prev) => ({
            ...prev,
            hardwareTypeId: "Hardware type is required",
          }));
          return;
        }

        // Look up the hardware type name from the ID
        const selectedHardwareType = currentHardwareTypes.find(
          (type) => type.id === formData.hardwareTypeId
        );

        if (!selectedHardwareType) {
          toast.error("Invalid hardware type selected");
          setErrors((prev) => ({
            ...prev,
            hardwareTypeId: "Invalid hardware type selected",
          }));
          return;
        }

        const payload = buildDevicePayload(
          formData,
          activeTab,
          selectedHardwareType.name
        );

        if (isEditMode && editDevice) {
          await updateDeviceMutation.mutateAsync({
            id: editDevice.id,
            data: payload,
          });
        } else {
          await createDeviceMutation.mutateAsync(payload);
        }
        handleClose();
      } catch (error: unknown) {
        const errorMessage = extractErrorMessage(error);

        // Check if error is related to serial number (duplicate)
        if (isSerialNumberError(errorMessage)) {
          setErrors((prev) => ({
            ...prev,
            serialNumber: errorMessage,
          }));
        }

        console.error(
          `Failed to ${isEditMode ? "update" : "create"} device:`,
          error
        );
      }
    }
  };

  const getInitialFormData = (): AddDeviceFormData => ({
    name: "",
    brand: "Apple",
    displaySize: "",
    ram: "",
    diskSpace: "",
    processor: "",
    image: "",
    hardwareTypeId: "",
    status:
      deviceType === "rental"
        ? "rental"
        : deviceType === "refurbished"
        ? "refurbished"
        : "purchase",
    companyName: "apple",
    platform: "apple",
    serialNumber: "",
    devicesAvailableIn: [],
    deliveryCountries: [],
    rentalPlans: [],
    rentalPlanPrices: {},
  });

  const handleClose = () => {
    setFormData(getInitialFormData());
    resetImageState();
    setUploadBrand("apple");
    setFilterBrand("all");
    setActiveTab("apple");
    setErrors({});
    onOpenChange(false);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const isAccessories = value === "accessories";
    setFormData((prev) => ({
      name: "",
      brand: value === "apple" ? "Apple" : "",
      displaySize: isAccessories ? "" : prev.displaySize,
      ram: isAccessories ? "" : prev.ram,
      diskSpace: isAccessories ? "" : prev.diskSpace,
      processor: isAccessories ? "" : prev.processor,
      image: prev.image,
      hardwareTypeId: "",
      status:
        deviceType === "rental"
          ? "rental"
          : deviceType === "refurbished"
          ? "refurbished"
          : "purchase",
      companyName: value,
      platform: value,
    }));
    setErrors({});
  };

  const deviceTypeLabel =
    deviceType === "rental"
      ? "Rental"
      : deviceType === "refurbished"
      ? "Refurbished"
      : "Purchase";
  const deviceTypeColor =
    deviceType === "rental"
      ? "bg-blue-500"
      : deviceType === "refurbished"
      ? "bg-purple-500"
      : "bg-green-500";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-200! max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary-orange/20 border border-primary-orange/30">
                <Plus className="h-5 w-5 text-primary-orange" />
              </div>
              {isEditMode
                ? `Edit ${deviceTypeLabel} Device`
                : `Add New ${deviceTypeLabel} Device`}
            </DialogTitle>
            <div
              className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${deviceTypeColor}`}
            >
              {deviceTypeLabel}
            </div>
          </div>
          <DialogDescription>
            Add a new{" "}
            {deviceType === "rental"
              ? "rental"
              : deviceType === "refurbished"
              ? "refurbished"
              : "purchase"}{" "}
            device to your inventory. Select a platform and fill in all required
            fields.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <PlatformSelect value={activeTab} onValueChange={handleTabChange} />

          {/* Country Multi-Select - For rental and refurbished devices */}
          {(formData.status === "rental" || formData.status === "refurbished") && (
            <CountryMultiSelect
              selectedCountries={formData.devicesAvailableIn || []}
              countries={countries}
              isLoadingCountries={isLoadingCountries}
              errors={errors}
              onCountriesChange={(updated) =>
                handleFieldChange("devicesAvailableIn", updated)
              }
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <DeviceFormFields
              formData={formData}
              errors={errors}
              activeTab={activeTab}
              hardwareTypes={currentHardwareTypes}
              onFieldChange={handleFieldChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {requiresTechnicalSpecs && (
              <TechnicalSpecsFields
                formData={formData}
                errors={errors}
                activeTab={activeTab}
                onFieldChange={handleFieldChange}
              />
            )}
          </div>

          {/* Serial Number - Optional for All Device Types */}
          <SerialNumberField
            value={formData.serialNumber || ""}
            errors={errors}
            onChange={(value) => handleFieldChange("serialNumber", value)}
          />

          {/* Rental Plans Selection - Only for rental devices (moved to below serial number) */}
          {formData.status === "rental" && (
            <RentalPlansSelector
              selectedPlans={formData.rentalPlans || []}
              errors={errors}
              onPlansChange={(plans) => handleFieldChange("rentalPlans", plans)}
              rentalPlanPrices={formData.rentalPlanPrices || {}}
              onPlanPricesChange={(prices) => handleFieldChange("rentalPlanPrices", prices)}
            />
          )}

          {formData.status === "rental" && (
            <DeliveryDateFields
              formData={formData}
              errors={errors}
              onFieldChange={handleFieldChange}
            />
          )}

          {/* Image Upload */}
          <ImageUploadSection
            imagePreview={imagePreview}
            imageFile={imageFile}
            isUploadingImage={isUploadingImage}
            availableImages={availableImages}
            isLoadingImages={isLoadingImages}
            imageTab={imageTab}
            uploadBrand={uploadBrand}
            filterBrand={filterBrand}
            errors={errors}
            onImageTabChange={setImageTab}
            onUploadBrandChange={setUploadBrand}
            onFilterBrandChange={setFilterBrand}
            onImageChange={handleImageChange}
            onRemoveImage={handleRemoveImage}
            onSelectExistingImage={handleSelectExistingImage}
          />

          {/* Terms and Conditions Editor - Only for rental devices */}
          {formData.status === "rental" && (
            <RentalTermsEditor
              terms={formData.rentalTermsAndConditions || defaultRentalTerms}
              onChange={(terms) => setFormData({ ...formData, rentalTermsAndConditions: terms })}
            />
          )}

          <DeviceFormActions
            isLoading={
              createDeviceMutation.isPending || updateDeviceMutation.isPending
            }
            onCancel={handleClose}
            isEditMode={isEditMode}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
