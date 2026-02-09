"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ManualShipmentRequest } from "@/lib/interface/manual-shipments";
import {
  Package,
  MapPin,
  DollarSign,
  Calendar,
  User,
  Building,
  Truck,
  Eye,
} from "lucide-react";
import dayjs from "dayjs";
import RequestDetailsDialog from "./RequestDetailsDialog";

interface PaidRequestsTableProps {
  requests: ManualShipmentRequest[];
  onProvideTracking: (request: ManualShipmentRequest) => void;
}

export default function PaidRequestsTable({
  requests,
  onProvideTracking,
}: PaidRequestsTableProps) {
  const [selectedRequest, setSelectedRequest] = useState<ManualShipmentRequest | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const handleViewDetails = (request: ManualShipmentRequest) => {
    setSelectedRequest(request);
    setDetailsDialogOpen(true);
  };

  if (requests.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 rounded-full bg-muted">
            <Truck className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1">No Paid Requests</h3>
            <p className="text-sm text-muted-foreground">
              All paid shipments have tracking information
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request Details</TableHead>
                <TableHead>User & Organization</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Selected Courier</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {request.deviceName || request.deviceId}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        ID: {request.id.slice(0, 12)}...
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {dayjs(request.paymentCompletedAt).format("MMM DD, YYYY")}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">
                          {request.userName || (
                            <span className="text-muted-foreground">
                              User ID: {request.userId.slice(0, 12)}...
                            </span>
                          )}
                        </span>
                      </div>
                      {request.organizationName ? (
                        <div className="flex items-center gap-2">
                          <Building className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {request.organizationName}
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-amber-600">
                          Organization not available
                        </p>
                      )}
                      {request.userEmail ? (
                        <p className="text-xs text-muted-foreground">
                          {request.userEmail}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground font-mono">
                          {request.userId}
                        </p>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">
                          {request.destinationAddress.city}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {request.destinationAddress.state},{" "}
                        {request.destinationAddress.country_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.destinationAddress.contact_name}
                      </p>
                    </div>
                  </TableCell>

                  <TableCell>
                    {request.selectedQuote ? (
                      <div className="space-y-1">
                        <div className="font-medium text-sm">
                          {request.selectedQuote.courierName}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {request.selectedQuote.serviceLevel}
                        </Badge>
                        <div className="text-xs text-muted-foreground">
                          Est. {request.selectedQuote.estimatedDays} days
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">N/A</span>
                    )}
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="font-semibold text-green-600">
                          {request.paidAmount?.toFixed(2)} {request.paidCurrency}
                        </span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        Paid
                      </Badge>
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDetails(request)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>View Details</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>

                      <Button
                        size="sm"
                        onClick={() => onProvideTracking(request)}
                        className="gap-2"
                      >
                        <Truck className="h-4 w-4" />
                        Add Tracking
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Request Details Dialog */}
      <RequestDetailsDialog
        request={selectedRequest}
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
      />
    </>
  );
}

