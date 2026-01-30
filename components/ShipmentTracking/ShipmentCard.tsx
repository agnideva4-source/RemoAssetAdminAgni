"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Shipment } from "@/lib/interface/shipment";
import ShipmentStatusBadge from "./ShipmentStatusBadge";
import ShipmentActions from "./ShipmentActions";
import ShipmentTimeline from "./ShipmentTimeline";
import dayjs from "dayjs";
import {
  Building2,
  User,
  Laptop,
  Calendar,
  MapPin,
  Copy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ShipmentCardProps {
  shipment: Shipment;
  onView: (shipment: Shipment) => void;
  onTrack: (shipment: Shipment) => void;
  onReassign: (shipment: Shipment) => void;
  onCancel?: (shipment: Shipment) => void;
  className?: string;
}

export default function ShipmentCard({
  shipment,
  onView,
  onTrack,
  onReassign,
  onCancel,
  className,
}: ShipmentCardProps) {
  const handleCopyTracking = () => {
    if (shipment.carrier?.trackingNumber) {
      navigator.clipboard.writeText(shipment.carrier.trackingNumber);
      toast.success("Tracking number copied");
    }
  };

  return (
    <Card
      className={cn(
        "group hover:shadow-lg transition-all duration-200 cursor-pointer overflow-hidden",
        className
      )}
      onClick={() => onView(shipment)}
    >
      <CardHeader className="pb-3 pt-4 px-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-sm font-medium text-muted-foreground truncate">
                {shipment.organizationName}
              </span>
            </div>
            <h3 className="font-semibold text-base truncate">
              {shipment.device.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              SN: {shipment.device.serialNumber}
            </p>
          </div>
          <div
            className="flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            role="presentation"
          >
            <ShipmentStatusBadge status={shipment.status} size="sm" />
            <ShipmentActions
              shipment={shipment}
              onView={onView}
              onTrack={onTrack}
              onReassign={onReassign}
              onCancel={onCancel}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 px-4 pb-4 space-y-4">
        {/* Employee Info */}
        {shipment.assignedEmployee && (
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="truncate">{shipment.assignedEmployee.name}</span>
            {shipment.assignedEmployee.department && (
              <span className="text-xs text-muted-foreground">
                ({shipment.assignedEmployee.department})
              </span>
            )}
          </div>
        )}

        {/* Timeline */}
        <div className="bg-gray-50 rounded-lg p-3">
          <ShipmentTimeline
            currentStatus={shipment.status}
            events={shipment.events}
            estimatedDeliveryDate={shipment.estimatedDeliveryDate}
          />
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          {/* Pickup Date */}
          <div className="flex items-start gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Pickup</p>
              <p className="font-medium">
                {shipment.confirmedPickupDate
                  ? dayjs(shipment.confirmedPickupDate).format("MMM D, YYYY")
                  : shipment.proposedPickupDate
                  ? dayjs(shipment.proposedPickupDate).format("MMM D, YYYY")
                  : "Not scheduled"}
              </p>
            </div>
          </div>

          {/* Delivery Date */}
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Delivery</p>
              <p className="font-medium">
                {shipment.actualDeliveryDate
                  ? dayjs(shipment.actualDeliveryDate).format("MMM D, YYYY")
                  : shipment.estimatedDeliveryDate
                  ? `Est. ${dayjs(shipment.estimatedDeliveryDate).format("MMM D")}`
                  : "Pending"}
              </p>
            </div>
          </div>
        </div>

        {/* Tracking Number */}
        {shipment.carrier?.trackingNumber && (
          <div
            className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            role="presentation"
          >
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-[10px] text-muted-foreground">
                  {shipment.carrier.name}
                </p>
                <p className="text-xs font-mono">
                  {shipment.carrier.trackingNumber}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={handleCopyTracking}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
