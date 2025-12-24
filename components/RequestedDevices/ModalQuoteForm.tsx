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
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  DollarSign,
  Loader2,
  Percent,
  Truck,
} from "lucide-react";
import { useRef } from "react";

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
  country: string;
  setCountry: (value: string) => void;
  shippingRequired: boolean;
  setShippingRequired: (value: boolean) => void;
  vendorAddress: string;
  setVendorAddress: (value: string) => void;
  errors: {
    price?: string;
    validUntil?: string;
    notes?: string;
    vat?: string;
    country?: string;
    vendorAddress?: string;
  };
  setErrors: React.Dispatch<
    React.SetStateAction<{
      price?: string;
      validUntil?: string;
      notes?: string;
      vat?: string;
      country?: string;
      vendorAddress?: string;
    }>
  >;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  isLoading: boolean;
}

export function ModalQuoteForm({
  request,
  quotedPrice,
  setQuotedPrice,
  quoteValidUntil,
  setQuoteValidUntil,
  quoteNotes,
  setQuoteNotes,
  vatPercentage,
  setVatPercentage,
  country,
  setCountry,
  shippingRequired,
  setShippingRequired,
  vendorAddress,
  setVendorAddress,
  errors,
  setErrors,
  onSubmit,
  onClose,
  isLoading,
}: ModalQuoteFormProps) {
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const dateInputRef = useRef<HTMLInputElement>(null);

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
              Shipping Required <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-3">
              <Switch
                id="shippingRequired"
                checked={shippingRequired}
                onCheckedChange={(checked) => {
                  setShippingRequired(checked);
                  if (!checked) {
                    setVendorAddress("");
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

          {/* Vendor Address Input - shown when shipping is required */}
          {shippingRequired && (
            <div className="space-y-3 md:col-span-2">
              <Label htmlFor="vendorAddress" className="text-base font-semibold">
                Vendor Address <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Truck className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Textarea
                  id="vendorAddress"
                  value={vendorAddress}
                  onChange={(e) => {
                    setVendorAddress(e.target.value);
                    if (errors.vendorAddress) {
                      setErrors({ ...errors, vendorAddress: undefined });
                    }
                  }}
                  placeholder="Enter vendor shipping address..."
                  rows={4}
                  className={`pl-11 resize-none ${
                    errors.vendorAddress
                      ? "border-red-500 focus:border-red-500"
                      : ""
                  }`}
                  required
                />
              </div>
              {errors.vendorAddress && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errors.vendorAddress}</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {request.assignmentType === "inventory" && (
            <div className="space-y-3">
              <Label htmlFor="country" className="text-base font-semibold">
                Country *
              </Label>
              <Select
                value={country}
                onValueChange={(value) => {
                  setCountry(value);
                  if (errors.country) {
                    setErrors({ ...errors, country: undefined });
                  }
                }}
                disabled={countriesLoading}
              >
                <SelectTrigger
                  className={`h-12 w-full ${
                    errors.country ? "border-red-500 focus:border-red-500" : ""
                  }`}
                >
                  <SelectValue placeholder="Select a country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((countryOption) => (
                    <SelectItem
                      key={countryOption.code}
                      value={countryOption.code}
                    >
                      {countryOption.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.country && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errors.country}</AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>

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
              (request.assignmentType === "inventory" && !country.trim()) ||
              (shippingRequired && !vendorAddress.trim())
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
