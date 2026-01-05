"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DEVICE_BRANDS, type DeviceBrand } from "@/lib/api/upload";
import { useCountries } from "@/lib/hooks/useCountries";
import { useCreateDevice, useUpdateDevice } from "@/lib/hooks/useDevices";
import type {
  Device,
  RentalPlanPrices,
  RentalTermItem,
} from "@/lib/interface/devices";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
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
  price?: string; // Price for refurbished devices
  totalQuantity?: number; // Total quantity for refurbished devices
  height: string; // Device height - required
  width: string; // Device width - required
  weight: string; // Device weight - required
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

  const [formData, setFormData] = useState<AddDeviceFormData>({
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
    serialNumber: "", // Serial number for refurbished devices
    price: "", // Price for refurbished devices
    totalQuantity: 0, // Total quantity for refurbished devices
    height: "", // Device height - required
    width: "", // Device width - required
    weight: "", // Device weight - required
    devicesAvailableIn: [],
    deliveryCountries: [],
    rentalPlans: [], // Rental plans for rental devices
    rentalPlanPrices: {}, // Price for each rental plan
    rentalTermsAndConditions: [], // Terms and conditions - no defaults, all from backend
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

  // State for tracking current available quantity for refurbished devices
  const [currentAvailableQuantity, setCurrentAvailableQuantity] = useState<
    number | null
  >(null);
  const [isLoadingAvailableQuantity, setIsLoadingAvailableQuantity] =
    useState(false);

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

  // Fetch current available quantity for refurbished devices when editing
  useEffect(() => {
    const fetchAvailableQuantity = async () => {
      if (
        !editDevice ||
        editDevice.status !== "refurbished" ||
        !editDevice.id
      ) {
        setCurrentAvailableQuantity(null);
        return;
      }

      setIsLoadingAvailableQuantity(true);
      try {
        // Fetch the device with calculated available quantity from the API
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/devices/${editDevice.id}`
        );
        if (response.ok) {
          const deviceData = await response.json();
          setCurrentAvailableQuantity(deviceData.availableQuantity ?? null);
        } else {
          console.error("Failed to fetch device data");
          setCurrentAvailableQuantity(null);
        }
      } catch (error) {
        console.error("Error fetching available quantity:", error);
        setCurrentAvailableQuantity(null);
      } finally {
        setIsLoadingAvailableQuantity(false);
      }
    };

    fetchAvailableQuantity();
  }, [editDevice?.id, editDevice]);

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
      isUploadingImage,
      currentAvailableQuantity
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
    price: "",
    height: "",
    width: "",
    weight: "",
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
    setCurrentAvailableQuantity(null);
    setIsLoadingAvailableQuantity(false);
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
      serialNumber: prev.serialNumber,
      price: prev.price,
      height: prev.height,
      width: prev.width,
      weight: prev.weight,
      devicesAvailableIn: prev.devicesAvailableIn,
      deliveryCountries: prev.deliveryCountries,
      rentalPlans: prev.rentalPlans,
      rentalPlanPrices: prev.rentalPlanPrices,
      rentalTermsAndConditions: prev.rentalTermsAndConditions,
    }));
    setErrors({});
  };

  const deviceTypeLabel =
    deviceType === "rental"
      ? "Rental"
      : deviceType === "refurbished"
      ? "Refurbished"
      : "Purchase";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-200! max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              {isEditMode
                ? `Edit ${deviceTypeLabel} Device`
                : `Add New ${deviceTypeLabel} Device`}
            </DialogTitle>
            <div
              className={`h-10 w-32 mr-5 rounded-lg text-sm font-semibold flex justify-center items-center bg-dark-text-inverse text-white`}
            >
              {deviceTypeLabel}
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-2">
            <PlatformSelect value={activeTab} onValueChange={handleTabChange} />

            {/* Country Multi-Select - For rental and refurbished devices */}
            {(formData.status === "rental" ||
              formData.status === "refurbished") && (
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
          </div>

          <div className="space-y-2 grid grid-cols-2 gap-4 w-full">
            <DeviceFormFields
              formData={formData}
              errors={errors}
              activeTab={activeTab}
              hardwareTypes={currentHardwareTypes}
              onFieldChange={handleFieldChange}
            />

            {requiresTechnicalSpecs && (
              <TechnicalSpecsFields
                formData={formData}
                errors={errors}
                activeTab={activeTab}
                onFieldChange={handleFieldChange}
              />
            )}

            {/* Serial Number - Optional for All Device Types */}
            <SerialNumberField
              value={formData.serialNumber || ""}
              errors={errors}
              onChange={(value) => handleFieldChange("serialNumber", value)}
            />

            {/* Price - Required for refurbished devices */}
            {formData.status === "refurbished" && (
              <div className="space-y-2">
                <Label
                  htmlFor="price-input"
                  className="text-sm font-medium text-gray-700"
                >
                  Price <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    $
                  </span>
                  <Input
                    id="price-input"
                    type="text"
                    placeholder="Enter price (e.g. 999.99)"
                    value={formData.price || ""}
                    onChange={(e) => handleFieldChange("price", e.target.value)}
                    className={`w-full pl-7 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-orange/50 ${
                      errors.price ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                </div>
                {errors.price && (
                  <p className="text-sm text-red-500">{errors.price}</p>
                )}
              </div>
            )}

            {/* Total Quantity Field - For refurbished devices */}
            {formData.status === "refurbished" && (
              <div className="space-y-2">
                <Label
                  htmlFor="total-quantity-input"
                  className="text-sm font-medium text-gray-700"
                >
                  Total Quantity <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="total-quantity-input"
                  type="number"
                  min="0"
                  placeholder="Enter total quantity"
                  value={formData.totalQuantity || ""}
                  onChange={(e) => {
                    const value = parseInt(e.target.value, 10) || 0;
                    handleFieldChange("totalQuantity", value);

                    // Clear any previous quantity-related errors
                    if (errors.totalQuantity && !value) {
                      setErrors((prev) => {
                        const { ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-orange/50 ${
                    errors.totalQuantity ? "border-red-500" : "border-gray-200"
                  }`}
                />
                {errors.totalQuantity && (
                  <p className="text-sm text-red-500">{errors.totalQuantity}</p>
                )}

                {/* Show current available quantity for existing refurbished devices */}
                {isEditMode && editDevice && (
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-blue-800">
                        Current Available Quantity:
                      </span>
                      {isLoadingAvailableQuantity ? (
                        <span className="text-sm text-blue-600">
                          Loading...
                        </span>
                      ) : (
                        <span className="text-sm font-bold text-blue-900">
                          {currentAvailableQuantity !== null
                            ? currentAvailableQuantity
                            : "N/A"}
                        </span>
                      )}
                    </div>
                    {currentAvailableQuantity !== null &&
                      formData.totalQuantity && (
                        <div className="mt-1 text-xs text-blue-600">
                          {formData.totalQuantity - currentAvailableQuantity}{" "}
                          devices currently assigned
                        </div>
                      )}

                    {/* Show warning if new total quantity would be less than assigned */}
                    {currentAvailableQuantity !== null &&
                      formData.totalQuantity &&
                      (() => {
                        const assignedDevices =
                          formData.totalQuantity - currentAvailableQuantity;
                        const newAvailableQuantity =
                          formData.totalQuantity - assignedDevices;
                        if (newAvailableQuantity < 0) {
                          return (
                            <div className="mt-1 text-xs text-red-600 font-medium">
                              ⚠️ This would result in{" "}
                              {Math.abs(newAvailableQuantity)} over-assigned
                              devices
                            </div>
                          );
                        } else if (
                          newAvailableQuantity !== currentAvailableQuantity
                        ) {
                          return (
                            <div className="mt-1 text-xs text-green-600">
                              ✓ New available quantity will be:{" "}
                              {newAvailableQuantity}
                            </div>
                          );
                        }
                        return null;
                      })()}
                  </div>
                )}

                <p className="text-xs text-gray-500">
                  Available quantity will be automatically managed based on
                  assignments
                </p>
              </div>
            )}

            {/* Physical Dimensions - Required for all devices */}
            <div className="space-y-2">
              <Label
                htmlFor="height-input"
                className="text-sm font-medium text-gray-700"
              >
                Height <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="height-input"
                  type="text"
                  placeholder="Enter height (e.g. 15.6 cm)"
                  value={formData.height}
                  onChange={(e) => handleFieldChange("height", e.target.value)}
                  className={`w-full pr-12 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-orange/50 ${
                    errors.height ? "border-red-500" : "border-gray-200"
                  }`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  cm
                </span>
              </div>
              {errors.height && (
                <p className="text-sm text-red-500">{errors.height}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="width-input"
                className="text-sm font-medium text-gray-700"
              >
                Width <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="width-input"
                  type="text"
                  placeholder="Enter width (e.g. 24.2 cm)"
                  value={formData.width}
                  onChange={(e) => handleFieldChange("width", e.target.value)}
                  className={`w-full pr-12 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-orange/50 ${
                    errors.width ? "border-red-500" : "border-gray-200"
                  }`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  cm
                </span>
              </div>
              {errors.width && (
                <p className="text-sm text-red-500">{errors.width}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="weight-input"
                className="text-sm font-medium text-gray-700"
              >
                Weight <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="weight-input"
                  type="text"
                  placeholder="Enter weight (e.g. 1.8 kg)"
                  value={formData.weight}
                  onChange={(e) => handleFieldChange("weight", e.target.value)}
                  className={`w-full pr-12 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-orange/50 ${
                    errors.weight ? "border-red-500" : "border-gray-200"
                  }`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  kg
                </span>
              </div>
              {errors.weight && (
                <p className="text-sm text-red-500">{errors.weight}</p>
              )}
            </div>
          </div>

          <div className="w-full mt-4 space-y-4">
            {formData.status === "rental" && (
              <RentalPlansSelector
                selectedPlans={formData.rentalPlans || []}
                errors={errors}
                onPlansChange={(plans) =>
                  handleFieldChange("rentalPlans", plans)
                }
                rentalPlanPrices={formData.rentalPlanPrices || {}}
                onPlanPricesChange={(prices) =>
                  handleFieldChange("rentalPlanPrices", prices)
                }
              />
            )}
            {formData.status === "rental" && (
              <DeliveryDateFields
                formData={formData}
                errors={errors}
                onFieldChange={handleFieldChange}
              />
            )}{" "}
          </div>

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
              terms={formData.rentalTermsAndConditions || []}
              onChange={(terms) =>
                setFormData({ ...formData, rentalTermsAndConditions: terms })
              }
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
