"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useDeviceCatalogLoading,
  useDeviceNames,
  useSelectedDeviceModel,
} from "@/lib/hooks/useDeviceSpecs";
import { useEffect, useRef } from "react";
import type { AddDeviceFormData } from "./AddDeviceDialog";
import { SearchableSelect } from "./SearchableSelect";

interface DeviceFormFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  activeTab: string;
  hardwareTypes: Array<{ id: string; name: string }>;
  onFieldChange: (
    field: keyof AddDeviceFormData,
    value: string | number | boolean
  ) => void;
}

export default function DeviceFormFields({
  formData,
  errors,
  activeTab,
  hardwareTypes,
  onFieldChange,
}: DeviceFormFieldsProps) {
  // Get device names from the API catalog for the current platform + hardware type
  const deviceNames = useDeviceNames(activeTab, formData.hardwareTypeId);
  const isCatalogLoading = useDeviceCatalogLoading();

  // Look up the selected device model to auto-fill brand
  const selectedModel = useSelectedDeviceModel(
    activeTab,
    formData.hardwareTypeId,
    formData.name
  );

  // Auto-fill brand when a device model is selected from the catalog
  const prevModelRef = useRef<string | null>(null);
  useEffect(() => {
    if (selectedModel && selectedModel.name !== prevModelRef.current) {
      prevModelRef.current = selectedModel.name;
      if (formData.brand !== selectedModel.brand) {
        onFieldChange("brand", selectedModel.brand);
      }
    } else if (!selectedModel && prevModelRef.current) {
      prevModelRef.current = null;
    }
  }, [selectedModel, formData.brand, onFieldChange]);

  const hasCatalogDevices = deviceNames.length > 0;
  const isBrandLocked = activeTab === "apple" || !!selectedModel;

  const getPlaceholder = (field: string) => {
    const placeholders: Record<string, Record<string, string>> = {
      name: {
        apple: "Search MacBook, iMac, iPad…",
        windows: "Search Dell, HP, Lenovo…",
        android: "e.g., Samsung Galaxy S23",
        linux: "e.g., System76 Lemur Pro",
        accessories: "e.g., Logitech MX Master 3",
      },
      brand: {
        apple: "Apple",
        windows: "Auto-filled from device",
        android: "e.g., Samsung, Google, OnePlus",
        linux: "e.g., System76, Purism",
        accessories: "e.g., Logitech, Razer",
      },
    };
    return (
      placeholders[field]?.[activeTab] || placeholders[field]?.default || ""
    );
  };

  return (
    <>
      {/* Hardware Type */}
      <div className="space-y-2 mt-6">
        <Label htmlFor="hardwareTypeId">
          Hardware Type <span className="text-red-500">*</span>
        </Label>
        <Select
          value={formData.hardwareTypeId}
          onValueChange={(value) => onFieldChange("hardwareTypeId", value)}
        >
          <SelectTrigger
            id="hardwareTypeId"
            className={`w-full ${
              errors.hardwareTypeId ? "border-red-500" : ""
            }`}
          >
            <SelectValue placeholder="Select hardware type" />
          </SelectTrigger>
          <SelectContent>
            {hardwareTypes.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                {type.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.hardwareTypeId && (
          <p className="text-sm text-red-500">{errors.hardwareTypeId}</p>
        )}
      </div>

      {/* Device Name */}
      <div className="space-y-2 mt-6">
        <Label htmlFor="name">
          Device Name <span className="text-red-500">*</span>
        </Label>
        <SearchableSelect
          id="name"
          value={formData.name}
          options={deviceNames}
          placeholder={
            !formData.hardwareTypeId
              ? "Select hardware type first"
              : getPlaceholder("name")
          }
          onChange={(val) => onFieldChange("name", val)}
          error={!!errors.name}
          strict={hasCatalogDevices}
          disabled={!formData.hardwareTypeId}
          showDropdownAffordance={!!formData.hardwareTypeId}
          loading={!!formData.hardwareTypeId && isCatalogLoading}
          emptyMessage="No devices in catalog. Type a custom name or check your connection."
        />
        {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
      </div>

      {/* Brand — auto-filled & locked when device model is selected */}
      <div className="space-y-2">
        <Label htmlFor="brand">
          Brand <span className="text-red-500">*</span>
        </Label>
        <Input
          id="brand"
          type="text"
          placeholder={getPlaceholder("brand")}
          value={formData.brand}
          onChange={(e) => onFieldChange("brand", e.target.value)}
          disabled={isBrandLocked}
          className={errors.brand ? "border-red-500" : ""}
        />
        {errors.brand && (
          <p className="text-sm text-red-500">{errors.brand}</p>
        )}
      </div>
    </>
  );
}
