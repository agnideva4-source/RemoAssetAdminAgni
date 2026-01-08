"use client";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useCountries } from "@/lib/hooks/useCountries";
import { usePincodeCountryAutofill } from "@/lib/hooks/usePincodeAutofill";
import {
  AlertCircle,
  Building2,
  DollarSign,
  Loader2,
  Truck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface VendorAddressData {
  country: string;
  pincodeZip: string;
  street: string;
  stateProvince: string;
  addressLine1: string;
  landmark: string;
}

export interface DeviceQuoteData {
  deviceId: string;
  deviceName: string;
  quantity: number;
  pricePerUnit: string;
  vatPercentage: string;
  shippingRequired: boolean;
  vendorName: string;
  vendorAddressData: VendorAddressData;
}

export interface DeviceQuoteErrors {
  pricePerUnit?: string;
  vat?: string;
  vendorName?: string;
  vendorAddress?: string;
}

interface DeviceQuoteFormProps {
  deviceId: string;
  deviceName: string;
  quantity: number;
  quoteData: DeviceQuoteData;
  errors: DeviceQuoteErrors;
  onQuoteDataChange: (data: Partial<DeviceQuoteData>) => void;
  onErrorsChange: (errors: DeviceQuoteErrors) => void;
}

export function DeviceQuoteForm({
  deviceId,
  deviceName: _deviceName,
  quantity,
  quoteData,
  errors,
  onQuoteDataChange,
  onErrorsChange,
}: DeviceQuoteFormProps) {
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const {
    addressData,
    isLoading: autofillLoading,
    handlePincodeChange,
    handleCountryChange,
  } = usePincodeCountryAutofill();
  const [isShippingOpen, setIsShippingOpen] = useState(false);

  const lastAppliedAddressIdRef = useRef<string | null>(null);
  const onQuoteDataChangeRef = useRef(onQuoteDataChange);
  onQuoteDataChangeRef.current = onQuoteDataChange;
  const vendorAddressDataRef = useRef(quoteData.vendorAddressData);
  vendorAddressDataRef.current = quoteData.vendorAddressData;

  const pricePerUnit = parseFloat(quoteData.pricePerUnit) || 0;
  const totalPrice = pricePerUnit * quantity;

  useEffect(() => {
    const addressId = addressData
      ? `${addressData.street || ""}-${addressData.state || ""}`
      : null;

    if (
      addressData &&
      !autofillLoading &&
      addressId &&
      lastAppliedAddressIdRef.current !== addressId
    ) {
      lastAppliedAddressIdRef.current = addressId;

      const updates: Partial<VendorAddressData> = {};
      if (addressData.street) {
        updates.street = addressData.street;
      }
      if (addressData.state) {
        updates.stateProvince = addressData.state;
      }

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

  const isAddressComplete = quoteData.vendorAddressData.country && 
    quoteData.vendorAddressData.pincodeZip && 
    quoteData.vendorAddressData.street &&
    quoteData.vendorAddressData.stateProvince &&
    quoteData.vendorAddressData.addressLine1;

  const hasShippingError = errors.vendorAddress || errors.vendorName;

  return (
    <div className="space-y-2">
      {/* Main Quote Row */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Price Section */}
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
            <Input
              id={`pricePerUnit-${deviceId}`}
              type="number"
              step="0.01"
              min="0"
              value={quoteData.pricePerUnit}
              onChange={(e) => {
                onQuoteDataChange({ pricePerUnit: e.target.value });
                if (errors.pricePerUnit) {
                  onErrorsChange({ ...errors, pricePerUnit: undefined });
                }
              }}
              placeholder="Price"
              className={`w-24 pl-6 h-8 text-sm font-medium border focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                errors.pricePerUnit ? "border-red-500" : "border-gray-200"
              }`}
            />
          </div>
          {errors.pricePerUnit && (
            <span className="text-red-500" title={errors.pricePerUnit}>
              <AlertCircle className="h-3.5 w-3.5" />
            </span>
          )}
        </div>

        {/* Separator */}
        <div className="h-6 w-px bg-gray-300" />

        {/* Tax/VAT Section */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-600 font-medium">Tax/VAT</span>
          <Input
            id={`vatPercentage-${deviceId}`}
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
            className={`w-16 h-8 text-sm text-center border focus:border-primary focus:ring-1 focus:ring-primary/20 ${
              errors.vat ? "border-red-500" : "border-gray-200"
            }`}
          />
          <span className="text-xs text-gray-500">%</span>
          {errors.vat && (
            <span className="text-red-500" title={errors.vat}>
              <AlertCircle className="h-3.5 w-3.5" />
            </span>
          )}
        </div>

        {/* Separator */}
        <div className="h-6 w-px bg-gray-300" />

        {/* Shipping Section */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-gray-200 bg-gray-50">
          <Truck className="h-3 w-3 text-gray-500" />
          <span className="text-xs text-gray-600 font-medium">Shipment</span>
          <Switch
            checked={quoteData.shippingRequired}
            onCheckedChange={(checked) => {
              onQuoteDataChange({ shippingRequired: checked });
              if (!checked) {
                setIsShippingOpen(false);
                onQuoteDataChange({
                  vendorName: "",
                  vendorAddressData: {
                    country: "",
                    pincodeZip: "",
                    street: "",
                    stateProvince: "",
                    addressLine1: "",
                    landmark: "",
                  },
                });
                if (errors.vendorAddress || errors.vendorName) {
                  onErrorsChange({ ...errors, vendorAddress: undefined, vendorName: undefined });
                }
              } else {
                setIsShippingOpen(true);
              }
            }}
            className="scale-75"
          />
          {quoteData.shippingRequired && (
            <span 
              className={`w-2 h-2 rounded-full ${isAddressComplete ? 'bg-green-500' : hasShippingError ? 'bg-red-500' : 'bg-orange-400'}`}
            />
          )}
        </div>

        {/* Separator */}
        <div className="h-6 w-px bg-gray-300" />

        {/* Total Display */}
        <div className="text-right ml-auto pl-2">
          <p className="text-[10px] text-gray-400 uppercase">Total</p>
          <p className="text-sm font-bold text-primary">
            ${totalPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Shipping Address Collapsible */}
      {quoteData.shippingRequired && (
        <Collapsible open={isShippingOpen} onOpenChange={setIsShippingOpen}>
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs ${
                hasShippingError 
                  ? 'bg-red-50 text-red-700 border border-red-200' 
                  : isAddressComplete 
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-orange-50 text-orange-700 border border-orange-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3 w-3" />
                {isAddressComplete 
                  ? `${quoteData.vendorName} - ${quoteData.vendorAddressData.street}`
                  : hasShippingError 
                    ? 'Complete vendor address (required)'
                    : 'Add vendor address'
                }
              </span>
              {isShippingOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <div className="mt-2 p-2 bg-gray-50 rounded border space-y-2">
              <Input
                type="text"
                value={quoteData.vendorName}
                onChange={(e) => {
                  onQuoteDataChange({ vendorName: e.target.value });
                  if (errors.vendorName) {
                    onErrorsChange({ ...errors, vendorName: undefined });
                  }
                }}
                placeholder="Vendor name *"
                className={`h-8 text-sm ${errors.vendorName ? "border-red-500" : ""}`}
              />

              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={quoteData.vendorAddressData.country}
                  onValueChange={(value) => handleAddressFieldChange("country", value)}
                  disabled={countriesLoading}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Country *" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="relative">
                  <Input
                    type="text"
                    value={quoteData.vendorAddressData.pincodeZip}
                    onChange={(e) => handleAddressFieldChange("pincodeZip", e.target.value)}
                    placeholder="Pincode *"
                    className="h-8 text-xs"
                  />
                  {autofillLoading && (
                    <Loader2 className="absolute right-2 top-1/2 transform -translate-y-1/2 h-3 w-3 animate-spin text-gray-400" />
                  )}
                </div>

                <Input
                  type="text"
                  value={quoteData.vendorAddressData.street}
                  onChange={(e) => handleAddressFieldChange("street", e.target.value)}
                  placeholder="Street *"
                  className="h-8 text-xs"
                />

                <Input
                  type="text"
                  value={quoteData.vendorAddressData.stateProvince}
                  onChange={(e) => handleAddressFieldChange("stateProvince", e.target.value)}
                  placeholder="State *"
                  className="h-8 text-xs"
                />
              </div>

              <Input
                type="text"
                value={quoteData.vendorAddressData.addressLine1}
                onChange={(e) => handleAddressFieldChange("addressLine1", e.target.value)}
                placeholder="Address line *"
                className="h-8 text-xs"
              />

              <Input
                type="text"
                value={quoteData.vendorAddressData.landmark}
                onChange={(e) => handleAddressFieldChange("landmark", e.target.value)}
                placeholder="Landmark (optional)"
                className="h-8 text-xs"
              />

              {(errors.vendorAddress || errors.vendorName) && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.vendorName || errors.vendorAddress}
                </p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
