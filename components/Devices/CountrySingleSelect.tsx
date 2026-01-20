"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Country {
  code: string;
  name: string;
}

interface CountrySingleSelectProps {
  selectedCountry: string;
  countries: Country[];
  isLoadingCountries: boolean;
  errors: Record<string, string>;
  onCountryChange: (country: string) => void;
}

export function CountrySingleSelect({
  selectedCountry,
  countries,
  isLoadingCountries,
  errors,
  onCountryChange,
}: CountrySingleSelectProps) {
  return (
    <div className="space-y-1 mt-6">
      <Label>
        Available Country <span className="text-red-500">*</span>
      </Label>
      <Select value={selectedCountry} onValueChange={onCountryChange}>
        <SelectTrigger className="w-full">
          <SelectValue
            placeholder={
              isLoadingCountries ? "Loading countries..." : "Select a country"
            }
          />
        </SelectTrigger>
        <SelectContent>
          {countries.map((country) => (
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