"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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

interface ModalQuoteFormProps {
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
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  isLoading: boolean;
}

export function ModalQuoteForm({
  request: _request,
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
  onClose,
  isLoading,
}: ModalQuoteFormProps) {
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const dateInputRef = useRef<HTMLInputElement>(null);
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
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b pb-1">
        <DollarSign className="size-5" />
        <span className="text-lg font-semibold">Provide Quote</span>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          {/* Price Input */}
          <div className="space-y-3">
            <Label htmlFor="quotedPrice" className="text-base font-semibold">
              Quote Price (USD) <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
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
                className={`pl-11 h-12 text-lg font-medium ${
                  errors.price ? "border-red-500 focus:border-red-500" : ""
                }`}
                required
              />
            </div>
            {errors.price && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.price}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* VAT Percentage Input */}
          <div className="space-y-3">
            <Label htmlFor="vatPercentage" className="text-base font-semibold">
              VAT Percentage (%) (Optional)
            </Label>
            <div className="relative">
              <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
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
                className={`pl-11 h-12 text-lg font-medium ${
                  errors.vat ? "border-red-500 focus:border-red-500" : ""
                }`}
              />
            </div>
            {errors.vat && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.vat}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Quote Valid Until Input */}
          <div className="space-y-3">
            <Label
              htmlFor="quoteValidUntil"
              className="text-base font-semibold"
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
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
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
                className={`pl-11 h-12 ${
                  errors.validUntil ? "border-red-500 focus:border-red-500" : ""
                }`}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </button>
            {errors.validUntil && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.validUntil}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Shipping Required Toggle */}
          <div className="space-y-3">
            <Label htmlFor="shippingRequired" className="text-base font-semibold">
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
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50">
                <Truck className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Vendor Shipping Address</h3>
                <p className="text-xs text-muted-foreground">
                  Enter the address where devices will be shipped from
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vendor Name */}
              <div className="space-y-2 md:col-span-2">
                <Label
                  htmlFor="vendorNameModal"
                  className="text-sm font-semibold text-gray-700"
                >
                  Vendor Name <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="vendorNameModal"
                    type="text"
                    value={vendorName}
                    onChange={(e) => {
                      setVendorName(e.target.value);
                      if (errors.vendorName) {
                        setErrors({ ...errors, vendorName: undefined });
                      }
                    }}
                    placeholder="Enter vendor/supplier name"
                    className={`pl-10 h-11 text-sm border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorName
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-gray-200"
                    }`}
                    required
                  />
                </div>
                {errors.vendorName && (
                  <Alert variant="destructive" className="mt-1">
                    <AlertCircle className="h-3 w-3" />
                    <AlertDescription className="text-xs">{errors.vendorName}</AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Country */}
              <div className="space-y-2">
                <Label
                  htmlFor="vendorCountryModal"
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
                    className={`h-11 w-full text-sm border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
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
                  htmlFor="vendorPincodeModal"
                  className="text-sm font-semibold text-gray-700"
                >
                  Pincode/Zip <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="vendorPincodeModal"
                    type="text"
                    value={vendorAddressData.pincodeZip}
                    onChange={(e) => handleAddressFieldChange("pincodeZip", e.target.value)}
                    placeholder="Enter pincode/zip"
                    className={`pl-10 h-11 text-sm border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                      errors.vendorAddress && !vendorAddressData.pincodeZip
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-gray-200"
                    }`}
                  />
                  {autofillLoading && (
                    <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 animate-spin text-gray-400" />
                  )}
                </div>
              </div>

              {/* Street (auto-filled) */}
              <div className="space-y-2">
                <Label
                  htmlFor="vendorStreetModal"
                  className="text-sm font-semibold text-gray-700"
                >
                  Street <span className="text-red-500">*</span>
                  {addressData?.street && (
                    <span className="ml-1 text-xs text-green-600 font-normal">(Auto-filled)</span>
                  )}
                </Label>
                <Input
                  id="vendorStreetModal"
                  type="text"
                  value={vendorAddressData.street}
                  onChange={(e) => handleAddressFieldChange("street", e.target.value)}
                  placeholder="Street name"
                  className={`h-11 text-sm border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !vendorAddressData.street
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* State/Province (auto-filled) */}
              <div className="space-y-2">
                <Label
                  htmlFor="vendorStateModal"
                  className="text-sm font-semibold text-gray-700"
                >
                  State/Province <span className="text-red-500">*</span>
                  {addressData?.state && (
                    <span className="ml-1 text-xs text-green-600 font-normal">(Auto-filled)</span>
                  )}
                </Label>
                <Input
                  id="vendorStateModal"
                  type="text"
                  value={vendorAddressData.stateProvince}
                  onChange={(e) => handleAddressFieldChange("stateProvince", e.target.value)}
                  placeholder="State or Province"
                  className={`h-11 text-sm border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !vendorAddressData.stateProvince
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* Address Line 1 */}
              <div className="space-y-2 md:col-span-2">
                <Label
                  htmlFor="vendorAddressLine1Modal"
                  className="text-sm font-semibold text-gray-700"
                >
                  Address Line 1 <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="vendorAddressLine1Modal"
                  value={vendorAddressData.addressLine1}
                  onChange={(e) => handleAddressFieldChange("addressLine1", e.target.value)}
                  placeholder="Building name, floor, apartment number, etc."
                  rows={2}
                  className={`resize-none text-sm border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress && !vendorAddressData.addressLine1
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                />
              </div>

              {/* Landmark (Optional) */}
              <div className="space-y-2 md:col-span-2">
                <Label
                  htmlFor="vendorLandmarkModal"
                  className="text-sm font-semibold text-gray-700"
                >
                  Landmark{" "}
                  <span className="text-gray-400 font-normal">(Optional)</span>
                </Label>
                <Textarea
                  id="vendorLandmarkModal"
                  value={vendorAddressData.landmark}
                  onChange={(e) => handleAddressFieldChange("landmark", e.target.value)}
                  placeholder="Landmark (e.g., near park, opposite mall)"
                  rows={2}
                  className="resize-none text-sm border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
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
        <div className="space-y-3">
          <Label htmlFor="quoteNotes" className="text-base font-semibold">
            Quote Notes (Optional)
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
            rows={4}
            className={`resize-none ${
              errors.notes ? "border-red-500 focus:border-red-500" : ""
            }`}
          />
          {errors.notes && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.notes}</AlertDescription>
            </Alert>
          )}
          <div className="text-xs text-muted-foreground">
            {quoteNotes.length}/1000 characters
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex gap-4 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 h-12 hover:bg-gray-50 transition-all duration-200"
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
            className="flex-1 h-12 bg-primary hover:bg-primary/90 transition-all duration-200 hover:shadow-lg"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending Quote...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Send Quote
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
