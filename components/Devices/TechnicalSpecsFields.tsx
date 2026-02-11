"use client";

import { Label } from "@/components/ui/label";
import { useSelectedDeviceModel } from "@/lib/hooks/useDeviceSpecs";
import type { AddDeviceFormData } from "./AddDeviceDialog";
import { SearchableSelect } from "./SearchableSelect";

interface TechnicalSpecsFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  activeTab: string;
  hardwareTypeId: string;
  onFieldChange: (field: keyof AddDeviceFormData, value: string) => void;
}

export default function TechnicalSpecsFields({
  formData,
  errors,
  activeTab,
  hardwareTypeId,
  onFieldChange,
}: TechnicalSpecsFieldsProps) {
  // Get the selected device model's exact specs
  const model = useSelectedDeviceModel(activeTab, hardwareTypeId, formData.name);

  // When a model is selected, specs are strict (official options only)
  const hasModel = !!model;
  const displaySizes = model?.displaySizes ?? [];
  const processors = model?.processors ?? [];
  const ramOptions = model?.ramOptions ?? [];
  const storageOptions = model?.storageOptions ?? [];

  const noDeviceSelected = !formData.name;

  const getPlaceholder = (field: string) => {
    if (noDeviceSelected) return "Select a device first";

    const placeholders: Record<string, Record<string, string>> = {
      displaySize: {
        apple: "Select display size",
        default: "Select display size",
      },
      ram: {
        default: "Select RAM",
      },
      diskSpace: {
        default: "Select storage",
      },
      processor: {
        default: "Select processor",
      },
    };

    return (
      placeholders[field]?.[activeTab] || placeholders[field]?.default || ""
    );
  };

  return (
    <>
      {/* Display Size */}
      <div className="space-y-2">
        <Label htmlFor="displaySize">
          Display Size <span className="text-red-500">*</span>
        </Label>
        <SearchableSelect
          id="displaySize"
          value={formData.displaySize}
          options={displaySizes}
          placeholder={getPlaceholder("displaySize")}
          onChange={(val) => onFieldChange("displaySize", val)}
          error={!!errors.displaySize}
          strict={hasModel}
          disabled={noDeviceSelected}
        />
        {errors.displaySize && (
          <p className="text-sm text-red-500">{errors.displaySize}</p>
        )}
      </div>

      {/* RAM */}
      <div className="space-y-2">
        <Label htmlFor="ram">
          RAM <span className="text-red-500">*</span>
        </Label>
        <SearchableSelect
          id="ram"
          value={formData.ram}
          options={ramOptions}
          placeholder={getPlaceholder("ram")}
          onChange={(val) => onFieldChange("ram", val)}
          error={!!errors.ram}
          strict={hasModel}
          disabled={noDeviceSelected}
        />
        {errors.ram && <p className="text-sm text-red-500">{errors.ram}</p>}
      </div>

      {/* Disk Space / Storage */}
      <div className="space-y-2">
        <Label htmlFor="diskSpace">
          {activeTab === "android" ? "Storage" : "Disk Space"}{" "}
          <span className="text-red-500">*</span>
        </Label>
        <SearchableSelect
          id="diskSpace"
          value={formData.diskSpace}
          options={storageOptions}
          placeholder={getPlaceholder("diskSpace")}
          onChange={(val) => onFieldChange("diskSpace", val)}
          error={!!errors.diskSpace}
          strict={hasModel}
          disabled={noDeviceSelected}
        />
        {errors.diskSpace && (
          <p className="text-sm text-red-500">{errors.diskSpace}</p>
        )}
      </div>

      {/* Processor */}
      <div className="space-y-2">
        <Label htmlFor="processor">
          Processor <span className="text-red-500">*</span>
        </Label>
        <SearchableSelect
          id="processor"
          value={formData.processor}
          options={processors}
          placeholder={getPlaceholder("processor")}
          onChange={(val) => onFieldChange("processor", val)}
          error={!!errors.processor}
          strict={hasModel}
          disabled={noDeviceSelected}
        />
        {errors.processor && (
          <p className="text-sm text-red-500">{errors.processor}</p>
        )}
      </div>
    </>
  );
}
