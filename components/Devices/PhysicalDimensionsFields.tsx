"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AddDeviceFormData } from "./AddDeviceDialog";

interface PhysicalDimensionsFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  onFieldChange: (field: keyof AddDeviceFormData, value: unknown) => void;
}

export function PhysicalDimensionsFields({
  formData,
  errors,
  onFieldChange,
}: PhysicalDimensionsFieldsProps) {
  return (
    <>
      {/* Height Field */}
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
            onChange={(e) => onFieldChange("height", e.target.value)}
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

      {/* Width Field */}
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
            onChange={(e) => onFieldChange("width", e.target.value)}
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

      {/* Weight Field */}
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
            onChange={(e) => onFieldChange("weight", e.target.value)}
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
    </>
  );
}