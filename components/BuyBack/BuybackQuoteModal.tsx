import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  DollarSign,
  FileText,
  Image as ImageIcon,
  Loader2,
  Package,
  Smartphone,
  User,
  ZoomIn,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BuybackRequestWithOrg } from "@/lib/interface/buyback";
import StatusWorkflow from "./StatusWorkflow";

interface BuybackQuoteModalProps {
  request: BuybackRequestWithOrg;
  onSendQuote: (quoteData: {
    quoteId: string;
    priceType: "fixed" | "range";
    quotedMinPrice: number;
    quotedMaxPrice: number;
    quoteNotes?: string;
    quoteValidUntil?: string;
    pickupDetails?: string;
  }) => void;
  onClose: () => void;
  isLoading?: boolean;
}

export default function BuybackQuoteModal({
  request,
  onSendQuote,
  onClose,
  isLoading = false,
}: BuybackQuoteModalProps) {
  const [priceType, setPriceType] = useState<"fixed" | "range">("range");
  const [quotedMinPrice, setQuotedMinPrice] = useState("");
  const [quotedMaxPrice, setQuotedMaxPrice] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [quoteValidUntil, setQuoteValidUntil] = useState("");
  const [pickupDetails, setPickupDetails] = useState("");
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null
  );
  const [errors, setErrors] = useState<{
    minPrice?: string;
    maxPrice?: string;
    notes?: string;
    validUntil?: string;
  }>({});

  const validateForm = () => {
    const newErrors: {
      minPrice?: string;
      maxPrice?: string;
      notes?: string;
      validUntil?: string;
    } = {};

    const minPrice = parseFloat(quotedMinPrice);
    const maxPrice = parseFloat(quotedMaxPrice);

    if (priceType === "fixed") {
      // For fixed price, only validate the single price field
      if (!quotedMinPrice.trim()) {
        newErrors.minPrice = "Price is required";
      } else if (Number.isNaN(minPrice) || minPrice < 0) {
        newErrors.minPrice = "Please enter a valid price";
      } else if (minPrice > 1000000) {
        newErrors.minPrice = "Price seems too high. Please verify.";
      }
    } else {
      // For range price, validate both min and max
      if (!quotedMinPrice.trim()) {
        newErrors.minPrice = "Minimum price is required";
      } else if (Number.isNaN(minPrice) || minPrice < 0) {
        newErrors.minPrice = "Please enter a valid minimum price";
      } else if (minPrice > 1000000) {
        newErrors.minPrice = "Price seems too high. Please verify.";
      }

      if (!quotedMaxPrice.trim()) {
        newErrors.maxPrice = "Maximum price is required";
      } else if (Number.isNaN(maxPrice) || maxPrice <= 0) {
        newErrors.maxPrice =
          "Please enter a valid maximum price greater than 0";
      } else if (maxPrice > 1000000) {
        newErrors.maxPrice = "Price seems too high. Please verify.";
      } else if (!Number.isNaN(minPrice) && maxPrice < minPrice) {
        newErrors.maxPrice =
          "Maximum price must be greater than or equal to minimum price";
      }
    }

    if (quoteNotes.length > 1000) {
      newErrors.notes = "Notes must be less than 1000 characters";
    }

    if (quoteValidUntil) {
      const validUntilDate = new Date(quoteValidUntil);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (validUntilDate < today) {
        newErrors.validUntil = "Valid until date must be in the future";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const minPrice = parseFloat(quotedMinPrice);
    // For fixed price, max equals min; for range, use the maxPrice field
    const maxPrice =
      priceType === "fixed" ? minPrice : parseFloat(quotedMaxPrice);
    onSendQuote({
      quoteId: request.id,
      priceType,
      quotedMinPrice: minPrice,
      quotedMaxPrice: maxPrice,
      quoteNotes: quoteNotes.trim() || undefined,
      quoteValidUntil: quoteValidUntil
        ? new Date(quoteValidUntil).toISOString()
        : undefined,
      pickupDetails: pickupDetails.trim() || undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="p-2 rounded-xl bg-primary/20 border border-primary/30">
          <DollarSign className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Provide Buyback Quote</h2>
          <p className="text-sm text-muted-foreground">
            Provide a price quote for this buyback request
          </p>
        </div>
      </div>

      {/* Status Workflow */}
      <div className="p-6 bg-white rounded-xl border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">
          Buyback Process
        </h3>
        <StatusWorkflow request={request} />
      </div>

      {/* Enhanced Request Overview */}
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-6 p-6 bg-linear-to-r from-gray-50 to-white rounded-xl border border-gray-100">
          <div className="flex items-start gap-4 flex-1">
            {/* Device Icon */}
            <div className="w-20 h-20 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Smartphone className="h-10 w-10 text-primary" />
            </div>

            {/* Device Information */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-bold text-xl text-gray-900 truncate">
                  {request.brand} {request.modelName}
                </h3>
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    request.overallCondition === "excellent"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : request.overallCondition === "good"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : request.overallCondition === "fair"
                      ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {request.overallCondition}
                </Badge>
              </div>
              <p className="text-muted-foreground mb-3">{request.deviceType}</p>
              {(request.processor || request.ram || request.storage) && (
                <div className="text-sm text-muted-foreground bg-gray-100 px-3 py-2 rounded-lg border">
                  {[request.processor, request.ram, request.storage]
                    .filter(Boolean)
                    .join(" • ")}
                </div>
              )}
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex flex-col items-end gap-2">
            <Badge
              variant="secondary"
              className="capitalize font-medium px-3 py-1 bg-gray-100 text-gray-700"
            >
              {request.status.replace(/_/g, " ")}
            </Badge>
            <div className="text-xs text-muted-foreground">
              ID: {request.id.slice(0, 8)}...
            </div>
          </div>
        </div>

        {/* Enhanced Request Information */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-all duration-200">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium text-muted-foreground">
                Organization
              </span>
            </div>
            <div className="font-semibold text-sm">
              {request.organizationName}
            </div>
          </div>

          {request.requestedByName && (
            <div className="p-4 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-all duration-200">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground">
                  Requested By
                </span>
              </div>
              <div className="font-semibold text-sm">
                {request.requestedByName}
              </div>
            </div>
          )}

          <div className="p-4 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-all duration-200">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium text-muted-foreground">
                Requested On
              </span>
            </div>
            <div className="font-semibold text-sm">
              {new Date(request.createdAt || "").toLocaleDateString()}
            </div>
          </div>

          <div className="p-4 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-all duration-200">
            <div className="flex items-center gap-2 mb-2">
              <Package className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium text-muted-foreground">
                Condition
              </span>
            </div>
            <div className="font-semibold text-sm capitalize">
              {request.overallCondition}
            </div>
          </div>
        </div>

        {/* Device Photos Gallery */}
        {request.devicePhotos && request.devicePhotos.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              <span className="text-lg font-semibold text-gray-900">
                Device Photos ({request.devicePhotos.length})
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {request.devicePhotos.map((photo, index) => (
                <button
                  key={photo}
                  type="button"
                  onClick={() => setSelectedPhotoIndex(index)}
                  className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 hover:border-primary transition-all group cursor-pointer"
                >
                  <Image
                    src={photo}
                    alt={`Device ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ZoomIn className="h-8 w-8 text-white" />
                  </div>
                </button>
              ))}
            </div>

            {/* Full-size photo viewer */}
            {selectedPhotoIndex !== null && (
              <button
                type="button"
                className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
                onClick={() => setSelectedPhotoIndex(null)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSelectedPhotoIndex(null);
                }}
                aria-label="Close photo viewer"
              >
                <button
                  type="button"
                  className="absolute top-4 right-4 text-white hover:text-gray-300 text-xl font-bold"
                  onClick={() => setSelectedPhotoIndex(null)}
                >
                  ✕
                </button>
                <div className="relative w-full h-full">
                  <Image
                    src={request.devicePhotos[selectedPhotoIndex]}
                    alt={`Device ${selectedPhotoIndex + 1}`}
                    fill
                    className="object-contain"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                  {request.devicePhotos.map((photo, index) => (
                    <button
                      key={photo}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPhotoIndex(index);
                      }}
                      className={`w-2 h-2 rounded-full ${
                        index === selectedPhotoIndex
                          ? "bg-white"
                          : "bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </button>
            )}
          </div>
        )}

        {/* Device Details */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <span className="text-lg font-semibold text-gray-900">
              Device Details
            </span>
          </div>

          <div className="grid gap-3">
            {request.serialNumber && (
              <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-xl">
                <span className="text-sm font-medium text-gray-700">
                  Serial Number:
                </span>
                <span className="text-sm font-semibold text-gray-900 font-mono">
                  {request.serialNumber.length > 30
                    ? `${request.serialNumber.slice(0, 30)}...`
                    : request.serialNumber}
                </span>
              </div>
            )}
            {request.reason && (
              <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-xl">
                <span className="text-sm font-medium text-blue-700">
                  Reason:
                </span>
                <span className="text-sm font-semibold text-blue-900">
                  {request.reason}
                </span>
              </div>
            )}
            {request.preferredBuybackMethod && (
              <div className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-xl">
                <span className="text-sm font-medium text-purple-700">
                  Buyback Method:
                </span>
                <span className="text-sm font-semibold text-purple-900">
                  {request.preferredBuybackMethod}
                </span>
              </div>
            )}
            {request.batteryHealth &&
              request.batteryHealth !== "not_applicable" && (
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-xl">
                  <span className="text-sm font-medium text-green-700">
                    Battery Health:
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      request.batteryHealth === "excellent"
                        ? "bg-green-100 text-green-800 border-green-300"
                        : request.batteryHealth === "good"
                        ? "bg-blue-100 text-blue-800 border-blue-300"
                        : request.batteryHealth === "fair"
                        ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                        : "bg-red-100 text-red-800 border-red-300"
                    }`}
                  >
                    {request.batteryHealth}
                  </Badge>
                </div>
              )}
            {request.isFullyFunctional && (
              <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-xl">
                <span className="text-sm font-medium text-green-700">
                  Functionality:
                </span>
                <Badge
                  variant="outline"
                  className="text-xs bg-green-100 text-green-800 border-green-300"
                >
                  ✓ Fully Functional
                </Badge>
              </div>
            )}
            {request.waterDamage !== undefined && (
              <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-xl">
                <span className="text-sm font-medium text-gray-700">
                  Water Damage:
                </span>
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    request.waterDamage
                      ? "bg-red-100 text-red-800 border-red-300"
                      : "bg-green-100 text-green-800 border-green-300"
                  }`}
                >
                  {request.waterDamage ? "Yes" : "No"}
                </Badge>
              </div>
            )}
            {request.physicalDamage && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl">
                <span className="text-sm font-medium text-orange-700 block mb-1">
                  Physical Damage:
                </span>
                <span className="text-sm text-orange-900">
                  {request.physicalDamage}
                </span>
              </div>
            )}
            {request.knownIssues && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                <span className="text-sm font-medium text-red-700 block mb-1">
                  Known Issues:
                </span>
                <span className="text-sm text-red-900">
                  {request.knownIssues}
                </span>
              </div>
            )}
            {request.missingAccessories &&
              request.missingAccessories.length > 0 && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                  <span className="text-sm font-medium text-yellow-700 block mb-1">
                    Missing Accessories:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {request.missingAccessories.map((item) => (
                      <Badge
                        key={item}
                        variant="outline"
                        className="text-xs bg-yellow-100 text-yellow-800 border-yellow-300"
                      >
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* Additional Notes */}
        {request.additionalNotes && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <span className="text-lg font-semibold text-gray-900">
                Additional Notes
              </span>
            </div>
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
              <p className="text-yellow-800">{request.additionalNotes}</p>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Quote Form */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b">
          <div className="p-2 rounded-lg bg-green-50 border border-green-200">
            <DollarSign className="h-5 w-5 text-green-600" />
          </div>
          <span className="text-lg font-semibold text-gray-900">
            Provide Quote
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Price Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Price Type *</Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="priceType"
                  value="fixed"
                  checked={priceType === "fixed"}
                  onChange={() => {
                    setPriceType("fixed");
                    // Clear max price when switching to fixed
                    setQuotedMaxPrice("");
                    setErrors({ ...errors, maxPrice: undefined });
                  }}
                  className="w-4 h-4 text-primary accent-primary"
                />
                <span className="text-sm font-medium text-gray-700">
                  Fixed Price
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="priceType"
                  value="range"
                  checked={priceType === "range"}
                  onChange={() => setPriceType("range")}
                  className="w-4 h-4 text-primary accent-primary"
                />
                <span className="text-sm font-medium text-gray-700">
                  Price Range
                </span>
              </label>
            </div>
          </div>

          {/* Price Input */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              {priceType === "fixed"
                ? "Quoted Price (USD) *"
                : "Quoted Price Range (USD) *"}
            </Label>

            {priceType === "fixed" ? (
              /* Fixed Price Input */
              <div className="space-y-2">
                <div className="relative max-w-xs">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="quotedPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={quotedMinPrice}
                    onChange={(e) => {
                      setQuotedMinPrice(e.target.value);
                      if (errors.minPrice) {
                        setErrors({ ...errors, minPrice: undefined });
                      }
                    }}
                    placeholder="Enter fixed price"
                    className={`pl-11 h-12 text-lg font-medium ${
                      errors.minPrice
                        ? "border-red-500 focus:border-red-500"
                        : ""
                    }`}
                    required
                  />
                </div>
                {errors.minPrice && (
                  <div className="flex items-center gap-2 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    {errors.minPrice}
                  </div>
                )}
              </div>
            ) : (
              /* Price Range Input */
              <div className="grid grid-cols-2 gap-4">
                {/* Min Price */}
                <div className="space-y-2">
                  <Label
                    htmlFor="quotedMinPrice"
                    className="text-sm text-gray-600"
                  >
                    Minimum
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="quotedMinPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={quotedMinPrice}
                      onChange={(e) => {
                        setQuotedMinPrice(e.target.value);
                        if (errors.minPrice) {
                          setErrors({ ...errors, minPrice: undefined });
                        }
                      }}
                      placeholder="0.00"
                      className={`pl-11 h-12 text-lg font-medium ${
                        errors.minPrice
                          ? "border-red-500 focus:border-red-500"
                          : ""
                      }`}
                      required
                    />
                  </div>
                  {errors.minPrice && (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      {errors.minPrice}
                    </div>
                  )}
                </div>

                {/* Max Price */}
                <div className="space-y-2">
                  <Label
                    htmlFor="quotedMaxPrice"
                    className="text-sm text-gray-600"
                  >
                    Maximum
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="quotedMaxPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={quotedMaxPrice}
                      onChange={(e) => {
                        setQuotedMaxPrice(e.target.value);
                        if (errors.maxPrice) {
                          setErrors({ ...errors, maxPrice: undefined });
                        }
                      }}
                      placeholder="0.00"
                      className={`pl-11 h-12 text-lg font-medium ${
                        errors.maxPrice
                          ? "border-red-500 focus:border-red-500"
                          : ""
                      }`}
                      required
                    />
                  </div>
                  {errors.maxPrice && (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      {errors.maxPrice}
                    </div>
                  )}
                </div>
              </div>
            )}
            <div className="text-xs text-muted-foreground">
              {priceType === "fixed"
                ? "Enter the fixed buyback price for this device"
                : "Enter the buyback price range for this device (e.g., $200 - $250)"}
            </div>
          </div>

          {/* Valid Until Date */}
          <div className="space-y-3">
            <Label
              htmlFor="quoteValidUntil"
              className="text-base font-semibold"
            >
              Quote Valid Until (Optional)
            </Label>
            <Input
              id="quoteValidUntil"
              type="date"
              value={quoteValidUntil}
              onChange={(e) => {
                setQuoteValidUntil(e.target.value);
                if (errors.validUntil) {
                  setErrors({ ...errors, validUntil: undefined });
                }
              }}
              className={`h-12 ${
                errors.validUntil ? "border-red-500 focus:border-red-500" : ""
              }`}
              min={new Date().toISOString().split("T")[0]}
            />
            {errors.validUntil && (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle className="h-4 w-4" />
                {errors.validUntil}
              </div>
            )}
            <div className="text-xs text-muted-foreground">
              Set an expiration date for this quote
            </div>
          </div>

          {/* Pickup Details */}
          <div className="space-y-3">
            <Label htmlFor="pickupDetails" className="text-base font-semibold">
              Pickup Details (Optional)
            </Label>
            <Textarea
              id="pickupDetails"
              value={pickupDetails}
              onChange={(e) => setPickupDetails(e.target.value)}
              placeholder="e.g., Pickup within 3-5 business days after acceptance..."
              rows={3}
              className="resize-none"
            />
            <div className="text-xs text-muted-foreground">
              Provide information about when and how the device will be picked
              up
            </div>
          </div>

          {/* Quote Notes */}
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
                !quotedMinPrice.trim() ||
                (priceType === "range" && !quotedMaxPrice.trim())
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
