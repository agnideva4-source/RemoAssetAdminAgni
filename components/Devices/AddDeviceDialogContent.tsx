"use client";

import { useCountries } from "@/lib/hooks/useCountries";
import type { Device } from "@/lib/interface/devices";
import { type Dispatch, type SetStateAction, useMemo } from "react";
import type { DeviceBrand, ImageInfo } from "@/lib/api/upload";
import type { AddDeviceFormData } from "./AddDeviceDialog";
import { CountryMultiSelect } from "./CountryMultiSelect";
import { CountrySingleSelect } from "./CountrySingleSelect";
import { HARDWARE_TYPES, PLATFORM_HARDWARE_TYPES } from "./deviceConstants";
import DeviceFormActions from "./DeviceFormActions";
import DeviceFormFields from "./DeviceFormFields";
import { ImageUploadSection } from "./ImageUploadSection";
import { PhysicalDimensionsFields } from "./PhysicalDimensionsFields";
import PlatformSelect from "./PlatformSelect";
import { RefurbishedDeviceFields } from "./RefurbishedDeviceFields";
import { RentalDeviceFields } from "./RentalDeviceFields";
import { SerialNumberField } from "./SerialNumberField";
import TechnicalSpecsFields from "./TechnicalSpecsFields";

interface AddDeviceDialogContentProps {
  formData: AddDeviceFormData;
  setFormData: React.Dispatch<React.SetStateAction<AddDeviceFormData>>;
  errors: Record<string, string>;
  activeTab: string;
  uploadBrand: DeviceBrand;
  setUploadBrand: (brand: DeviceBrand) => void;
  filterBrand: DeviceBrand | "all";
  setFilterBrand: (brand: DeviceBrand | "all") => void;
  currentAvailableQuantity: number | null;
  isLoadingAvailableQuantity: boolean;
  editDevice?: Device | null;
  isEditMode: boolean;
  onFieldChange: (field: keyof AddDeviceFormData, value: unknown) => void;
  onTabChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isLoading: boolean;
  // Image handling props
  imagePreview: string | null;
  imageFile: File | null;
  isUploadingImage: boolean;
  availableImages: ImageInfo[];
  isLoadingImages: boolean;
  imageTab: string;
  setImageTab: Dispatch<SetStateAction<"existing" | "upload">>;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: () => void;
  onSelectExistingImage: (imageUrl: string) => void;
}

export function AddDeviceDialogContent({
  formData,
  setFormData,
  errors,
  activeTab,
  uploadBrand,
  setUploadBrand,
  filterBrand,
  setFilterBrand,
  currentAvailableQuantity,
  isLoadingAvailableQuantity,
  editDevice,
  isEditMode,
  onFieldChange,
  onTabChange,
  onSubmit,
  onCancel,
  isLoading,
  imagePreview,
  imageFile,
  isUploadingImage,
  availableImages,
  isLoadingImages,
  imageTab,
  setImageTab,
  onImageChange,
  onRemoveImage,
  onSelectExistingImage,
}: AddDeviceDialogContentProps) {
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

  return (
    <form onSubmit={onSubmit}>
      <div className="space-y-2">
        <PlatformSelect value={activeTab} onValueChange={onTabChange} />

        {/* Country Selection - Multi-select for rental, single-select for refurbished */}
        {formData.status === "rental" && (
          <CountryMultiSelect
            selectedCountries={formData.devicesAvailableIn || []}
            countries={countries}
            isLoadingCountries={isLoadingCountries}
            errors={errors}
            onCountriesChange={(updated) =>
              onFieldChange("devicesAvailableIn", updated)
            }
          />
        )}
        
        {formData.status === "refurbished" && (
          <CountrySingleSelect
            selectedCountry={formData.devicesAvailableIn?.[0] || ""}
            countries={countries}
            isLoadingCountries={isLoadingCountries}
            errors={errors}
            onCountryChange={(country) =>
              onFieldChange("devicesAvailableIn", country ? [country] : [])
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
          onFieldChange={onFieldChange}
        />

        {requiresTechnicalSpecs && (
          <TechnicalSpecsFields
            formData={formData}
            errors={errors}
            activeTab={activeTab}
            hardwareTypeId={formData.hardwareTypeId}
            onFieldChange={onFieldChange}
          />
        )}

        {/* Serial Number - shown for rental and refurbished, hidden for purchase */}
        {formData.status !== "purchase" && (
          <SerialNumberField
            value={formData.serialNumber || ""}
            errors={errors}
            onChange={(value) => onFieldChange("serialNumber", value)}
          />
        )}

        <RefurbishedDeviceFields
          formData={formData}
          errors={errors}
          onFieldChange={onFieldChange}
          currentAvailableQuantity={currentAvailableQuantity}
          isLoadingAvailableQuantity={isLoadingAvailableQuantity}
          editDevice={editDevice}
          isEditMode={isEditMode}
        />

        {/* Physical dimensions - shown for rental and refurbished, hidden for purchase */}
        {formData.status !== "purchase" && (
          <PhysicalDimensionsFields
            formData={formData}
            errors={errors}
            onFieldChange={onFieldChange}
          />
        )}
      </div>

      <RentalDeviceFields
        formData={formData}
        errors={errors}
        onFieldChange={onFieldChange}
        setFormData={setFormData}
      />

      {/* Image Upload */}
      <ImageUploadSection
        imagePreview={imagePreview || ""}
        imageFile={imageFile}
        isUploadingImage={isUploadingImage}
        availableImages={availableImages}
        isLoadingImages={isLoadingImages}
        imageTab={imageTab as "existing" | "upload"}
        uploadBrand={uploadBrand}
        filterBrand={filterBrand}
        errors={errors}
        onImageTabChange={setImageTab}
        onUploadBrandChange={setUploadBrand}
        onFilterBrandChange={setFilterBrand}
        onImageChange={
          onImageChange as (
            e: React.ChangeEvent<HTMLInputElement>
          ) => Promise<void>
        }
        onRemoveImage={onRemoveImage}
        onSelectExistingImage={onSelectExistingImage}
      />

      <DeviceFormActions
        isLoading={isLoading}
        onCancel={onCancel}
        isEditMode={isEditMode}
      />
    </form>
  );
}
