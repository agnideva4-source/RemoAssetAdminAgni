"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCountries } from "@/lib/hooks/useCountries";
import { usePincodeCountryAutofill } from "@/lib/hooks/usePincodeAutofill";
import {
  AlertCircle,
  Building2,
  DollarSign,
  Loader2,
  MapPin,
  Percent,
  Truck,
} from "lucide-react";
import { useEffect, useRef } from "react";

export interface VendorAddressData {
  country: string;
  pincodeZip: string;
  street: string;
  stateProvince: string;
  addressLine1: string;
  landmark: string;
}

export interface CountryQuoteData {
  country: string;
  countryName: string;
  deliveryDate?: string;
  quotedPrice: string;
  vatPercentage: string;
  quoteNotes: string;
  shippingRequired: boolean;
  vendorName: string;
  vendorAddressData: VendorAddressData;
}

export interface CountryQuoteErrors {
  price?: string;
  notes?: string;
  vat?: string;
  vendorName?: string;
  vendorAddress?: string;
}

interface CountryQuoteFormProps {
  countryCode: string;
  countryName: string;
  deliveryDate?: string;
  quoteData: CountryQuoteData;
  errors: CountryQuoteErrors;
  onQuoteDataChange: (data: Partial<CountryQuoteData>) => void;
  onErrorsChange: (errors: CountryQuoteErrors) => void;
}

export function CountryQuoteForm({
  countryCode,
  countryName,
  deliveryDate,
  quoteData,
  errors,
  onQuoteDataChange,
  onErrorsChange,
}: CountryQuoteFormProps) {
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const {
    addressData,
    isLoading: autofillLoading,
    handlePincodeChange,
    handleCountryChange,
  } = usePincodeCountryAutofill();

  // Track if autofill has been applied for current addressData
  const lastAppliedAddressIdRef = useRef<string | null>(null);
  // Store the onQuoteDataChange in a ref to avoid dependency issues
  const onQuoteDataChangeRef = useRef(onQuoteDataChange);
  onQuoteDataChangeRef.current = onQuoteDataChange;
  // Store current vendorAddressData in a ref
  const vendorAddressDataRef = useRef(quoteData.vendorAddressData);
  vendorAddressDataRef.current = quoteData.vendorAddressData;

  // Auto-fill address when pincode and country data is available
  useEffect(() => {
    // Create a unique ID for this addressData based on its content
    const addressId = addressData
      ? `${addressData.street || ""}-${addressData.state || ""}`
      : null;

    // Only apply if we have new address data that hasn't been applied yet
    if (
      addressData &&
      !autofillLoading &&
      addressId &&
      lastAppliedAddressIdRef.current !== addressId
    ) {
      lastAppliedAddressIdRef.current = addressId;

      // Build updates object
      const updates: Partial<VendorAddressData> = {};
      if (addressData.street) {
        updates.street = addressData.street;
      }
      if (addressData.state) {
        updates.stateProvince = addressData.state;
      }

      // Only update if there are actual changes
      if (Object.keys(updates).length > 0) {
        onQuoteDataChangeRef.current({
          vendorAddressData: { ...vendorAddressDataRef.current, ...updates },
        });
      }
    }
  }, [addressData, autofillLoading]);

  const handleAddressFieldChange = (field: keyof VendorAddressData, value: string) => {
    onQuoteDataChange({
      vendorAddressData: { ...quoteData.vendorAddressData, [field]: value },
    });
    
    // Trigger autofill when country or pincode changes
    if (field === "country") {
      const countryNameFromCode = countries.find((c) => c.code === value)?.name || value;
      handleCountryChange(countryNameFromCode);
    } else if (field === "pincodeZip") {
      handlePincodeChange(value);
    }
    
    if (errors.vendorAddress) {
      onErrorsChange({ ...errors, vendorAddress: undefined });
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b">
        <div className="p-2 rounded-lg bg-primary/10">
          <DollarSign className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="text-base font-bold text-gray-900">Quote Details</h3>
          <p className="text-xs text-muted-foreground">
            Enter pricing for {countryName}
            {deliveryDate && ` • Delivery: ${new Date(deliveryDate).toLocaleDateString()}`}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Price Input */}
          <div className="space-y-1.5">
            <Label
              htmlFor={`quotedPrice-${countryCode}`}
              className="text-sm font-semibold text-gray-700"
            >
              Quote Price (USD) <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id={`quotedPrice-${countryCode}`}
                type="number"
                step="0.01"
                min="0"
                value={quoteData.quotedPrice}
                onChange={(e) => {
                  onQuoteDataChange({ quotedPrice: e.target.value });
                  if (errors.price) {
                    onErrorsChange({ ...errors, price: undefined });
                  }
                }}
                placeholder="0.00"
                className={`pl-10 h-10 text-base font-semibold border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                  errors.price
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-gray-200"
                }`}
              />
            </div>
            {errors.price && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.price}
              </p>
            )}
          </div>

          {/* VAT Percentage Input */}
          <div className="space-y-1.5">
            <Label
              htmlFor={`vatPercentage-${countryCode}`}
              className="text-sm font-semibold text-gray-700"
            >
              VAT Percentage (%){" "}
              <span className="text-gray-400 font-normal">(Optional)</span>
            </Label>
            <div className="relative">
              <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id={`vatPercentage-${countryCode}`}
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={quoteData.vatPercentage}
                onChange={(e) => {
                  onQuoteDataChange({ vatPercentage: e.target.value });
                  if (errors.vat) {
                    onErrorsChange({ ...errors, vat: undefined });
                  }
                }}
                placeholder="0"
                className={`pl-10 h-10 text-base font-semibold border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                  errors.vat
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-gray-200"
                }`}
              />
            </div>
            {errors.vat && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.vat}
              </p>
            )}
          </div>

          {/* Shipping Required Toggle */}
          <div className="space-y-1.5">
            <Label
              htmlFor={`shippingRequired-${countryCode}`}
              className="text-sm font-semibold text-gray-700"
            >
              Shipping Required
            </Label>
            <div className="flex items-center gap-3 h-10">
              <Switch
                id={`shippingRequired-${countryCode}`}
                checked={quoteData.shippingRequired}
                onCheckedChange={(checked) => {
                  onQuoteDataChange({ shippingRequired: checked });
                  if (!checked) {
                    onQuoteDataChange({
                      vendorAddressData: {
                        country: "",
                        pincodeZip: "",
                        street: "",
                        stateProvince: "",
                        addressLine1: "",
                        landmark: "",
                      },
                    });
                  }
                  if (errors.vendorAddress) {
                    onErrorsChange({ ...errors, vendorAddress: undefined });
                  }
                }}
              />
              <Label
                htmlFor={`shippingRequired-${countryCode}`}
                className="text-sm font-medium text-gray-700 cursor-pointer"
              >
                {quoteData.shippingRequired ? "Yes" : "No"}
              </Label>
            </div>
          </div>
        </div>

        {/* Vendor Address Section - shown when shipping is required */}
        {quoteData.shippingRequired && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-900">Vendor Shipping Address</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vendor Name */}
              <div className="space-y-1.5 md:col-span-2">
                <Label
                  htmlFor={`vendorName-${countryCode}`}
                  className="text-sm font-semibold text-gray-700"
                >
                  Vendor Name <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id={`vendorName-${countryCode}`}
                    type="text"
                    value={quoteData.vendorName}
                    onChange={(e) => {
                      onQuoteDataChange({ vendorName: e.target.value });
                      if (errors.vendorName) {
                        onErrorsChange({ ...errors, vendorName: undefined });
                      }
                    }}
                    placeholder="Enter vendor/supplier name"
                    className={`pl-10 h-10 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorName
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-gray-200"
                    }`}
                  />
                </div>
                {errors.vendorName && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.vendorName}
                  </p>
                )}
              </div>

              {/* Country */}
              <div className="space-y-1.5">
                <Label
                  htmlFor={`vendorCountry-${countryCode}`}
                  className="text-sm font-semibold text-gray-700"
                >
                  Country <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={quoteData.vendorAddressData.country}
                  onValueChange={(value) => handleAddressFieldChange("country", value)}
                  disabled={countriesLoading}
                >
                  <SelectTrigger
                    className={`h-10 w-full border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorAddress && !quoteData.vendorAddressData.country
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-gray-200"
                    }`}
                  >
                    <SelectValue placeholder="Select a country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Pincode/Zip */}
              <div className="space-y-1.5">
                <Label
                  htmlFor={`vendorPincode-${countryCode}`}
                  className="text-sm font-semibold text-gray-700"
                >
                  Pincode/Zip <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id={`vendorPincode-${countryCode}`}
                    type="text"
                    value={quoteData.vendorAddressData.pincodeZip}
                    onChange={(e) => handleAddressFieldChange("pincodeZip", e.target.value)}
                    placeholder="Enter pincode/zip"
                    className={`pl-10 h-10 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorAddress && !quoteData.vendorAddressData.pincodeZip
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-gray-200"
                    }`}
                  />
                  {autofillLoading && (
                    <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
                  )}
                </div>
              </div>

              {/* Street (auto-filled) */}
              <div className="space-y-1.5">
                <Label
                  htmlFor={`vendorStreet-${countryCode}`}
                  className="text-sm font-semibold text-gray-700"
                >
                  Street <span className="text-red-500">*</span>
                  {addressData?.street && (
                    <span className="ml-2 text-xs text-green-600 font-normal">(Auto-filled)</span>
                  )}
                </Label>
                <Input
                  id={`vendorStreet-${countryCode}`}
                  type="text"
                  value={quoteData.vendorAddressData.street}
                  onChange={(e) => handleAddressFieldChange("street", e.target.value)}
                  placeholder="Street name"
                  className={`h-10 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !quoteData.vendorAddressData.street
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* State/Province (auto-filled) */}
              <div className="space-y-1.5">
                <Label
                  htmlFor={`vendorState-${countryCode}`}
                  className="text-sm font-semibold text-gray-700"
                >
                  State/Province <span className="text-red-500">*</span>
                  {addressData?.state && (
                    <span className="ml-2 text-xs text-green-600 font-normal">(Auto-filled)</span>
                  )}
                </Label>
                <Input
                  id={`vendorState-${countryCode}`}
                  type="text"
                  value={quoteData.vendorAddressData.stateProvince}
                  onChange={(e) => handleAddressFieldChange("stateProvince", e.target.value)}
                  placeholder="State or Province"
                  className={`h-10 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !quoteData.vendorAddressData.stateProvince
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* Address Line 1 */}
              <div className="space-y-1.5 md:col-span-2">
                <Label
                  htmlFor={`vendorAddressLine1-${countryCode}`}
                  className="text-sm font-semibold text-gray-700"
                >
                  Address Line 1 <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id={`vendorAddressLine1-${countryCode}`}
                  value={quoteData.vendorAddressData.addressLine1}
                  onChange={(e) => handleAddressFieldChange("addressLine1", e.target.value)}
                  placeholder="Building name, floor, apartment number, etc."
                  rows={2}
                  className={`resize-none border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !quoteData.vendorAddressData.addressLine1
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* Landmark (Optional) */}
              <div className="space-y-1.5 md:col-span-2">
                <Label
                  htmlFor={`vendorLandmark-${countryCode}`}
                  className="text-sm font-semibold text-gray-700"
                >
                  Landmark{" "}
                  <span className="text-gray-400 font-normal">(Optional)</span>
                </Label>
                <Textarea
                  id={`vendorLandmark-${countryCode}`}
                  value={quoteData.vendorAddressData.landmark}
                  onChange={(e) => handleAddressFieldChange("landmark", e.target.value)}
                  placeholder="Landmark (e.g., near park, opposite mall)"
                  rows={2}
                  className="resize-none border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>

            {errors.vendorAddress && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.vendorAddress}</AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Notes Input */}
        <div className="space-y-1.5">
          <Label
            htmlFor={`quoteNotes-${countryCode}`}
            className="text-sm font-semibold text-gray-700"
          >
            Quote Notes{" "}
            <span className="text-gray-400 font-normal">(Optional)</span>
          </Label>
          <Textarea
            id={`quoteNotes-${countryCode}`}
            value={quoteData.quoteNotes}
            onChange={(e) => {
              onQuoteDataChange({ quoteNotes: e.target.value });
              if (errors.notes) {
                onErrorsChange({ ...errors, notes: undefined });
              }
            }}
            placeholder="Add any additional notes for this country..."
            rows={3}
            className={`resize-none border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
              errors.notes
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "border-gray-200"
            }`}
          />
          <div className="flex items-center justify-between">
            {errors.notes && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.notes}
              </p>
            )}
            <div className="text-xs text-muted-foreground ml-auto">
              {quoteData.quoteNotes.length}/1000 characters
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

