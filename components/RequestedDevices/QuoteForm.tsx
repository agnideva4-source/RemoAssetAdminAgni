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
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export function QuoteForm({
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
  onCancel,
  isLoading,
}: QuoteFormProps) {
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const dateInputRef = useRef<HTMLInputElement>(null);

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
            <div className="space-y-2 md:col-span-2">
              <Label
                htmlFor="vendorAddress"
                className="text-sm font-semibold text-gray-700"
              >
                Vendor Address <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Truck className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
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
                  className={`pl-12 resize-none border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.vendorAddress
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                  required
                />
              </div>
              {errors.vendorAddress && (
                <Alert variant="destructive" className="mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errors.vendorAddress}</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {request.assignmentType === "inventory" && (
            <div className="space-y-2">
              <Label
                htmlFor="country"
                className="text-sm font-semibold text-gray-700"
              >
                Country <span className="text-red-500">*</span>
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
                  className={`h-12 w-full border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    errors.country
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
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
                <Alert variant="destructive" className="mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errors.country}</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Notes Input */}
          <div className="space-y-2 md:col-span-2">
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
              (request.assignmentType === "inventory" && !country.trim()) ||
              (shippingRequired && !vendorAddress.trim())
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
