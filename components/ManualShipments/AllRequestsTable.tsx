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
import type { ManualShipmentRequest } from "@/lib/interface/manual-shipments";
import {
  Package,
  MapPin,
  Calendar,
  Eye,
  ExternalLink,
} from "lucide-react";
import dayjs from "dayjs";
import RequestDetailsDialog from "./RequestDetailsDialog";

interface AllRequestsTableProps {
  requests: ManualShipmentRequest[];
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

export default function AllRequestsTable({ requests }: AllRequestsTableProps) {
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
            <Package className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1">No Requests Found</h3>
            <p className="text-sm text-muted-foreground">
              No manual shipment requests match your search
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
                <TableHead>Status</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Tracking</TableHead>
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
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge className={getStatusColor(request.status)}>
                      {request.status.replace(/_/g, " ").toUpperCase()}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <span className="text-sm font-medium">
                        {request.userName || (
                          <span className="text-muted-foreground text-xs">
                            {request.userId.slice(0, 16)}...
                          </span>
                        )}
                      </span>
                      {request.organizationName ? (
                        <p className="text-xs text-muted-foreground">
                          {request.organizationName}
                        </p>
                      ) : (
                        <p className="text-xs text-amber-600">
                          Org not available
                        </p>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <span className="text-sm">
                          {request.destinationAddress.city}
                        </span>
                        <p className="text-xs text-muted-foreground">
                          {request.destinationAddress.country_name}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    {request.trackingNumber ? (
                      <div className="space-y-1">
                        <div className="font-mono text-sm">
                          {request.trackingNumber}
                        </div>
                        {request.courierName && (
                          <p className="text-xs text-muted-foreground">
                            {request.courierName}
                          </p>
                        )}
                        {request.trackingUrl && (
                          <a
                            href={request.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                          >
                            Track <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Not available
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewDetails(request)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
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

