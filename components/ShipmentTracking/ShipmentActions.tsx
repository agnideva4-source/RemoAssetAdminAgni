"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Shipment } from "@/lib/interface/shipment";
import {
  MoreHorizontal,
  Eye,
  MapPin,
  UserMinus,
  Copy,
  ExternalLink,
  Ban,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

interface ShipmentActionsProps {
  shipment: Shipment;
  onView: (shipment: Shipment) => void;
  onTrack: (shipment: Shipment) => void;
  onReassign: (shipment: Shipment) => void;
  onCancel?: (shipment: Shipment) => void;
  onRetry?: (shipment: Shipment) => void;
}

export default function ShipmentActions({
  shipment,
  onView,
  onTrack,
  onReassign,
  onCancel,
  onRetry,
}: ShipmentActionsProps) {
  const canTrack =
    shipment.carrier?.trackingNumber &&
    ["in_transit", "out_for_delivery", "delivered"].includes(shipment.status);

  const canReassign = ["delivered", "label_created"].includes(shipment.status);
  const canCancel = ["label_created", "pickup_scheduled"].includes(
    shipment.status
  );
  const canRetry = shipment.status === "failed";

  const handleCopyTracking = () => {
    if (shipment.carrier?.trackingNumber) {
      navigator.clipboard.writeText(shipment.carrier.trackingNumber);
      toast.success("Tracking number copied to clipboard");
    }
  };

  const handleOpenTrackingUrl = () => {
    if (shipment.carrier?.trackingUrl) {
      window.open(shipment.carrier.trackingUrl, "_blank");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => onView(shipment)}>
          <Eye className="mr-2 h-4 w-4" />
          View Details
        </DropdownMenuItem>

        {canTrack && (
          <>
            <DropdownMenuItem onClick={() => onTrack(shipment)}>
              <MapPin className="mr-2 h-4 w-4" />
              Track Shipment
            </DropdownMenuItem>

            {shipment.carrier?.trackingNumber && (
              <DropdownMenuItem onClick={handleCopyTracking}>
                <Copy className="mr-2 h-4 w-4" />
                Copy Tracking #
              </DropdownMenuItem>
            )}

            {shipment.carrier?.trackingUrl && (
              <DropdownMenuItem onClick={handleOpenTrackingUrl}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Open Carrier Site
              </DropdownMenuItem>
            )}
          </>
        )}

        <DropdownMenuSeparator />

        {canReassign && (
          <DropdownMenuItem onClick={() => onReassign(shipment)}>
            <UserMinus className="mr-2 h-4 w-4" />
            Reassign Device
          </DropdownMenuItem>
        )}

        {canRetry && onRetry && (
          <DropdownMenuItem onClick={() => onRetry(shipment)}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Retry Shipment
          </DropdownMenuItem>
        )}

        {canCancel && onCancel && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onCancel(shipment)}
              className="text-red-600 focus:text-red-600 focus:bg-red-50"
            >
              <Ban className="mr-2 h-4 w-4" />
              Cancel Shipment
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
