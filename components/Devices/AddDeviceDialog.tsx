"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMemo, useEffect, useRef } from "react";
import type {
  Device,
  RentalPlanPrices,
  RentalTermItem,
} from "@/lib/interface/devices";
import { HARDWARE_TYPES, PLATFORM_HARDWARE_TYPES } from "./deviceConstants";
import { AddDeviceDialogContent } from "./AddDeviceDialogContent";
import { useAddDeviceForm } from "./hooks/useAddDeviceForm";
import { useDeviceFormSubmission } from "./hooks/useDeviceFormSubmission";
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
  totalQuantity?: number | undefined; // Total quantity for refurbished devices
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
  const {
    formData,
    setFormData,
    errors,
    setErrors,
    activeTab,
    uploadBrand,
    setUploadBrand,
    filterBrand,
    setFilterBrand,
    currentAvailableQuantity,
    isLoadingAvailableQuantity,
    handleFieldChange,
    handleTabChange,
    resetForm,
    isEditMode,
  } = useAddDeviceForm({
    deviceType,
    editDevice,
  });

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

  // Populate form when editing a device
  useEditDeviceForm({
    editDevice,
    open,
    setActiveTab: handleTabChange,
    setFormData,
    setImagePreview,
  });

  // Track previous open state to reset only when transitioning from open to closed
  const prevOpenRef = useRef(open);
  
  // Reset form when dialog closes
  useEffect(() => {
    // Only reset when transitioning from open to closed
    if (prevOpenRef.current && !open) {
      resetForm();
      resetImageState();
    }
    prevOpenRef.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    onOpenChange(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    // Only update parent state - reset happens in useEffect when open becomes false
    onOpenChange(newOpen);
  };

  const { handleSubmit, isLoading } = useDeviceFormSubmission({
    formData,
    setErrors,
    activeTab,
    currentHardwareTypes,
    requiresTechnicalSpecs,
    isUploadingImage,
    currentAvailableQuantity,
    editDevice,
    onClose: handleClose,
  });

  const deviceTypeLabel =
    deviceType === "rental"
      ? "Rental"
      : deviceType === "refurbished"
      ? "Refurbished"
      : "Purchase";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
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

        <AddDeviceDialogContent
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          activeTab={activeTab}
          uploadBrand={uploadBrand}
          setUploadBrand={setUploadBrand}
          filterBrand={filterBrand}
          setFilterBrand={setFilterBrand}
          currentAvailableQuantity={currentAvailableQuantity}
          isLoadingAvailableQuantity={isLoadingAvailableQuantity}
          editDevice={editDevice}
          isEditMode={isEditMode}
          onFieldChange={handleFieldChange}
          onTabChange={handleTabChange}
          onSubmit={handleSubmit}
          onCancel={handleClose}
          isLoading={isLoading}
          imagePreview={imagePreview}
          imageFile={imageFile}
          isUploadingImage={isUploadingImage}
          availableImages={availableImages}
          isLoadingImages={isLoadingImages}
          imageTab={imageTab}
          setImageTab={setImageTab}
          onImageChange={handleImageChange}
          onRemoveImage={handleRemoveImage}
          onSelectExistingImage={handleSelectExistingImage}
        />
      </DialogContent>
    </Dialog>
  );
}
