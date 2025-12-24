"use client";

import { Label } from "@/components/ui/label";

interface SerialNumberFieldProps {
  value: string;
  errors: Record<string, string>;
  onChange: (value: string) => void;
}

export function SerialNumberField({
  value,
  errors,
  onChange,
}: SerialNumberFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="serialNumber">
        Serial Number <span className="text-gray-400 font-normal">(Optional)</span>
      </Label>
      <input
        type="text"
        id="serialNumber"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g., C02XK0ABCD1E"
        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
          errors.serialNumber ? "border-red-500" : "border-gray-300"
        }`}
      />
      {errors.serialNumber && (
        <p className="text-xs text-red-500">{errors.serialNumber}</p>
      )}
      <p className="text-xs text-gray-500">
        Enter a unique serial number for this device (optional)
      </p>
    </div>
  );
}
