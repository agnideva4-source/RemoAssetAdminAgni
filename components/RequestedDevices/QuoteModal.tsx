import { AssignmentTypeBadge } from "@/components/ui/AssignmentTypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { InfoCard } from "@/components/ui/InfoCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NotesSection } from "@/components/ui/NotesSection";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCountries } from "@/lib/hooks/useCountries";
import { useDevices } from "@/lib/hooks/useDevices";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  DollarSign,
  HardDrive,
  Loader2,
  Monitor,
  Package,
  Percent,
  Recycle,
  User,
} from "lucide-react";
import { useRef, useState } from "react";

interface QuoteModalProps {
  request: DeviceRequestWithUser;
  onSendQuote: (quoteData: {
    requestId: string;
    quotedPrice: number;
    quoteValidUntil?: string;
    quoteNotes?: string;
    vatPercentage?: number;
    country?: string;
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
  const [country, setCountry] = useState<string>(
    request.country || request.employeeCountry || ""
  );
  const [errors, setErrors] = useState<{
    price?: string;
    validUntil?: string;
    notes?: string;
    vat?: string;
    country?: string;
  }>({});
  const dateInputRef = useRef<HTMLInputElement>(null);

  const { data: allDevices } = useDevices();
  const { data: countries = [], isLoading: countriesLoading } = useCountries();
  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  const validateForm = () => {
    const newErrors: {
      price?: string;
      validUntil?: string;
      notes?: string;
      vat?: string;
      country?: string;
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

    // Validate country if assignmentType is inventory
    if (request.assignmentType === "inventory" && !country.trim()) {
      newErrors.country =
        "Country is required for Remoasset Inventory requests";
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
    onSendQuote({
      requestId: request.id,
      quotedPrice: price,
      quoteValidUntil: quoteValidUntil
        ? new Date(quoteValidUntil).toISOString()
        : undefined,
      quoteNotes: quoteNotes.trim() || undefined,
      vatPercentage: vat,
      country:
        request.assignmentType === "inventory"
          ? country.trim() || undefined
          : undefined,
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
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-6 p-6 bg-linear-to-r from-gray-50 to-white rounded-xl border border-gray-100">
          <div className="flex items-start gap-4 flex-1">
            {/* Enhanced Device Image */}
            <div className="relative">
              {deviceInfo.image ? (
                <Image
                  src={deviceInfo.image}
                  alt={deviceInfo.title}
                  width={80}
                  height={80}
                  className="rounded-xl object-cover shadow-lg"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Monitor className="h-10 w-10 text-primary" />
                </div>
              )}
            </div>

            {/* Device Information */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-bold text-xl text-gray-900 truncate">
                  {deviceInfo.title}
                </h3>
                {request.custom && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-orange-50 text-orange-600 border-orange-200"
                  >
                    Custom
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground mb-3 line-clamp-2">
                {deviceInfo.subtitle}
              </p>
              {deviceInfo.details && (
                <div className="text-sm text-muted-foreground bg-gray-100 px-3 py-2 rounded-lg border">
                  {deviceInfo.details}
                </div>
              )}
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex flex-col items-end gap-2">
            <Badge
              variant={request.status === "quoted" ? "default" : "secondary"}
              className={`capitalize font-medium px-3 py-1 ${
                request.status === "quoted"
                  ? "bg-primary text-primary-foreground"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {request.status}
            </Badge>
            <div className="text-xs text-muted-foreground">
              ID: {request.id}
            </div>
          </div>
        </div>

        {/* Enhanced Request Information */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <InfoCard
            icon={Building2}
            label="Organization"
            value={request.organizationName || "N/A"}
          />

          {request.requestedByName &&
            request.requestedByName !== "Employee Not Yet Assigned" && (
              <InfoCard
                icon={User}
                label="Requested By"
                value={request.requestedByName}
              />
            )}

          {request.deliveryDate && (
            <InfoCard
              icon={Calendar}
              label="Delivery Date"
              value={new Date(request.deliveryDate).toLocaleDateString()}
            />
          )}

          {request.selectedDevices && request.selectedDevices.length > 0 && (
            <InfoCard
              icon={Package}
              label="Devices"
              value={`${request.selectedDevices.length} device(s)`}
            />
          )}

          {/* Assignment Type Display */}
          {request.assignmentType && (
            <InfoCard
              icon={Package}
              label="Assignment Type"
              value={
                <AssignmentTypeBadge assignmentType={request.assignmentType} />
              }
            />
          )}

          {/* Order Type Display (Factory New / Refurbished) */}
          <InfoCard
            icon={request.orderType === "refurbished" ? Recycle : Package}
            label="Device Source"
            value={
              <Badge
                variant="outline"
                className={
                  request.orderType === "refurbished"
                    ? "bg-amber-50 text-amber-700 border-amber-200"
                    : "bg-blue-50 text-blue-700 border-blue-200"
                }
              >
                {request.orderType === "refurbished" ? (
                  <span className="flex items-center gap-1">
                    <Recycle className="h-3 w-3" />
                    Refurbished
                  </span>
                ) : (
                  "Factory New"
                )}
              </Badge>
            }
          />

          {/* Show employee country only if assignmentType is employee */}
          {request.assignmentType === "employee" && request.employeeCountry && (
            <InfoCard
              icon={Package}
              label="Employee Country"
              value={request.employeeCountry}
            />
          )}

          {/* Show office address only if assignmentType is office_location */}
          {request.assignmentType === "office_location" &&
            request.officeAddress && (
              <InfoCard
                icon={Building2}
                label="Office Address"
                value={request.officeAddress}
              />
            )}
        </div>

        {/* Enhanced Device Selection Details */}
        {request.selectedDevices && request.selectedDevices.length > 0 && (
          <div className="space-y-4">
            <SectionHeader
              icon={Package}
              title={`Quoted Devices (${request.selectedDevices.length})`}
            />
            <div className="grid gap-3 w-full">
              {request.selectedDevices.map((selectedDevice, index) => {
                const device = devicesById.get(selectedDevice.deviceId);
                return device ? (
                  <div
                    key={device.id}
                    className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-primary/30 transition-all duration-200 hover:shadow-sm"
                  >
                    <div className="relative">
                      <Image
                        src={device.image}
                        alt={device.name}
                        width={48}
                        height={48}
                        className="rounded-lg object-cover"
                      />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">
                        {device.name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {device.brand} • {device.processor} • {device.ram} •{" "}
                        {device.diskSpace}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="outline"
                        className="text-sm font-semibold"
                      >
                        Qty: {selectedDevice.quantity}
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div
                    key={`${selectedDevice.deviceId}-${index}`}
                    className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-xl"
                  >
                    <span className="font-medium">
                      Device ID: {selectedDevice.deviceId}
                    </span>
                    <Badge variant="outline" className="text-sm font-semibold">
                      Qty: {selectedDevice.quantity}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Enhanced Custom Device Specifications */}
        {request.custom &&
          request.specifications &&
          Object.keys(request.specifications).length > 0 && (
            <div className="space-y-4">
              <SectionHeader icon={HardDrive} title="Custom Specifications" />
              <div className="grid gap-3">
                {Object.entries(request.specifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-xl"
                  >
                    <span className="font-medium text-blue-700 capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}:
                    </span>
                    <span className="font-bold text-blue-900">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Enhanced Additional Notes */}
        {request.additionalNotes && (
          <NotesSection notes={request.additionalNotes} />
        )}

        {/* Enhanced Configuration Options */}
        {(request.extractWindowsHash ||
          request.enrollInAppleBusinessManager) && (
          <div className="space-y-3">
            <SectionHeader
              icon={CheckCircle}
              title="Configuration Requirements"
            />
            <div className="flex flex-wrap gap-3">
              {request.extractWindowsHash && (
                <Badge
                  variant="outline"
                  className="text-sm bg-green-50 text-green-700 border-green-200 px-3 py-2"
                >
                  ✓ Windows Hash Extraction
                </Badge>
              )}
              {request.enrollInAppleBusinessManager && (
                <Badge
                  variant="outline"
                  className="text-sm bg-blue-50 text-blue-700 border-blue-200 px-3 py-2"
                >
                  ✓ Apple Business Manager Enrollment
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Quote Form */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 border-b pb-1">
          <DollarSign className="size-5" />
          <span className="text-lg font-semibold">Provide Quote</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  {errors.price}
                </div>
              )}
            </div>

            {/* VAT Percentage Input */}
            <div className="space-y-3">
              <Label
                htmlFor="vatPercentage"
                className="text-base font-semibold"
              >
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
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  {errors.vat}
                </div>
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
                    errors.validUntil
                      ? "border-red-500 focus:border-red-500"
                      : ""
                  }`}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </button>
              {errors.validUntil && (
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  {errors.validUntil}
                </div>
              )}
            </div>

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
                    className={`h-12! w-full ${
                      errors.country
                        ? "border-red-500 focus:border-red-500"
                        : ""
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
                  <div className="flex items-center gap-2 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    {errors.country}
                  </div>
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
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle className="h-4 w-4" />
                {errors.notes}
              </div>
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
                (request.assignmentType === "inventory" && !country.trim())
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
    </div>
  );
}
