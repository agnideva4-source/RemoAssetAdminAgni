"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Device } from "@/lib/interface/devices";
import type { AddDeviceFormData } from "./AddDeviceDialog";

interface RefurbishedDeviceFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  onFieldChange: (field: keyof AddDeviceFormData, value: unknown) => void;
  currentAvailableQuantity?: number | null;
  isLoadingAvailableQuantity?: boolean;
  editDevice: Device | null | undefined;
  isEditMode?: boolean;
}

export function RefurbishedDeviceFields({
  formData,
  errors,
  onFieldChange,
  currentAvailableQuantity,
  isLoadingAvailableQuantity,
  editDevice,
  isEditMode,
}: RefurbishedDeviceFieldsProps) {
  if (formData.status !== "refurbished") {
    return null;
  }

  return (
    <>
      {/* Price - Required for refurbished devices */}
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
            onChange={(e) => onFieldChange("price", e.target.value)}
            className={`w-full pl-7 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-orange/50 ${
              errors.price ? "border-red-500" : "border-gray-200"
            }`}
          />
        </div>
        {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
      </div>

      {/* Total Quantity Field - For refurbished devices */}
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
          min="1"
          placeholder="Enter total quantity"
          value={formData.totalQuantity || ""}
          onChange={(e) => {
            const inputValue = e.target.value;
            const value =
              inputValue === "" ? undefined : parseInt(inputValue, 10);

            if (value === undefined || (value > 0 && !Number.isNaN(value))) {
              onFieldChange("totalQuantity", value);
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
                <span className="text-sm text-blue-600">Loading...</span>
              ) : (
                <span className="text-sm font-bold text-blue-900">
                  {currentAvailableQuantity !== null
                    ? currentAvailableQuantity
                    : "N/A"}
                </span>
              )}
            </div>
            {currentAvailableQuantity &&
              currentAvailableQuantity !== null &&
              formData.totalQuantity && (
                <div className="mt-1 text-xs text-blue-600">
                  {formData.totalQuantity - currentAvailableQuantity} devices
                  currently assigned
                </div>
              )}

            {/* Show warning if new total quantity would be less than assigned */}
            {currentAvailableQuantity &&
              currentAvailableQuantity !== null &&
              formData.totalQuantity &&
              (() => {
                const assignedDevices =
                  formData.totalQuantity - currentAvailableQuantity;
                const newAvailableQuantity =
                  formData.totalQuantity - assignedDevices;
                if (newAvailableQuantity < 0) {
                  return (
                    <div className="mt-1 text-xs text-red-600 font-medium">
                      ⚠️ This would result in {Math.abs(newAvailableQuantity)}{" "}
                      over-assigned devices
                    </div>
                  );
                } else if (newAvailableQuantity !== currentAvailableQuantity) {
                  return (
                    <div className="mt-1 text-xs text-green-600">
                      ✓ New available quantity will be: {newAvailableQuantity}
                    </div>
                  );
                }
                return null;
              })()}
          </div>
        )}
      </div>
    </>
  );
}
