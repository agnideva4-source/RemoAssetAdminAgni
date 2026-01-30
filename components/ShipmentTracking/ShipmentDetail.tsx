"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ShipmentStatusBadge from "./ShipmentStatusBadge";
import ShipmentTimeline from "./ShipmentTimeline";
import ReassignDeviceDialog from "./ReassignDeviceDialog";
import { useShipment, useReassignDevice } from "@/lib/hooks/useShipments";
import type { Shipment, ShipmentEmployee } from "@/lib/interface/shipment";
import dayjs from "dayjs";
import {
  ArrowLeft,
  Building2,
  User,
  Laptop,
  MapPin,
  Calendar,
  Package,
  Truck,
  ExternalLink,
  Copy,
  Clock,
  UserMinus,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useState } from "react";

interface ShipmentDetailProps {
  shipmentId: string;
}

export default function ShipmentDetail({ shipmentId }: ShipmentDetailProps) {
  const router = useRouter();
  const { data: shipment, isLoading } = useShipment(shipmentId);
  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const reassignDevice = useReassignDevice();

  const handleCopyTracking = () => {
    if (shipment?.carrier?.trackingNumber) {
      navigator.clipboard.writeText(shipment.carrier.trackingNumber);
      toast.success("Tracking number copied to clipboard");
    }
  };

  const handleOpenTrackingUrl = () => {
    if (shipment?.carrier?.trackingUrl) {
      window.open(shipment.carrier.trackingUrl, "_blank");
    }
  };

  const handleReassign = () => {
    setReassignDialogOpen(true);
  };

  const handleReassignConfirm = (
    shipment: Shipment,
    newEmployee: ShipmentEmployee,
    createNewShipment: boolean
  ) => {
    reassignDevice.mutate(
      {
        shipmentId: shipment.id,
        newEmployee,
        createNewShipment,
      },
      {
        onSuccess: () => {
          toast.success(
            `Device reassigned to ${newEmployee.name}${
              createNewShipment ? " and new shipment created" : ""
            }`
          );
          setReassignDialogOpen(false);
        },
        onError: () => {
          toast.error("Failed to reassign device");
        },
      }
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getShipmentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      deployment: "New Device Deployment",
      retrieval: "Device Retrieval",
      reassignment: "Device Reassignment",
      buyback: "Buyback Return",
      repair: "Repair Shipment",
    };
    return labels[type] || type;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Package className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Shipment not found</h2>
        <p className="text-muted-foreground mb-4">
          The shipment you're looking for doesn't exist or has been removed.
        </p>
        <Button onClick={() => router.push("/shipment-tracking")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Shipments
        </Button>
      </div>
    );
  }

  const canReassign = ["delivered", "label_created"].includes(shipment.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push("/shipment-tracking")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{shipment.device.name}</h1>
              <ShipmentStatusBadge status={shipment.status} />
            </div>
            <p className="text-muted-foreground">
              {getShipmentTypeLabel(shipment.type)} •{" "}
              {shipment.device.serialNumber}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {shipment.carrier?.trackingUrl && (
            <Button variant="outline" onClick={handleOpenTrackingUrl}>
              <ExternalLink className="h-4 w-4 mr-2" />
              Track on {shipment.carrier.name}
            </Button>
          )}
          {canReassign && (
            <Button onClick={handleReassign}>
              <UserMinus className="h-4 w-4 mr-2" />
              Reassign Device
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                Shipment Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ShipmentTimeline
                currentStatus={shipment.status}
                events={shipment.events}
                estimatedDeliveryDate={shipment.estimatedDeliveryDate}
              />
            </CardContent>
          </Card>

          {/* Tracking Events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                Tracking History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shipment.events
                  .slice()
                  .reverse()
                  .map((event, index) => (
                    <div
                      key={event.id}
                      className={cn(
                        "flex gap-4 pb-4",
                        index !== shipment.events.length - 1 && "border-b"
                      )}
                    >
                      <div className="mt-1">
                        <div
                          className={cn(
                            "w-3 h-3 rounded-full",
                            index === 0 ? "bg-primary" : "bg-gray-300"
                          )}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm">
                            {event.description}
                          </p>
                          <ShipmentStatusBadge
                            status={event.status}
                            size="sm"
                            showIcon={false}
                          />
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                          <span>
                            {dayjs(event.timestamp).format("MMM D, YYYY h:mm A")}
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Addresses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Shipping Addresses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-6">
                {/* From Address */}
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    FROM
                  </p>
                  <p className="font-medium">{shipment.fromAddress.name}</p>
                  {shipment.fromAddress.company && (
                    <p className="text-sm text-muted-foreground">
                      {shipment.fromAddress.company}
                    </p>
                  )}
                  <p className="text-sm mt-2">{shipment.fromAddress.line1}</p>
                  {shipment.fromAddress.line2 && (
                    <p className="text-sm">{shipment.fromAddress.line2}</p>
                  )}
                  <p className="text-sm">
                    {shipment.fromAddress.city}, {shipment.fromAddress.state}{" "}
                    {shipment.fromAddress.postalCode}
                  </p>
                  <p className="text-sm">{shipment.fromAddress.country}</p>
                </div>

                {/* To Address */}
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    TO
                  </p>
                  <p className="font-medium">{shipment.toAddress.name}</p>
                  {shipment.toAddress.company && (
                    <p className="text-sm text-muted-foreground">
                      {shipment.toAddress.company}
                    </p>
                  )}
                  <p className="text-sm mt-2">{shipment.toAddress.line1}</p>
                  {shipment.toAddress.line2 && (
                    <p className="text-sm">{shipment.toAddress.line2}</p>
                  )}
                  <p className="text-sm">
                    {shipment.toAddress.city}, {shipment.toAddress.state}{" "}
                    {shipment.toAddress.postalCode}
                  </p>
                  <p className="text-sm">{shipment.toAddress.country}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Organization Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                Organization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold">{shipment.organizationName}</p>
            </CardContent>
          </Card>

          {/* Device Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Laptop className="h-4 w-4 text-primary" />
                Device Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-medium">{shipment.device.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Brand</p>
                <p className="font-medium">{shipment.device.brand}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Serial Number</p>
                <p className="font-mono text-sm">{shipment.device.serialNumber}</p>
              </div>
              {shipment.device.category && (
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="font-medium">{shipment.device.category}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Employee Info */}
          {shipment.assignedEmployee && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  Assigned Employee
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={shipment.assignedEmployee.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {getInitials(shipment.assignedEmployee.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{shipment.assignedEmployee.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {shipment.assignedEmployee.email}
                    </p>
                    {shipment.assignedEmployee.department && (
                      <p className="text-xs text-muted-foreground">
                        {shipment.assignedEmployee.department}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Carrier Info */}
          {shipment.carrier && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Package className="h-4 w-4 text-primary" />
                  Carrier Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">Carrier</p>
                  <p className="font-medium">{shipment.carrier.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tracking Number</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-sm truncate">
                      {shipment.carrier.trackingNumber}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 shrink-0"
                      onClick={handleCopyTracking}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Key Dates */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Key Dates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Label Created</p>
                <p className="font-medium">
                  {dayjs(shipment.labelCreatedAt).format("MMM D, YYYY h:mm A")}
                </p>
              </div>
              {shipment.confirmedPickupDate && (
                <div>
                  <p className="text-xs text-muted-foreground">Pickup Date</p>
                  <p className="font-medium">
                    {dayjs(shipment.confirmedPickupDate).format("MMM D, YYYY")}
                    <span className="text-xs text-green-600 ml-2">
                      (Confirmed)
                    </span>
                  </p>
                </div>
              )}
              {!shipment.confirmedPickupDate && shipment.proposedPickupDate && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Proposed Pickup
                  </p>
                  <p className="font-medium flex items-center gap-2">
                    {dayjs(shipment.proposedPickupDate).format("MMM D, YYYY")}
                    <span className="text-xs text-yellow-600">(Pending)</span>
                  </p>
                </div>
              )}
              {shipment.actualDeliveryDate ? (
                <div>
                  <p className="text-xs text-muted-foreground">Delivered</p>
                  <p className="font-medium text-green-600">
                    {dayjs(shipment.actualDeliveryDate).format("MMM D, YYYY h:mm A")}
                  </p>
                </div>
              ) : (
                shipment.estimatedDeliveryDate && (
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Estimated Delivery
                    </p>
                    <p className="font-medium flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      {dayjs(shipment.estimatedDeliveryDate).format("MMM D, YYYY")}
                    </p>
                  </div>
                )
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          {shipment.notes && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{shipment.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Reassign Dialog */}
      <ReassignDeviceDialog
        shipment={shipment}
        open={reassignDialogOpen}
        onOpenChange={setReassignDialogOpen}
        onConfirm={handleReassignConfirm}
        isLoading={reassignDevice.isPending}
      />
    </div>
  );
}
