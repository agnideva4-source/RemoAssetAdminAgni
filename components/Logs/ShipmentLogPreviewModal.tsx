"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, CheckCircle2, Truck, MapPin, Building2, User, Calendar, FileText, Package, Hash } from "lucide-react";
import type { ShipmentLog } from "@/lib/interface/logs";
import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";

// Format date and time in exact format: YYYY-MM-DD HH:mm:ss
const formatExactDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// Format action name for display
const formatAction = (action: string) => {
  return action
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Get status badge color
const getStatusBadge = (action: string) => {
  const statusMap: Record<string, { className: string }> = {
    shipment_created: { className: "bg-blue-100 text-blue-800 border-blue-200" },
    shipment_scheduled: { className: "bg-purple-100 text-purple-800 border-purple-200" },
    shipment_in_transit: { className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
    shipment_delivered: { className: "bg-green-100 text-green-800 border-green-200" },
    shipment_failed: { className: "bg-red-100 text-red-800 border-red-200" },
    shipment_cancelled: { className: "bg-gray-100 text-gray-800 border-gray-200" },
    shipment_updated: { className: "bg-teal-100 text-teal-800 border-teal-200" },
  };
  return statusMap[action] || { className: "bg-gray-100 text-gray-800 border-gray-200" };
};

interface ShipmentLogPreviewModalProps {
  log: ShipmentLog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ShipmentLogPreviewModal({
  log,
  open,
  onOpenChange,
}: ShipmentLogPreviewModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (_err) {
      toast.error("Failed to copy to clipboard");
    }
  };

  if (!log) return null;

  const statusBadge = getStatusBadge(log.action);
  const formattedDate = formatExactDateTime(log.createdAt);
  const trackingNumber = log.metadata?.trackingNumber || "N/A";
  const carrier = log.metadata?.carrier || "N/A";
  const destination = log.metadata?.destination || "N/A";
  const fromAddress = log.metadata?.fromAddress || "N/A";
  const toAddress = log.metadata?.toAddress || "N/A";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!w-[80vw] !max-w-[80vw] sm:!max-w-[80vw] max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-gradient-to-r from-orange-50 to-orange-50/50">
          <DialogTitle className="flex items-center gap-3 text-2xl font-bold">
            <div className="p-2 rounded-lg bg-orange-100">
              <Truck className="h-6 w-6 text-orange-600" />
            </div>
            Shipment Log Details
          </DialogTitle>
          <DialogDescription className="text-base mt-2">
            Complete information and tracking details for this shipment log
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* Status Card */}
          <Card className="border-2 py-4">
            <CardContent className="!px-4 py-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    <Package className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Status</p>
                    <Badge variant="default" className={`${statusBadge.className} text-base px-3 py-1`}>
                      {formatAction(log.action)}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Description Card */}
            <Card className="md:col-span-2 py-4">
              <CardContent className="!px-4 py-0">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 mt-0.5">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">Description</h3>
                    <p className="text-sm leading-relaxed">{log.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tracking Number Card */}
            <Card className="py-4">
              <CardContent className="!px-4 py-0">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 mt-0.5">
                    <Truck className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">Tracking Number</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono break-all">{trackingNumber}</span>
                      {trackingNumber !== "N/A" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 hover:bg-purple-50"
                          onClick={() => copyToClipboard(trackingNumber, "Tracking Number")}
                        >
                          {copiedField === "Tracking Number" ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4 text-purple-600" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Carrier Card */}
            {carrier !== "N/A" && (
              <Card className="py-4">
                <CardContent className="!px-4 py-0">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-indigo-100 mt-0.5">
                      <Truck className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-muted-foreground mb-2">Carrier</h3>
                      <p className="text-sm font-medium">{carrier}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Destination Card */}
            {destination !== "N/A" && (
              <Card className="py-4">
                <CardContent className="!px-4 py-0">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-teal-100 mt-0.5">
                      <MapPin className="h-5 w-5 text-teal-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-muted-foreground mb-2">Destination</h3>
                      <p className="text-sm">{destination}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* From Address Card */}
            <Card className="py-4">
              <CardContent className="!px-4 py-0">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-green-100 mt-0.5">
                    <MapPin className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">From Address</h3>
                    <div className="flex items-start gap-2">
                      <span className="text-sm break-words flex-1">{fromAddress}</span>
                      {fromAddress !== "N/A" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 hover:bg-green-50"
                          onClick={() => copyToClipboard(fromAddress, "From Address")}
                        >
                          {copiedField === "From Address" ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4 text-green-600" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* To Address Card */}
            <Card className="py-4">
              <CardContent className="!px-4 py-0">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-red-100 mt-0.5">
                    <MapPin className="h-5 w-5 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">To Address</h3>
                    <div className="flex items-start gap-2">
                      <span className="text-sm break-words flex-1">{toAddress}</span>
                      {toAddress !== "N/A" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 hover:bg-red-50"
                          onClick={() => copyToClipboard(toAddress, "To Address")}
                        >
                          {copiedField === "To Address" ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4 text-red-600" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Organization Card */}
            <Card className="py-4">
              <CardContent className="!px-4 py-0">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-100 mt-0.5">
                    <Building2 className="h-5 w-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">Organization</h3>
                    <p className="text-sm font-medium">{log.organizationName}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* User Card */}
            {log.userName && (
              <Card className="py-4">
                <CardContent className="!px-4 py-0">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-cyan-100 mt-0.5">
                      <User className="h-5 w-5 text-cyan-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-muted-foreground mb-2">User</h3>
                      <p className="text-sm font-medium">{log.userName}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Timestamp Card */}
            <Card className="py-4">
              <CardContent className="!px-4 py-0">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 mt-0.5">
                    <Calendar className="h-5 w-5 text-slate-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">Timestamp</h3>
                    <p className="text-sm font-mono">{formattedDate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Log ID Card */}
          <Card className="border-dashed py-4">
            <CardContent className="!px-4 py-0">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-gray-100 mt-0.5">
                  <Hash className="h-5 w-5 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2">Log ID</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground break-all">{log.id}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 hover:bg-gray-50"
                      onClick={() => copyToClipboard(log.id, "Log ID")}
                    >
                      {copiedField === "Log ID" ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4 text-gray-600" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

