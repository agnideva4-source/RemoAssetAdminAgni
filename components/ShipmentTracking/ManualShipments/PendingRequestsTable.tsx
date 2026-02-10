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
  Calendar,
  User,
  Building,
  FileText,
  Eye,
  Weight,
  Ruler,
} from "lucide-react";
import dayjs from "dayjs";
import RequestDetailsDialog from "./RequestDetailsDialog";

interface PendingRequestsTableProps {
  requests: ManualShipmentRequest[];
  onProvideQuote: (request: ManualShipmentRequest) => void;
}

export default function PendingRequestsTable({
  requests,
  onProvideQuote,
}: PendingRequestsTableProps) {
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
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1">No Pending Requests</h3>
            <p className="text-sm text-muted-foreground">
              All requests have been quoted or completed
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
                <TableHead>Route</TableHead>
                <TableHead>Package Details</TableHead>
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
                        {dayjs(request.createdAt).format("MMM DD, YYYY")}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {request.status.replace(/_/g, " ").toUpperCase()}
                      </Badge>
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
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">From:</p>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">
                            {request.originAddress.city},{" "}
                            {request.originAddress.country_alpha2}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">To:</p>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-blue-600" />
                          <span className="text-sm font-medium">
                            {request.destinationAddress.city},{" "}
                            {request.destinationAddress.country_alpha2}
                          </span>
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Weight className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs">
                          {request.packageDetails.weight} kg
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Ruler className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs">
                          {request.packageDetails.length} ×{" "}
                          {request.packageDetails.width} ×{" "}
                          {request.packageDetails.height} cm
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Value: ${request.packageDetails.value}{" "}
                        {request.packageDetails.currency}
                      </div>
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
                        onClick={() => onProvideQuote(request)}
                        className="gap-2"
                      >
                        <FileText className="h-4 w-4" />
                        Provide Quote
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

