"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AddDeviceFormData } from "./AddDeviceDialog";

interface TechnicalSpecsFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  activeTab: string;
  onFieldChange: (field: keyof AddDeviceFormData, value: string) => void;
}

export default function TechnicalSpecsFields({
  formData,
  errors,
  activeTab,
  onFieldChange,
}: TechnicalSpecsFieldsProps) {
  const getPlaceholder = (field: string) => {
    const placeholders: Record<string, Record<string, string>> = {
      displaySize: {
        apple: "e.g., 16 inches",
        android: "e.g., 6.7 inches",
        default: "e.g., 16 inches",
      },
      ram: {
        android: "e.g., 8GB",
        default: "e.g., 16GB",
      },
      diskSpace: {
        android: "e.g., 128GB",
        default: "e.g., 512GB SSD",
      },
      processor: {
        apple: "e.g., Apple M2 Pro",
        android: "e.g., Snapdragon 8 Gen 2",
        windows: "e.g., Intel Core i7-13700H",
        linux: "e.g., AMD Ryzen 9 5900X",
        default: "e.g., Intel Core i7",
      },
    };

    return (
      placeholders[field]?.[activeTab] ||
      placeholders[field]?.default ||
      ""
    );
  };

  return (
    <>
      {/* Display Size */}
      <div className="space-y-2">
        <Label htmlFor="displaySize">
          Display Size <span className="text-red-500">*</span>
        </Label>
        <Input
          id="displaySize"
          type="text"
          placeholder={getPlaceholder("displaySize")}
          value={formData.displaySize}
          onChange={(e) => onFieldChange("displaySize", e.target.value)}
          className={errors.displaySize ? "border-red-500" : ""}
        />
        {errors.displaySize && (
          <p className="text-sm text-red-500">{errors.displaySize}</p>
        )}
      </div>

      {/* RAM and Disk Space Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="ram">
            RAM <span className="text-red-500">*</span>
          </Label>
          <Input
            id="ram"
            type="text"
            placeholder={getPlaceholder("ram")}
            value={formData.ram}
            onChange={(e) => onFieldChange("ram", e.target.value)}
            className={errors.ram ? "border-red-500" : ""}
          />
          {errors.ram && (
            <p className="text-sm text-red-500">{errors.ram}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="diskSpace">
            {activeTab === "android" ? "Storage" : "Disk Space"}{" "}
            <span className="text-red-500">*</span>
          </Label>
          <Input
            id="diskSpace"
            type="text"
            placeholder={getPlaceholder("diskSpace")}
            value={formData.diskSpace}
            onChange={(e) => onFieldChange("diskSpace", e.target.value)}
            className={errors.diskSpace ? "border-red-500" : ""}
          />
          {errors.diskSpace && (
            <p className="text-sm text-red-500">{errors.diskSpace}</p>
          )}
        </div>
      </div>

      {/* Processor */}
      <div className="space-y-2">
        <Label htmlFor="processor">
          Processor <span className="text-red-500">*</span>
        </Label>
        <Input
          id="processor"
          type="text"
          placeholder={getPlaceholder("processor")}
          value={formData.processor}
          onChange={(e) => onFieldChange("processor", e.target.value)}
          className={errors.processor ? "border-red-500" : ""}
        />
        {errors.processor && (
          <p className="text-sm text-red-500">{errors.processor}</p>
        )}
      </div>
    </>
  );
}

