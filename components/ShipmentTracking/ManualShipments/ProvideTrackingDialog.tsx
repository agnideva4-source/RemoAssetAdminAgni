"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ManualShipmentRequest } from "@/lib/interface/manual-shipments";
import { Truck, Calendar, Link as LinkIcon, Package } from "lucide-react";

interface ProvideTrackingDialogProps {
  request: ManualShipmentRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    trackingNumber: string;
    trackingUrl: string;
    courierName: string;
    estimatedDeliveryDate: string;
    adminNotes: string;
  }) => void;
  isLoading: boolean;
}

const POPULAR_COURIERS = [
  { name: "DHL Express", trackingUrlPattern: "https://www.dhl.com/en/express/tracking.html?AWB=" },
  { name: "FedEx International", trackingUrlPattern: "https://www.fedex.com/fedextrack/?trknbr=" },
  { name: "UPS Worldwide", trackingUrlPattern: "https://www.ups.com/track?tracknum=" },
  { name: "USPS", trackingUrlPattern: "https://tools.usps.com/go/TrackConfirmAction?tLabels=" },
  { name: "Aramex", trackingUrlPattern: "https://www.aramex.com/track/results?mode=0&ShipmentNumber=" },
  { name: "TNT", trackingUrlPattern: "https://www.tnt.com/express/en_gb/site/shipping-tools/tracking.html?searchType=con&cons=" },
  { name: "Other", trackingUrlPattern: "" },
];

export default function ProvideTrackingDialog({
  request,
  open,
  onOpenChange,
  onSubmit,
  isLoading,
}: ProvideTrackingDialogProps) {
  const [formData, setFormData] = useState({
    trackingNumber: "",
    trackingUrl: "",
    courierName: "",
    estimatedDeliveryDate: "",
    adminNotes: "",
  });

  // Reset form when dialog opens with new request
  useEffect(() => {
    if (open && request) {
      // Pre-fill courier name if available from selected quote
      const courierName = request.selectedQuote?.courierName || "";
      setFormData({
        trackingNumber: "",
        trackingUrl: "",
        courierName: courierName,
        estimatedDeliveryDate: "",
        adminNotes: "",
      });
    }
  }, [open, request]);

  // Auto-generate tracking URL when courier and tracking number are entered
  useEffect(() => {
    if (formData.courierName && formData.trackingNumber) {
      const courier = POPULAR_COURIERS.find((c) => c.name === formData.courierName);
      if (courier?.trackingUrlPattern) {
        setFormData((prev) => ({
          ...prev,
          trackingUrl: courier.trackingUrlPattern + formData.trackingNumber,
        }));
      }
    }
  }, [formData.courierName, formData.trackingNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleCourierChange = (value: string) => {
    setFormData((prev) => ({ ...prev, courierName: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-200">
              <Truck className="h-5 w-5 text-blue-600" />
            </div>
            Provide Tracking Information
          </DialogTitle>
          <DialogDescription>
            Add tracking details for this shipment. The user will be notified
            automatically.
          </DialogDescription>
        </DialogHeader>

        {request && (
          <div className="p-4 border rounded-lg bg-accent/50 space-y-2">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">
                {request.deviceName || request.deviceId}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Destination: {request.destinationAddress.city},{" "}
              {request.destinationAddress.country_name}
            </p>
            {request.selectedQuote && (
              <p className="text-sm text-muted-foreground">
                Selected Courier: {request.selectedQuote.courierName} (
                {request.selectedQuote.serviceLevel})
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Courier Name */}
          <div className="space-y-2">
            <Label htmlFor="courierName">
              Courier / Shipping Company <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.courierName}
              onValueChange={handleCourierChange}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select courier..." />
              </SelectTrigger>
              <SelectContent>
                {POPULAR_COURIERS.map((courier) => (
                  <SelectItem key={courier.name} value={courier.name}>
                    {courier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formData.courierName === "Other" && (
              <Input
                placeholder="Enter courier name..."
                value={formData.courierName === "Other" ? "" : formData.courierName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, courierName: e.target.value }))
                }
                className="mt-2"
              />
            )}
          </div>

          {/* Tracking Number */}
          <div className="space-y-2">
            <Label htmlFor="trackingNumber">
              Tracking Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="trackingNumber"
              placeholder="e.g., 1234567890"
              value={formData.trackingNumber}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  trackingNumber: e.target.value,
                }))
              }
              required
            />
          </div>

          {/* Tracking URL */}
          <div className="space-y-2">
            <Label htmlFor="trackingUrl">Tracking URL</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="trackingUrl"
                  type="url"
                  placeholder="https://..."
                  value={formData.trackingUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, trackingUrl: e.target.value }))
                  }
                  className="pl-10"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Auto-generated based on courier. You can edit if needed.
            </p>
          </div>

          {/* Estimated Delivery Date */}
          <div className="space-y-2">
            <Label htmlFor="estimatedDeliveryDate">Estimated Delivery Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="estimatedDeliveryDate"
                type="date"
                value={formData.estimatedDeliveryDate}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    estimatedDeliveryDate: e.target.value,
                  }))
                }
                className="pl-10"
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>

          {/* Admin Notes */}
          <div className="space-y-2">
            <Label htmlFor="adminNotes">Admin Notes (Optional)</Label>
            <Textarea
              id="adminNotes"
              placeholder="e.g., Package picked up from warehouse. Estimated delivery in 3-5 business days. Includes insurance up to $2500."
              value={formData.adminNotes}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, adminNotes: e.target.value }))
              }
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              Additional information for the user about the shipment
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Submitting...
                </>
              ) : (
                <>
                  <Truck className="h-4 w-4 mr-2" />
                  Provide Tracking
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


