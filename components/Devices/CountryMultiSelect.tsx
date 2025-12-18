"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

interface Country {
  code: string;
  name: string;
}

interface CountryMultiSelectProps {
  selectedCountries: string[];
  countries: Country[];
  isLoadingCountries: boolean;
  errors: Record<string, string>;
  onCountriesChange: (countries: string[]) => void;
}

export function CountryMultiSelect({
  selectedCountries,
  countries,
  isLoadingCountries,
  errors,
  onCountriesChange,
}: CountryMultiSelectProps) {
  return (
    <div className="space-y-2">
      <Label>
        Available Countries <span className="text-red-500">*</span>
      </Label>
      <div className="flex flex-wrap gap-2 bg-white">
        {selectedCountries && selectedCountries.length > 0 ? (
          selectedCountries.map((countryCode) => {
            const country = countries.find((c) => c.code === countryCode);
            return (
              <div
                key={countryCode}
                className="flex items-center gap-1 px-4 py-2 bg-primary-orange/10 text-primary-orange rounded-full text-sm"
              >
                <span>{country?.name || countryCode}</span>
                <button
                  type="button"
                  onClick={() => {
                    const updated = selectedCountries.filter(
                      (c) => c !== countryCode
                    );
                    onCountriesChange(updated);
                  }}
                  className="hover:bg-primary-orange/20 rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })
        ) : (
          <span className="text-gray-400 text-sm">
            Select countries where device is available
          </span>
        )}
      </div>
      <Select
        value=""
        onValueChange={(value) => {
          if (value && !selectedCountries.includes(value)) {
            const updated = [...selectedCountries, value];
            onCountriesChange(updated);
          }
        }}
      >
        <SelectTrigger className="w-full">
          <SelectValue
            placeholder={
              isLoadingCountries ? "Loading countries..." : "Add a country"
            }
          />
        </SelectTrigger>
        <SelectContent>
          {countries
            .filter((c) => !selectedCountries.includes(c.code))
            .map((country) => (
              <SelectItem key={country.code} value={country.code}>
                {country.name}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
      {errors.devicesAvailableIn && (
        <p className="text-sm text-red-500">{errors.devicesAvailableIn}</p>
      )}
    </div>
  );
}
