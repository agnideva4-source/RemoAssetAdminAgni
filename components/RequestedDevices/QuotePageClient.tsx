"use client";

import { Button } from "@/components/ui/button";
import { useDevices } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import { useSendQuote } from "@/lib/hooks/useDeviceRequests";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { ArrowLeft, DollarSign } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RequestOverview } from "./RequestOverview";
import { QuoteForm, type VendorAddressData } from "./QuoteForm";

interface QuotePageClientProps {
  request: DeviceRequestWithUser;
}

export default function QuotePageClient({ request }: QuotePageClientProps) {
  const router = useRouter();
  const [quotedPrice, setQuotedPrice] = useState("");
  const [quoteValidUntil, setQuoteValidUntil] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [vatPercentage, setVatPercentage] = useState("0");
  const [vendorName, setVendorName] = useState("");
  const [shippingRequired, setShippingRequired] = useState<boolean>(false);
  const [vendorAddressData, setVendorAddressData] = useState<VendorAddressData>({
    country: "",
    pincodeZip: "",
    street: "",
    stateProvince: "",
    addressLine1: "",
    landmark: "",
  });
  const [errors, setErrors] = useState<{
    price?: string;
    validUntil?: string;
    notes?: string;
    vat?: string;
    vendorName?: string;
    vendorAddress?: string;
  }>({});

  const { data: allDevices } = useDevices();
  const { data: countries = [] } = useCountries();
  const sendQuote = useSendQuote();

  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  // Build full address string from address data
  const buildFullAddress = (addressData: VendorAddressData): string => {
    const countryName = countries.find((c) => c.code === addressData.country)?.name || addressData.country;
    
    const parts = [
      vendorName.trim() ? `Vendor: ${vendorName.trim()}` : null,
      addressData.addressLine1,
      addressData.street,
      addressData.stateProvince,
      addressData.pincodeZip,
      countryName,
    ].filter((part) => part && part.trim() !== "");

    if (addressData.landmark && addressData.landmark.trim()) {
      parts.push(`Landmark: ${addressData.landmark}`);
    }

    return parts.join(", ");
  };

  // Check if vendor address is complete
  const isVendorAddressComplete = (): boolean => {
    return (
      vendorAddressData.country.trim() !== "" &&
      vendorAddressData.pincodeZip.trim() !== "" &&
      vendorAddressData.street.trim() !== "" &&
      vendorAddressData.stateProvince.trim() !== "" &&
      vendorAddressData.addressLine1.trim() !== ""
    );
  };

  const validateForm = () => {
    const newErrors: {
      price?: string;
      validUntil?: string;
      notes?: string;
      vat?: string;
      vendorName?: string;
      vendorAddress?: string;
    } = {};

    const price = parseFloat(quotedPrice);
    if (!quotedPrice.trim()) {
      newErrors.price = "Price is required";
    } else if (Number.isNaN(price) || price <= 0) {
      newErrors.price = "Please enter a valid price greater than 0";
    } else if (price > 1000000) {
      newErrors.price = "Price seems too high. Please verify.";
    }

    if (!quoteValidUntil.trim()) {
      newErrors.validUntil = "Quote validity date is required";
    } else {
      const validUntilDate = new Date(quoteValidUntil);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (validUntilDate < today) {
        newErrors.validUntil = "Validity date must be in the future";
      }
    }

    if (quoteNotes.length > 1000) {
      newErrors.notes = "Notes must be less than 1000 characters";
    }

    // Validate VAT percentage (optional - only validate if provided)
    if (vatPercentage.trim()) {
      const vat = parseFloat(vatPercentage);
      if (Number.isNaN(vat) || vat < 0 || vat > 100) {
        newErrors.vat = "VAT must be between 0 and 100";
      }
    }

    // Validate vendor name (required when shipping is enabled)
    if (shippingRequired && !vendorName.trim()) {
      newErrors.vendorName = "Vendor name is required";
    }

    // Validate vendor address if shipping is required
    if (shippingRequired && !isVendorAddressComplete()) {
      newErrors.vendorAddress = "Please fill all required address fields";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const price = parseFloat(quotedPrice);
    const vat = vatPercentage.trim() ? parseFloat(vatPercentage) : 0;

    // Build the full address string
    const fullAddress = shippingRequired
      ? buildFullAddress(vendorAddressData)
      : "free shipping";

    try {
      await sendQuote.mutateAsync({
        requestId: request.id,
        quotedPrice: price,
        quoteValidUntil: quoteValidUntil
          ? new Date(quoteValidUntil).toISOString()
          : undefined,
        quoteNotes: quoteNotes.trim() || undefined,
        vatPercentage: vat,
        country: request.country || request.employeeCountry || undefined,
        shippingAddress: fullAddress,
        vendorName: shippingRequired && vendorName.trim() ? vendorName.trim() : undefined,
        quotedBy: "Admin",
        request: request, // Pass full request data for email
      });

      // Navigate back to requested devices page after successful quote
      router.push("/requested-devices");
    } catch (error) {
      // Error is already handled by the mutation's onError
      console.error("Failed to send quote:", error);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  // Format device information for display
  const getDeviceDisplayInfo = () => {
    if (request.custom && request.deviceType) {
      return {
        title: request.deviceType,
        subtitle: "Custom Device",
        details: request.specifications
          ? Object.entries(request.specifications)
              .map(([key, value]) => `${key}: ${value}`)
              .join(", ")
          : "",
      };
    }

    if (request.selectedDevices && request.selectedDevices.length > 0) {
      const firstDevice = request.selectedDevices[0];
      const device = devicesById.get(firstDevice.deviceId);

      if (device) {
        return {
          title: device.name,
          subtitle: `${device.brand} • ${device.processor} • ${device.ram} • ${device.diskSpace}`,
          details: `Display: ${device.displaySize}`,
          image: device.image,
          brand: device.brand,
        };
      }

      return {
        title: `Device ID: ${firstDevice.deviceId}`,
        subtitle: `Quantity: ${firstDevice.quantity}`,
        details:
          request.selectedDevices.length > 1
            ? `+ ${request.selectedDevices.length - 1} more device(s)`
            : "",
      };
    }

    return {
      title: "Device Request",
      subtitle: "No device specified",
      details: "",
    };
  };

  const deviceInfo = getDeviceDisplayInfo();
  const isLoading = sendQuote.isPending;

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header with Back Button */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="mb-6 hover:bg-gray-100 transition-colors"
            disabled={isLoading}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Requests
          </Button>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-linear-to-br from-primary/20 to-primary/10 border border-primary/30 shadow-sm">
              <DollarSign className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">
                Create Quote
              </h1>
              <p className="text-base text-muted-foreground">
                Provide a price quote for this device request
              </p>
            </div>
          </div>
        </div>

        {/* Enhanced Request Overview */}
        <RequestOverview
          request={request}
          devicesById={devicesById}
          deviceInfo={deviceInfo}
        />

        {/* Enhanced Quote Form */}
        <QuoteForm
          request={request}
          quotedPrice={quotedPrice}
          setQuotedPrice={setQuotedPrice}
          quoteValidUntil={quoteValidUntil}
          setQuoteValidUntil={setQuoteValidUntil}
          quoteNotes={quoteNotes}
          setQuoteNotes={setQuoteNotes}
          vatPercentage={vatPercentage}
          setVatPercentage={setVatPercentage}
          vendorName={vendorName}
          setVendorName={setVendorName}
          shippingRequired={shippingRequired}
          setShippingRequired={setShippingRequired}
          vendorAddressData={vendorAddressData}
          setVendorAddressData={setVendorAddressData}
          errors={errors}
          setErrors={setErrors}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
