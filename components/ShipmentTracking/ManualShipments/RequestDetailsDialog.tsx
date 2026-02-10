"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { ManualShipmentRequest } from "@/lib/interface/manual-shipments";
import {
  Package,
  MapPin,
  User,
  Building,
  Weight,
  Ruler,
  DollarSign,
  Calendar,
  Truck,
  ExternalLink,
  FileText,
  CreditCard,
} from "lucide-react";
import dayjs from "dayjs";

interface RequestDetailsDialogProps {
  request: ManualShipmentRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "pending_quote":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "quote_provided":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "quote_selected":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "payment_completed":
      return "bg-green-100 text-green-800 border-green-200";
    case "tracking_provided":
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    case "completed":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "cancelled":
      return "bg-gray-100 text-gray-800 border-gray-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export default function RequestDetailsDialog({
  request,
  open,
  onOpenChange,
}: RequestDetailsDialogProps) {
  if (!request) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Shipment Request Details</span>
            <Badge className={getStatusColor(request.status)}>
              {request.status.replace(/_/g, " ").toUpperCase()}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                Device & Request Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Device Name</p>
                  <p className="font-medium">
                    {request.deviceName || request.deviceId}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Device ID</p>
                  <p className="font-mono text-sm">{request.deviceId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Request ID</p>
                  <p className="font-mono text-sm">{request.id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created At</p>
                  <p className="text-sm">
                    {dayjs(request.createdAt).format("MMMM DD, YYYY [at] h:mm A")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                User Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">User Name</p>
                  <p className="font-medium">{request.userName || "Unknown"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="text-sm">{request.userEmail || "N/A"}</p>
                </div>
                {request.organizationName && (
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Organization</p>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">{request.organizationName}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Addresses */}
          <div className="grid grid-cols-2 gap-4">
            {/* Origin Address */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Origin Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-medium">{request.originAddress.contact_name}</p>
                <p>{request.originAddress.line_1}</p>
                {request.originAddress.line_2 && <p>{request.originAddress.line_2}</p>}
                <p>
                  {request.originAddress.city}, {request.originAddress.state}{" "}
                  {request.originAddress.postal_code}
                </p>
                <p className="font-medium">{request.originAddress.country_name}</p>
                <Separator className="my-2" />
                <p className="text-muted-foreground">
                  {request.originAddress.contact_phone}
                </p>
                <p className="text-muted-foreground">
                  {request.originAddress.contact_email}
                </p>
              </CardContent>
            </Card>

            {/* Destination Address */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Destination Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-medium">
                  {request.destinationAddress.contact_name}
                </p>
                <p>{request.destinationAddress.line_1}</p>
                {request.destinationAddress.line_2 && (
                  <p>{request.destinationAddress.line_2}</p>
                )}
                <p>
                  {request.destinationAddress.city}, {request.destinationAddress.state}{" "}
                  {request.destinationAddress.postal_code}
                </p>
                <p className="font-medium">{request.destinationAddress.country_name}</p>
                <Separator className="my-2" />
                <p className="text-muted-foreground">
                  {request.destinationAddress.contact_phone}
                </p>
                <p className="text-muted-foreground">
                  {request.destinationAddress.contact_email}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Package Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                Package Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <Weight className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Weight</p>
                    <p className="font-medium">{request.packageDetails.weight} kg</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Dimensions (L×W×H)</p>
                    <p className="font-medium">
                      {request.packageDetails.length} × {request.packageDetails.width} ×{" "}
                      {request.packageDetails.height} cm
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Value</p>
                    <p className="font-medium">
                      ${request.packageDetails.value} {request.packageDetails.currency}
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="font-medium">{request.packageDetails.description}</p>
              </div>
            </CardContent>
          </Card>

          {/* Quote Options (if provided) */}
          {request.quoteOptions && request.quoteOptions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Quote Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {request.quoteOptions.map((quote) => (
                  <div
                    key={quote.id}
                    className={`p-3 border rounded-lg ${
                      request.selectedQuoteId === quote.id
                        ? "bg-blue-50 border-blue-200"
                        : ""
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{quote.courierName}</h4>
                          {request.selectedQuoteId === quote.id && (
                            <Badge variant="default" className="text-xs">
                              Selected
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {quote.serviceLevel}
                        </p>
                        {quote.notes && (
                          <p className="text-sm mt-2">{quote.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-lg">
                          ${quote.estimatedCost.toFixed(2)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {quote.estimatedDays} days
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {request.adminNotes && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Admin Notes</p>
                      <p className="text-sm">{request.adminNotes}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment Info (if completed) */}
          {request.paymentIntentId && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Amount Paid</p>
                    <p className="font-semibold text-green-600">
                      ${request.paidAmount?.toFixed(2)} {request.paidCurrency}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Payment ID</p>
                    <p className="font-mono text-sm">{request.paymentIntentId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Completed At</p>
                    <p className="text-sm">
                      {request.paymentCompletedAt
                        ? dayjs(request.paymentCompletedAt).format("MMMM DD, YYYY")
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tracking Info (if provided) */}
          {request.trackingNumber && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Tracking Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Courier</p>
                    <p className="font-semibold">{request.courierName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tracking Number</p>
                    <p className="font-mono text-sm">{request.trackingNumber}</p>
                  </div>
                  {request.estimatedDeliveryDate && (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Estimated Delivery
                      </p>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm">
                          {dayjs(request.estimatedDeliveryDate).format("MMMM DD, YYYY")}
                        </p>
                      </div>
                    </div>
                  )}
                  {request.trackingUrl && (
                    <div className="col-span-2">
                      <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() =>
                          window.open(request.trackingUrl, "_blank")
                        }
                      >
                        <ExternalLink className="h-4 w-4" />
                        Track Shipment
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* User Notes */}
          {request.userNotes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">User Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{request.userNotes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

