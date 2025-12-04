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
import { Calendar, Clock, Plus, X } from "lucide-react";
import { useState } from "react";
import type { AddDeviceFormData } from "./AddDeviceDialog";
import { useCountries } from "@/lib/hooks/useCountries";

interface DeliveryDateFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  onFieldChange: (field: keyof AddDeviceFormData, value: unknown) => void;
}

// Country to delivery time mapping (in days range)
const DELIVERY_DAYS: Record<string, string> = {
  US: "2-3 days",
  CA: "2-3 days",
  GB: "3-4 days",
  AU: "4-5 days",
  DE: "3-4 days",
  FR: "3-4 days",
  IT: "3-4 days",
  ES: "3-4 days",
  NL: "3-4 days",
  BE: "3-4 days",
  SE: "3-4 days",
  NO: "3-4 days",
  DK: "3-4 days",
  FI: "3-4 days",
  IE: "3-4 days",
  AT: "3-4 days",
  CH: "3-4 days",
  JP: "4-5 days",
  KR: "4-5 days",
  SG: "4-5 days",
  HK: "4-5 days",
  NZ: "5-6 days",
  IN: "6-7 days",
  BR: "9-10 days",
  MX: "6-7 days",
  AR: "9-10 days",
  ZA: "7-8 days",
  AE: "4-5 days",
  SA: "5-6 days",
  OTHER: "12-14 days",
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
  const [fromDays, setFromDays] = useState<string>("");
  const [toDays, setToDays] = useState<string>("");
  const { data: allCountries = [] } = useCountries();

  const deliveryCountries = formData.deliveryCountries || [];
  const devicesAvailableIn = formData.devicesAvailableIn || [];

  // Get list of already selected country codes for delivery
  const selectedCountryCodes = deliveryCountries.map((entry) => entry.country);

  // Filter countries: only show countries that are in devicesAvailableIn and not already added to delivery
  const availableCountries = devicesAvailableIn
    .filter((countryCode) => !selectedCountryCodes.includes(countryCode))
    .map((countryCode) => {
      // First check in allCountries from API
      const apiCountry = allCountries.find((c) => c.code === countryCode);
      if (apiCountry) {
        return apiCountry;
      }
      // Fallback to static COUNTRIES list
      const staticCountry = COUNTRIES.find((c) => c.code === countryCode);
      return staticCountry || { code: countryCode, name: countryCode };
    });

  // Get suggested delivery days range for a country
  const getSuggestedDays = (
    countryCode: string
  ): { from: number; to: number } => {
    const daysString = DELIVERY_DAYS[countryCode] || "12-14 days";
    const match = daysString.match(/(\d+)-(\d+)/);
    if (match) {
      return { from: parseInt(match[1], 10), to: parseInt(match[2], 10) };
    }
    return { from: 12, to: 14 };
  };

  // Handle country selection and auto-populate delivery days
  const handleCountryChange = (countryCode: string) => {
    setSelectedCountry(countryCode);
    const suggested = getSuggestedDays(countryCode);
    setFromDays(suggested.from.toString());
    setToDays(suggested.to.toString());
  };

  const handleSaveCountry = () => {
    if (!selectedCountry || !fromDays || !toDays) {
      return;
    }

    const from = parseInt(fromDays, 10);
    const to = parseInt(toDays, 10);

    // Validate that 'to' is greater than or equal to 'from'
    if (to < from) {
      return;
    }

    const estimatedDays = `${from}-${to} days`;

    const newEntry = {
      country: selectedCountry,
      estimatedDays,
    };

    const updatedCountries = [...deliveryCountries, newEntry];
    onFieldChange("deliveryCountries", updatedCountries);

    // Reset form after saving
    setSelectedCountry("");
    setFromDays("");
    setToDays("");
  };

  const handleAnotherCountry = () => {
    // Reset form to allow adding another country
    setSelectedCountry("");
    setFromDays("");
    setToDays("");
  };

  const handleRemoveCountry = (index: number) => {
    const updatedCountries = deliveryCountries.filter((_, i) => i !== index);
    onFieldChange("deliveryCountries", updatedCountries);
  };

  const getCountryName = (code: string) => {
    // First check in allCountries from API
    const apiCountry = allCountries.find((c) => c.code === code);
    if (apiCountry) {
      return apiCountry.name;
    }
    // Fallback to static COUNTRIES list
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
              key={`${entry.country}-${index}`}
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
                  <span>Estimated Delivery Time</span>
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
      {availableCountries.length > 0 && devicesAvailableIn.length > 0 && (
        <div className="space-y-3 p-3 bg-white rounded-md border border-gray-200">
          <Label className="text-sm font-medium">Add Delivery Country</Label>

          {/* Country Selection */}
          <div className="space-y-2">
            <Label htmlFor="newCountry" className="text-xs text-gray-600">
              Country <span className="text-red-500">*</span>
            </Label>
            <Select value={selectedCountry} onValueChange={handleCountryChange}>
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

          {/* Delivery Days Selection */}
          {selectedCountry && (
            <div className="space-y-2">
              <Label className="text-xs text-gray-600">
                Estimated Delivery Days <span className="text-red-500">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-3">
                {/* From Days */}
                <div className="space-y-1">
                  <Label htmlFor="fromDays" className="text-xs text-gray-500">
                    From
                  </Label>
                  <Select value={fromDays} onValueChange={setFromDays}>
                    <SelectTrigger id="fromDays" className="w-full">
                      <SelectValue placeholder="Days" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 30 }, (_, i) => i + 1).map(
                        (day) => (
                          <SelectItem key={day} value={day.toString()}>
                            {day} {day === 1 ? "day" : "days"}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* To Days */}
                <div className="space-y-1">
                  <Label htmlFor="toDays" className="text-xs text-gray-500">
                    To
                  </Label>
                  <Select value={toDays} onValueChange={setToDays}>
                    <SelectTrigger id="toDays" className="w-full">
                      <SelectValue placeholder="Days" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 30 }, (_, i) => i + 1).map(
                        (day) => (
                          <SelectItem key={day} value={day.toString()}>
                            {day} {day === 1 ? "day" : "days"}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {fromDays &&
                toDays &&
                parseInt(toDays, 10) < parseInt(fromDays, 10) && (
                  <p className="text-xs text-red-500">
                    "To" days must be greater than or equal to "From" days
                  </p>
                )}
              {fromDays &&
                toDays &&
                parseInt(toDays, 10) >= parseInt(fromDays, 10) && (
                  <div className="flex items-center gap-2 p-2 bg-primary-orange/10 rounded-md border border-primary-orange/30">
                    <Clock className="h-4 w-4 text-primary-orange" />
                    <span className="text-xs font-medium text-gray-900">
                      Estimated Delivery:{" "}
                      <span className="font-bold text-primary-orange">
                        {fromDays}-{toDays} days
                      </span>
                    </span>
                  </div>
                )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleAnotherCountry}
              variant="outline"
              className="flex-1 border-gray-300 hover:bg-gray-50"
            >
              Another Country
            </Button>
            <Button
              type="button"
              onClick={handleSaveCountry}
              disabled={
                !selectedCountry ||
                !fromDays ||
                !toDays ||
                parseInt(toDays, 10) < parseInt(fromDays, 10)
              }
              className="flex-1 bg-primary-orange hover:bg-primary-orange/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              Save Country
            </Button>
          </div>
        </div>
      )}

      {/* No more countries available message */}
      {availableCountries.length === 0 && deliveryCountries.length > 0 && (
        <div className="text-center py-3 text-sm text-gray-500 bg-gray-50 rounded-md border border-gray-200">
          All selected countries have delivery info configured
        </div>
      )}

      {/* No countries selected in Available Countries */}
      {devicesAvailableIn.length === 0 && (
        <div className="text-center py-3 text-sm text-amber-600 bg-amber-50 rounded-md border border-amber-200">
          Please select countries in "Available Countries" field first
        </div>
      )}

      {/* Validation Error */}
      {errors.deliveryCountries && (
        <p className="text-sm text-red-500">{errors.deliveryCountries}</p>
      )}
    </div>
  );
}
