import { useDevices } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { DollarSign } from "lucide-react";
import { useState } from "react";
import { ModalRequestOverview } from "./ModalRequestOverview";
import { ModalQuoteForm, type VendorAddressData } from "./ModalQuoteForm";

interface QuoteModalProps {
  request: DeviceRequestWithUser;
  onSendQuote: (quoteData: {
    requestId: string;
    quotedPrice: number;
    quoteValidUntil?: string;
    quoteNotes?: string;
    vatPercentage?: number;
    country?: string;
    shippingAddress?: string;
    vendorName?: string;
    request?: DeviceRequestWithUser;
  }) => void;
  onClose: () => void;
  isLoading?: boolean;
}

export default function QuoteModal({
  request,
  onSendQuote,
  onClose,
  isLoading = false,
}: QuoteModalProps) {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const price = parseFloat(quotedPrice);
    const vat = vatPercentage.trim() ? parseFloat(vatPercentage) : 0; // Default to 0 if not provided

    // Build the full address string
    const fullAddress = shippingRequired
      ? buildFullAddress(vendorAddressData)
      : "free shipping";

    onSendQuote({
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
      request: request, // Pass full request data for email
    });

    // Dialog will be closed by parent component after successful quote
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="p-2 rounded-xl bg-primary/20 border border-primary/30">
          <DollarSign className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Quote Request</h2>
          <p className="text-sm text-muted-foreground">
            Provide a price quote for this device request
          </p>
        </div>
      </div>

      {/* Enhanced Request Overview */}
      <ModalRequestOverview
        request={request}
        devicesById={devicesById}
        deviceInfo={deviceInfo}
      />

      {/* Enhanced Quote Form */}
      <ModalQuoteForm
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
        onClose={onClose}
        isLoading={isLoading}
      />
    </div>
  );
}
