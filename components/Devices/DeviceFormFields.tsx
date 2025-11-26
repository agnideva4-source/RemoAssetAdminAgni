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
import type { AddDeviceFormData } from "./AddDeviceDialog";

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
  const getPlaceholder = (field: string) => {
    const placeholders: Record<string, Record<string, string>> = {
      name: {
        apple: "e.g., MacBook Pro 16",
        windows: "e.g., Dell XPS 15",
        android: "e.g., Samsung Galaxy S23",
        linux: "e.g., System76 Lemur Pro",
        accessories: "e.g., Logitech MX Master 3",
      },
      brand: {
        apple: "e.g., Apple",
        windows: "e.g., Dell, HP, Lenovo",
        android: "e.g., Samsung, Google, OnePlus",
        linux: "e.g., System76, Purism",
        accessories: "e.g., Logitech, Razer",
      },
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
      placeholders[field]?.[activeTab] || placeholders[field]?.default || ""
    );
  };

  return (
    <>
      {/* Hardware Type */}
      <div className="space-y-2">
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
      <div className="space-y-2">
        <Label htmlFor="name">
          Device Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          type="text"
          placeholder={getPlaceholder("name")}
          value={formData.name}
          onChange={(e) => onFieldChange("name", e.target.value)}
          className={errors.name ? "border-red-500" : ""}
        />
        {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
      </div>

      {/* Brand */}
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
          disabled={activeTab === "apple"}
          className={errors.brand ? "border-red-500" : ""}
        />
        {errors.brand && <p className="text-sm text-red-500">{errors.brand}</p>}
      </div>

      {/* Price - Only for rental devices */}
      {formData.status === "rental" && (
        <div className="space-y-2">
          <Label htmlFor="price">
            Price <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
              $
            </span>
            <Input
              id="price"
              type="text"
              placeholder="500"
              value={formData.price || ""}
              onChange={(e) => {
                // Only allow numbers and decimal point
                const value = e.target.value.replace(/[^0-9.]/g, "");
                // Prevent multiple decimal points
                const parts = value.split(".");
                const formatted = parts.length > 2 
                  ? parts[0] + "." + parts.slice(1).join("")
                  : value;
                onFieldChange("price", formatted);
              }}
              className={`pl-8 ${errors.price ? "border-red-500" : ""}`}
            />
          </div>
          <p className="text-xs text-gray-500">Enter amount per month in USD</p>
          {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
        </div>
      )}
    </>
  );
}
