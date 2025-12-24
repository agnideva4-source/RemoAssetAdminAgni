"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  DollarSign,
  Loader2,
  MapPin,
  Percent,
  Truck,
} from "lucide-react";
import { useRef, useEffect } from "react";

export interface VendorAddressData {
  country: string;
  pincodeZip: string;
  street: string;
  stateProvince: string;
  addressLine1: string;
  landmark: string;
}

interface QuoteFormProps {
  request: DeviceRequestWithUser;
  quotedPrice: string;
  setQuotedPrice: (value: string) => void;
  quoteValidUntil: string;
  setQuoteValidUntil: (value: string) => void;
  quoteNotes: string;
  setQuoteNotes: (value: string) => void;
  vatPercentage: string;
  setVatPercentage: (value: string) => void;
  vendorName: string;
  setVendorName: (value: string) => void;
  shippingRequired: boolean;
  setShippingRequired: (value: boolean) => void;
  vendorAddressData: VendorAddressData;
  setVendorAddressData: React.Dispatch<React.SetStateAction<VendorAddressData>>;
  errors: {
    price?: string;
    validUntil?: string;
    notes?: string;
    vat?: string;
    vendorName?: string;
    vendorAddress?: string;
  };
  setErrors: React.Dispatch<
    React.SetStateAction<{
      price?: string;
      validUntil?: string;
      notes?: string;
      vat?: string;
      vendorName?: string;
      vendorAddress?: string;
    }>
  >;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export function QuoteForm({
  quotedPrice,
  setQuotedPrice,
  quoteValidUntil,
  setQuoteValidUntil,
  quoteNotes,
  setQuoteNotes,
  vatPercentage,
  setVatPercentage,
  vendorName,
  setVendorName,
  shippingRequired,
  setShippingRequired,
  vendorAddressData,
  setVendorAddressData,
  errors,
  setErrors,
  onSubmit,
  onCancel,
  isLoading,
}: QuoteFormProps) {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const {
    addressData,
    isLoading: autofillLoading,
    handlePincodeChange,
    handleCountryChange,
    autofillAddress,
  } = usePincodeCountryAutofill();

  // Auto-fill address when pincode and country data is available
  useEffect(() => {
    if (addressData && !autofillLoading) {
      autofillAddress((field: string, value: string) => {
        if (field === "street") {
          setVendorAddressData((prev) => ({ ...prev, street: value }));
        } else if (field === "stateProvince") {
          setVendorAddressData((prev) => ({ ...prev, stateProvince: value }));
        }
      });
    }
  }, [addressData, autofillLoading, autofillAddress, setVendorAddressData]);

  const handleAddressFieldChange = (field: keyof VendorAddressData, value: string) => {
    setVendorAddressData((prev) => ({ ...prev, [field]: value }));
    
    // Trigger autofill when country or pincode changes
    if (field === "country") {
      const countryName = countries.find((c) => c.code === value)?.name || value;
      handleCountryChange(countryName);
    } else if (field === "pincodeZip") {
      handlePincodeChange(value);
    }
    
    if (errors.vendorAddress) {
      setErrors({ ...errors, vendorAddress: undefined });
    }
  };

  // Check if vendor address is complete (required fields filled)
  const isVendorAddressComplete = () => {
    return (
      vendorAddressData.country.trim() !== "" &&
      vendorAddressData.pincodeZip.trim() !== "" &&
      vendorAddressData.street.trim() !== "" &&
      vendorAddressData.stateProvince.trim() !== "" &&
      vendorAddressData.addressLine1.trim() !== ""
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b">
        <div className="p-2 rounded-lg bg-primary/10">
          <DollarSign className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Quote Details</h2>
          <p className="text-sm text-muted-foreground">
            Enter pricing and validity information
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Price Input */}
          <div className="space-y-2">
            <Label
              htmlFor="quotedPrice"
              className="text-sm font-semibold text-gray-700"
            >
              Quote Price (USD) <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="quotedPrice"
                type="number"
                step="0.01"
                min="0"
                value={quotedPrice}
                onChange={(e) => {
                  setQuotedPrice(e.target.value);
                  if (errors.price) {
                    setErrors({ ...errors, price: undefined });
                  }
                }}
                placeholder="0.00"
                className={`pl-12 h-12 text-lg font-semibold border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                  errors.price
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-gray-200"
                }`}
                required
              />
            </div>
            {errors.price && (
              <Alert variant="destructive" className="mt-1">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.price}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* VAT Percentage Input */}
          <div className="space-y-2">
            <Label
              htmlFor="vatPercentage"
              className="text-sm font-semibold text-gray-700"
            >
              VAT Percentage (%){" "}
              <span className="text-gray-400 font-normal">(Optional)</span>
            </Label>
            <div className="relative">
              <Percent className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="vatPercentage"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={vatPercentage}
                onChange={(e) => {
                  setVatPercentage(e.target.value);
                  if (errors.vat) {
                    setErrors({ ...errors, vat: undefined });
                  }
                }}
                placeholder="8"
                className={`pl-12 h-12 text-lg font-semibold border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                  errors.vat
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-gray-200"
                }`}
              />
            </div>
            {errors.vat && (
              <Alert variant="destructive" className="mt-1">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.vat}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Quote Valid Until Input */}
          <div className="space-y-2">
            <Label
              htmlFor="quoteValidUntil"
              className="text-sm font-semibold text-gray-700"
            >
              Quote Valid Until <span className="text-red-500">*</span>
            </Label>
            <button
              type="button"
              className="relative w-full cursor-pointer border-0 bg-transparent p-0 focus:outline-none"
              onClick={() => {
                // Try to open the date picker when clicking anywhere on the container
                if (dateInputRef.current) {
                  try {
                    // Modern browsers support showPicker()
                    if (typeof dateInputRef.current.showPicker === "function") {
                      dateInputRef.current.showPicker();
                    } else {
                      // Fallback: focus and click the input
                      dateInputRef.current.focus();
                      dateInputRef.current.click();
                    }
                  } catch (_error) {
                    // Final fallback: just focus the input
                    dateInputRef.current.focus();
                  }
                }
              }}
              onKeyDown={(e) => {
                // Handle keyboard activation (Enter or Space)
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (dateInputRef.current) {
                    try {
                      // Modern browsers support showPicker()
                      if (
                        typeof dateInputRef.current.showPicker === "function"
                      ) {
                        dateInputRef.current.showPicker();
                      } else {
                        // Fallback: focus and click the input
                        dateInputRef.current.focus();
                        dateInputRef.current.click();
                      }
                    } catch (_error) {
                      // Final fallback: just focus the input
                      dateInputRef.current.focus();
                    }
                  }
                }
              }}
              aria-label="Open date picker for quote validity"
            >
              <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
              <Input
                ref={dateInputRef}
                id="quoteValidUntil"
                type="date"
                value={quoteValidUntil}
                onChange={(e) => {
                  setQuoteValidUntil(e.target.value);
                  if (errors.validUntil) {
                    setErrors({ ...errors, validUntil: undefined });
                  }
                }}
                className={`pl-12 h-12 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                  errors.validUntil
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-gray-200"
                }`}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </button>
            {errors.validUntil && (
              <Alert variant="destructive" className="mt-1">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.validUntil}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Shipping Required Toggle */}
          <div className="space-y-2">
            <Label
              htmlFor="shippingRequired"
              className="text-sm font-semibold text-gray-700"
            >
              Shipping Required
            </Label>
            <div className="flex items-center gap-3">
              <Switch
                id="shippingRequired"
                checked={shippingRequired}
                onCheckedChange={(checked) => {
                  setShippingRequired(checked);
                  if (!checked) {
                    setVendorAddressData({
                      country: "",
                      pincodeZip: "",
                      street: "",
                      stateProvince: "",
                      addressLine1: "",
                      landmark: "",
                    });
                  }
                  if (errors.vendorAddress) {
                    setErrors({ ...errors, vendorAddress: undefined });
                  }
                }}
                required
              />
              <Label
                htmlFor="shippingRequired"
                className="text-sm font-medium text-gray-700 cursor-pointer"
              >
                {shippingRequired ? "Yes" : "No"}
              </Label>
            </div>
          </div>
        </div>

        {/* Vendor Address Section - shown when shipping is required */}
        {shippingRequired && (
          <div className="space-y-6 pt-6 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50">
                <Truck className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Vendor Shipping Address</h3>
                <p className="text-sm text-muted-foreground">
                  Enter the address where devices will be shipped from
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Vendor Name */}
              <div className="space-y-2 md:col-span-2">
                <Label
                  htmlFor="vendorNameShipping"
                  className="text-sm font-semibold text-gray-700"
                >
                  Vendor Name <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="vendorNameShipping"
                    type="text"
                    value={vendorName}
                    onChange={(e) => {
                      setVendorName(e.target.value);
                      if (errors.vendorName) {
                        setErrors({ ...errors, vendorName: undefined });
                      }
                    }}
                    placeholder="Enter vendor/supplier name"
                    className={`pl-12 h-12 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorName
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-gray-200"
                    }`}
                    required
                  />
                </div>
                {errors.vendorName && (
                  <Alert variant="destructive" className="mt-1">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errors.vendorName}</AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Country */}
              <div className="space-y-2">
                <Label
                  htmlFor="vendorCountry"
                  className="text-sm font-semibold text-gray-700"
                >
                  Country <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={vendorAddressData.country}
                  onValueChange={(value) => handleAddressFieldChange("country", value)}
                  disabled={countriesLoading}
                >
                  <SelectTrigger
                    className={`h-12 w-full border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorAddress && !vendorAddressData.country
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
              <div className="space-y-2">
                <Label
                  htmlFor="vendorPincode"
                  className="text-sm font-semibold text-gray-700"
                >
                  Pincode/Zip <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="vendorPincode"
                    type="text"
                    value={vendorAddressData.pincodeZip}
                    onChange={(e) => handleAddressFieldChange("pincodeZip", e.target.value)}
                    placeholder="Enter pincode/zip"
                    className={`pl-12 h-12 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorAddress && !vendorAddressData.pincodeZip
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-gray-200"
                    }`}
                  />
                  {autofillLoading && (
                    <Loader2 className="absolute right-4 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
                  )}
                </div>
              </div>

              {/* Street (auto-filled) */}
              <div className="space-y-2">
                <Label
                  htmlFor="vendorStreet"
                  className="text-sm font-semibold text-gray-700"
                >
                  Street <span className="text-red-500">*</span>
                  {addressData?.street && (
                    <span className="ml-2 text-xs text-green-600 font-normal">(Auto-filled)</span>
                  )}
                </Label>
                <Input
                  id="vendorStreet"
                  type="text"
                  value={vendorAddressData.street}
                  onChange={(e) => handleAddressFieldChange("street", e.target.value)}
                  placeholder="Street name"
                  className={`h-12 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !vendorAddressData.street
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* State/Province (auto-filled) */}
              <div className="space-y-2">
                <Label
                  htmlFor="vendorState"
                  className="text-sm font-semibold text-gray-700"
                >
                  State/Province <span className="text-red-500">*</span>
                  {addressData?.state && (
                    <span className="ml-2 text-xs text-green-600 font-normal">(Auto-filled)</span>
                  )}
                </Label>
                <Input
                  id="vendorState"
                  type="text"
                  value={vendorAddressData.stateProvince}
                  onChange={(e) => handleAddressFieldChange("stateProvince", e.target.value)}
                  placeholder="State or Province"
                  className={`h-12 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !vendorAddressData.stateProvince
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* Address Line 1 */}
              <div className="space-y-2 md:col-span-2">
                <Label
                  htmlFor="vendorAddressLine1"
                  className="text-sm font-semibold text-gray-700"
                >
                  Address Line 1 <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="vendorAddressLine1"
                  value={vendorAddressData.addressLine1}
                  onChange={(e) => handleAddressFieldChange("addressLine1", e.target.value)}
                  placeholder="Building name, floor, apartment number, etc."
                  rows={2}
                  className={`resize-none border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !vendorAddressData.addressLine1
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* Landmark (Optional) */}
              <div className="space-y-2 md:col-span-2">
                <Label
                  htmlFor="vendorLandmark"
                  className="text-sm font-semibold text-gray-700"
                >
                  Landmark{" "}
                  <span className="text-gray-400 font-normal">(Optional)</span>
                </Label>
                <Textarea
                  id="vendorLandmark"
                  value={vendorAddressData.landmark}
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
        <div className="space-y-2">
          <Label
            htmlFor="quoteNotes"
            className="text-sm font-semibold text-gray-700"
          >
            Quote Notes{" "}
            <span className="text-gray-400 font-normal">(Optional)</span>
          </Label>
          <Textarea
            id="quoteNotes"
            value={quoteNotes}
            onChange={(e) => {
              setQuoteNotes(e.target.value);
              if (errors.notes) {
                setErrors({ ...errors, notes: undefined });
              }
            }}
            placeholder="Add any additional notes, terms, or conditions for this quote..."
            rows={5}
            className={`resize-none border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
              errors.notes
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "border-gray-200"
            }`}
          />
          <div className="flex items-center justify-between">
            {errors.notes ? (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.notes}</AlertDescription>
              </Alert>
            ) : (
              <div></div>
            )}
            <div className="text-xs text-muted-foreground">
              {quoteNotes.length}/1000 characters
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 mt-8 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1 h-12 text-base font-semibold hover:bg-gray-50 transition-all duration-200 border-2"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={
              isLoading ||
              !quotedPrice.trim() ||
              !quoteValidUntil.trim() ||
              (shippingRequired && (!vendorName.trim() || !isVendorAddressComplete()))
            }
            className="flex-1 h-12 text-base font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Sending Quote...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                <span>Send Quote</span>
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
