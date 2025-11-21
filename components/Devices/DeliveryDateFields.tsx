"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DatePicker } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { Calendar, Clock, Plus, X } from "lucide-react";
import { useState } from "react";
import type { AddDeviceFormData } from "./AddDeviceDialog";

const { RangePicker } = DatePicker;

interface DeliveryDateFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  onFieldChange: (
    field: keyof AddDeviceFormData,
    value: any
  ) => void;
}

// Country to delivery time mapping (in days)
const DELIVERY_DAYS: Record<string, number> = {
  US: 3,
  CA: 3,
  GB: 4,
  AU: 5,
  DE: 4,
  FR: 4,
  IT: 4,
  ES: 4,
  NL: 4,
  BE: 4,
  SE: 4,
  NO: 4,
  DK: 4,
  FI: 4,
  IE: 4,
  AT: 4,
  CH: 4,
  JP: 5,
  KR: 5,
  SG: 5,
  HK: 5,
  NZ: 6,
  IN: 7,
  BR: 10,
  MX: 7,
  AR: 10,
  ZA: 8,
  AE: 5,
  SA: 6,
  OTHER: 14,
};

const COUNTRIES = [
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "GB", name: "United Kingdom" },
  { code: "AU", name: "Australia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "SE", name: "Sweden" },
  { code: "NO", name: "Norway" },
  { code: "DK", name: "Denmark" },
  { code: "FI", name: "Finland" },
  { code: "IE", name: "Ireland" },
  { code: "AT", name: "Austria" },
  { code: "CH", name: "Switzerland" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "SG", name: "Singapore" },
  { code: "HK", name: "Hong Kong" },
  { code: "NZ", name: "New Zealand" },
  { code: "IN", name: "India" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "AR", name: "Argentina" },
  { code: "ZA", name: "South Africa" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "OTHER", name: "Other" },
];

export default function DeliveryDateFields({
  formData,
  errors,
  onFieldChange,
}: DeliveryDateFieldsProps) {
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedDateRange, setSelectedDateRange] = useState<
    [Dayjs, Dayjs] | null
  >(null);

  const deliveryCountries = formData.deliveryCountries || [];

  // Get list of already selected country codes
  const selectedCountryCodes = deliveryCountries.map((entry) => entry.country);

  // Filter out already selected countries
  const availableCountries = COUNTRIES.filter(
    (country) => !selectedCountryCodes.includes(country.code)
  );

  // Calculate estimated delivery date based on selected date range
  const getEstimatedDelivery = (dateRange: [Dayjs, Dayjs] | null) => {
    if (!dateRange) return "";
    const from = dateRange[0];
    const to = dateRange[1];
    return `${from.format("MMM D")} - ${to.format("MMM D, YYYY")}`;
  };

  const handleAddCountry = () => {
    if (!selectedCountry || !selectedDateRange) {
      return;
    }

    const estimatedDays = getEstimatedDelivery(selectedDateRange);
    const newEntry = {
      country: selectedCountry,
      dateRange: {
        from: selectedDateRange[0].toDate(),
        to: selectedDateRange[1].toDate(),
      },
      estimatedDays,
    };

    const updatedCountries = [...deliveryCountries, newEntry];
    onFieldChange("deliveryCountries", updatedCountries);

    // Reset form
    setSelectedCountry("");
    setSelectedDateRange(null);
  };

  const handleRemoveCountry = (index: number) => {
    const updatedCountries = deliveryCountries.filter((_, i) => i !== index);
    onFieldChange("deliveryCountries", updatedCountries);
  };

  const getCountryName = (code: string) => {
    return COUNTRIES.find((c) => c.code === code)?.name || code;
  };

  return (
    <div className="space-y-4 p-4 border border-primary-orange/30 rounded-lg bg-primary-orange/5">
      <div className="flex items-center gap-2 mb-2">
        <Calendar className="h-5 w-5 text-primary-orange" />
        <h3 className="text-sm font-semibold text-gray-900">
          Delivery Information
        </h3>
      </div>

      {/* List of Added Countries */}
      {deliveryCountries.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-gray-600">Added Countries</Label>
          {deliveryCountries.map((entry, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-white rounded-md border border-primary-orange/20"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-gray-900">
                    {getCountryName(entry.country)}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-primary-orange/20 text-primary-orange rounded-full font-medium">
                    {entry.estimatedDays}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Clock className="h-3 w-3" />
                  <span>Delivery Window</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveCountry(index)}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                aria-label="Remove country"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Country Form */}
      {availableCountries.length > 0 && (
        <div className="space-y-3 p-3 bg-white rounded-md border border-gray-200">
          <Label className="text-sm font-medium">Add Delivery Country</Label>

          {/* Country Selection */}
          <div className="space-y-2">
            <Label htmlFor="newCountry" className="text-xs text-gray-600">
              Country <span className="text-red-500">*</span>
            </Label>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger id="newCountry" className="w-full">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                {availableCountries.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Range Picker */}
          <div className="space-y-2">
            <Label htmlFor="newDateRange" className="text-xs text-gray-600">
              Delivery Date Range <span className="text-red-500">*</span>
            </Label>
            <RangePicker
              id="newDateRange"
              value={selectedDateRange}
              onChange={(dates) =>
                setSelectedDateRange(
                  dates as [Dayjs, Dayjs] | null
                )
              }
              format="YYYY-MM-DD"
              className="w-full"
              style={{ height: "40px" }}
              disabledDate={(current) => {
                // Disable dates before today
                return current && current < dayjs().startOf("day");
              }}
            />
          </div>

          {/* Estimated Delivery Display - Shows selected date range */}
          {selectedDateRange && (
            <div className="flex items-center gap-2 p-2 bg-primary-orange/10 rounded-md border border-primary-orange/30">
              <Clock className="h-4 w-4 text-primary-orange" />
              <span className="text-xs font-medium text-gray-900">
                Delivery Window:{" "}
                <span className="font-bold text-primary-orange">
                  {getEstimatedDelivery(selectedDateRange)}
                </span>
              </span>
            </div>
          )}

          {/* Add Button */}
          <Button
            type="button"
            onClick={handleAddCountry}
            disabled={!selectedCountry || !selectedDateRange}
            className="w-full bg-primary-orange hover:bg-primary-orange/90"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Country
          </Button>
        </div>
      )}

      {/* No more countries available message */}
      {availableCountries.length === 0 && deliveryCountries.length > 0 && (
        <div className="text-center py-3 text-sm text-gray-500 bg-gray-50 rounded-md border border-gray-200">
          All countries have been added
        </div>
      )}

      {/* Validation Error */}
      {errors.deliveryCountries && (
        <p className="text-sm text-red-500">{errors.deliveryCountries}</p>
      )}
    </div>
  );
}
