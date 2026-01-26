"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Shipment } from "@/lib/interface/shipment";
import ShipmentStatusBadge from "./ShipmentStatusBadge";
import ShipmentActions from "./ShipmentActions";
import dayjs from "dayjs";
import { Building2, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ShipmentTableProps {
  shipments: Shipment[];
  onView: (shipment: Shipment) => void;
  onTrack: (shipment: Shipment) => void;
  onReassign: (shipment: Shipment) => void;
  onCancel?: (shipment: Shipment) => void;
  className?: string;
}

export default function ShipmentTable({
  shipments,
  onView,
  onTrack,
  onReassign,
  onCancel,
  className,
}: ShipmentTableProps) {
  const handleCopyTracking = (
    e: React.MouseEvent,
    trackingNumber: string
  ) => {
    e.stopPropagation();
    navigator.clipboard.writeText(trackingNumber);
    toast.success("Tracking number copied");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={cn("rounded-xl border bg-white overflow-hidden", className)}>
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30 hover:bg-muted/30">
            <TableHead className="font-semibold">Organization</TableHead>
            <TableHead className="font-semibold">Device</TableHead>
            <TableHead className="font-semibold">Assigned To</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold">Pickup Date</TableHead>
            <TableHead className="font-semibold">Tracking</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shipments.map((shipment) => (
            <TableRow
              key={shipment.id}
              className="cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => onView(shipment)}
            >
              {/* Organization */}
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10 shrink-0">
                    <Building2 className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-medium text-sm truncate max-w-[150px]">
                    {shipment.organizationName}
                  </span>
                </div>
              </TableCell>

              {/* Device */}
              <TableCell>
                <div>
                  <p className="font-medium text-sm truncate max-w-[180px]">
                    {shipment.device.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    SN: {shipment.device.serialNumber}
                  </p>
                </div>
              </TableCell>

              {/* Assigned To */}
              <TableCell>
                {shipment.assignedEmployee ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={shipment.assignedEmployee.avatar} />
                      <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                        {getInitials(shipment.assignedEmployee.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium truncate max-w-[120px]">
                        {shipment.assignedEmployee.name}
                      </p>
                      {shipment.assignedEmployee.department && (
                        <p className="text-[10px] text-muted-foreground">
                          {shipment.assignedEmployee.department}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </TableCell>

              {/* Status */}
              <TableCell>
                <ShipmentStatusBadge status={shipment.status} size="sm" />
              </TableCell>

              {/* Pickup Date */}
              <TableCell>
                <p className="text-sm">
                  {shipment.confirmedPickupDate
                    ? dayjs(shipment.confirmedPickupDate).format("MMM D, YYYY")
                    : shipment.proposedPickupDate
                    ? dayjs(shipment.proposedPickupDate).format("MMM D, YYYY")
                    : "—"}
                </p>
                {shipment.confirmedPickupDate && (
                  <p className="text-[10px] text-green-600">Confirmed</p>
                )}
                {!shipment.confirmedPickupDate && shipment.proposedPickupDate && (
                  <p className="text-[10px] text-yellow-600">Pending</p>
                )}
              </TableCell>

              {/* Tracking */}
              <TableCell onClick={(e) => e.stopPropagation()}>
                {shipment.carrier?.trackingNumber ? (
                  <div className="flex items-center gap-1.5">
                    <div>
                      <p className="text-[10px] text-muted-foreground">
                        {shipment.carrier.name}
                      </p>
                      <p className="text-xs font-mono">
                        {shipment.carrier.trackingNumber.slice(0, 12)}...
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={(e) =>
                        handleCopyTracking(e, shipment.carrier?.trackingNumber ?? "")
                      }
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </TableCell>

              {/* Actions */}
              <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                <ShipmentActions
                  shipment={shipment}
                  onView={onView}
                  onTrack={onTrack}
                  onReassign={onReassign}
                  onCancel={onCancel}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
