"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertCircle, FileText } from "lucide-react";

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
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3">
      <div className="flex items-center gap-2 mb-2">
        <FileText className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">
          Notes for {countryName}
        </span>
      </div>

      <Textarea
        id={`quoteNotes-${countryCode}`}
        value={quoteData.quoteNotes}
        onChange={(e) => {
          onQuoteDataChange({ quoteNotes: e.target.value });
          if (errors.notes) {
            onErrorsChange({ ...errors, notes: undefined });
          }
        }}
        placeholder="Add any additional notes for this country (optional)..."
        rows={2}
        className={`resize-none text-sm border focus:border-primary focus:ring-1 focus:ring-primary/20 ${
          errors.notes ? "border-red-500" : "border-gray-200"
        }`}
      />
      <div className="flex items-center justify-between mt-1">
        {errors.notes && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {errors.notes}
          </p>
        )}
        <div className="text-xs text-muted-foreground ml-auto">
          {quoteData.quoteNotes.length}/1000
        </div>
      </div>
    </div>
  );
}
