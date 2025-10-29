import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  Loader2,
  MapPin,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BuybackRequestWithOrg } from "@/lib/interface/buyback";
import StatusWorkflow from "./StatusWorkflow";

interface SchedulePickupModalProps {
  request: BuybackRequestWithOrg;
  onSchedulePickup: (pickupData: {
    quoteId: string;
    pickupDate: string;
    pickupTime: string;
    pickupAddress: string;
    pickupNotes?: string;
  }) => void;
  onClose: () => void;
  isLoading?: boolean;
}

export default function SchedulePickupModal({
  request,
  onSchedulePickup,
  onClose,
  isLoading = false,
}: SchedulePickupModalProps) {
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupNotes, setPickupNotes] = useState("");
  const [errors, setErrors] = useState<{
    date?: string;
    time?: string;
    address?: string;
  }>({});

  const validateForm = () => {
    const newErrors: {
      date?: string;
      time?: string;
      address?: string;
    } = {};

    if (!pickupDate) {
      newErrors.date = "Pickup date is required";
    } else {
      const selectedDate = new Date(pickupDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.date = "Pickup date must be today or in the future";
      }
    }

    if (!pickupTime) {
      newErrors.time = "Pickup time is required";
    }

    if (!pickupAddress.trim()) {
      newErrors.address = "Pickup address is required";
    } else if (pickupAddress.trim().length < 10) {
      newErrors.address = "Please provide a complete address";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSchedulePickup({
      quoteId: request.id,
      pickupDate,
      pickupTime,
      pickupAddress: pickupAddress.trim(),
      pickupNotes: pickupNotes.trim() || undefined,
    });

    onClose();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="p-2 rounded-xl bg-green-50 border border-green-200">
          <Calendar className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Schedule Device Pickup</h2>
          <p className="text-sm text-muted-foreground">
            Schedule a pickup for this accepted buyback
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

      {/* Request Overview */}
      <div className="p-6 bg-linear-to-r from-gray-50 to-white rounded-xl border border-gray-100">
        <div className="flex items-start gap-4">
          {/* Device Icon */}
          <div className="w-16 h-16 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Smartphone className="h-8 w-8 text-primary" />
          </div>

          {/* Device Information */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-bold text-lg text-gray-900">
                {request.brand} {request.modelName}
              </h3>
              <Badge
                variant="outline"
                className="bg-green-50 text-green-700 border-green-200"
              >
                <CheckCircle className="h-3 w-3 mr-1" />
                Quote Accepted
              </Badge>
            </div>
            <p className="text-muted-foreground mb-2">{request.deviceType}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {request.organizationName}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold text-green-700">
                  ${request.quotedPrice?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pickup Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Pickup Date */}
        <div className="space-y-3">
          <Label htmlFor="pickupDate" className="text-base font-semibold">
            Pickup Date *
          </Label>
          <Input
            id="pickupDate"
            type="date"
            value={pickupDate}
            onChange={(e) => {
              setPickupDate(e.target.value);
              if (errors.date) {
                setErrors({ ...errors, date: undefined });
              }
            }}
            className={`h-12 ${
              errors.date ? "border-red-500 focus:border-red-500" : ""
            }`}
            min={new Date().toISOString().split("T")[0]}
            required
          />
          {errors.date && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {errors.date}
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            Select the date when the device will be picked up
          </div>
        </div>

        {/* Pickup Time */}
        <div className="space-y-3">
          <Label htmlFor="pickupTime" className="text-base font-semibold">
            Pickup Time *
          </Label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              id="pickupTime"
              type="time"
              value={pickupTime}
              onChange={(e) => {
                setPickupTime(e.target.value);
                if (errors.time) {
                  setErrors({ ...errors, time: undefined });
                }
              }}
              className={`pl-11 h-12 ${
                errors.time ? "border-red-500 focus:border-red-500" : ""
              }`}
              required
            />
          </div>
          {errors.time && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {errors.time}
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            Specify the approximate pickup time (e.g., 14:00 for 2:00 PM)
          </div>
        </div>

        {/* Pickup Address */}
        <div className="space-y-3">
          <Label htmlFor="pickupAddress" className="text-base font-semibold">
            Pickup Address *
          </Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <Textarea
              id="pickupAddress"
              value={pickupAddress}
              onChange={(e) => {
                setPickupAddress(e.target.value);
                if (errors.address) {
                  setErrors({ ...errors, address: undefined });
                }
              }}
              placeholder="Enter the complete pickup address including street, city, state, and zip code..."
              rows={3}
              className={`pl-11 resize-none ${
                errors.address ? "border-red-500 focus:border-red-500" : ""
              }`}
              required
            />
          </div>
          {errors.address && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {errors.address}
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            Provide the complete address where the device should be picked up
          </div>
        </div>

        {/* Pickup Notes */}
        <div className="space-y-3">
          <Label htmlFor="pickupNotes" className="text-base font-semibold">
            Additional Notes (Optional)
          </Label>
          <Textarea
            id="pickupNotes"
            value={pickupNotes}
            onChange={(e) => setPickupNotes(e.target.value)}
            placeholder="e.g., Call before arrival, front desk pickup, specific instructions..."
            rows={4}
            className="resize-none"
          />
          <div className="text-xs text-muted-foreground">
            Add any special instructions for the pickup driver
          </div>
        </div>

        {/* Info Box */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-blue-900">
                Pickup Confirmation
              </p>
              <p className="text-xs text-blue-700">
                After scheduling, the user will be notified about the pickup
                details. Make sure all information is accurate before
                confirming.
              </p>
            </div>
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
            disabled={isLoading || !pickupDate || !pickupTime || !pickupAddress}
            className="flex-1 h-12 bg-green-600 hover:bg-green-700 transition-all duration-200 hover:shadow-lg"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Scheduling...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Schedule Pickup
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
