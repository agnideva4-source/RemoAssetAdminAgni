import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";

interface DeviceRequestCardProps {
  request: DeviceRequestWithUser;
  onUpdateStatus?: (
    requestId: string,
    status: "approved" | "rejected",
    reviewNotes?: string
  ) => void;
  showActions?: boolean;
}

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "pending":
      return "secondary";
    case "approved":
      return "default";
    case "rejected":
      return "destructive";
    case "fulfilled":
      return "outline";
    default:
      return "outline";
  }
};

export default function DeviceRequestCard({
  request,
  onUpdateStatus,
  showActions = false,
}: DeviceRequestCardProps) {
  const handleStatusUpdate = (status: "approved" | "rejected") => {
    if (onUpdateStatus) {
      onUpdateStatus(request.id || "", status);
    }
  };

  // Format device information for display
  const getDeviceDisplayInfo = () => {
    if (request.custom && request.deviceType) {
      return {
        title: request.deviceType,
        subtitle: "Custom Device",
        details: request.specifications
          ? Object.entries(request.specifications)
              .map(([key, value]) => `${key}: ${value}`)
              .join(", ")
          : "",
      };
    }

    if (request.selectedDevices && request.selectedDevices.length > 0) {
      const firstDevice = request.selectedDevices[0];
      return {
        title: `Device ID: ${firstDevice.deviceId}`,
        subtitle: `Quantity: ${firstDevice.quantity}`,
        details:
          request.selectedDevices.length > 1
            ? `+ ${request.selectedDevices.length - 1} more device(s)`
            : "",
      };
    }

    return {
      title: "Device Request",
      subtitle: "No device specified",
      details: "",
    };
  };

  const deviceInfo = getDeviceDisplayInfo();

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-start justify-between text-base">
          <div className="flex-1">
            <div className="font-semibold">{deviceInfo.title}</div>
            <div className="text-sm text-muted-foreground">
              {deviceInfo.subtitle}
            </div>
            {deviceInfo.details && (
              <div className="text-xs text-muted-foreground mt-1">
                {deviceInfo.details}
              </div>
            )}
          </div>
          <Badge variant={getStatusBadgeVariant(request.status || "")}>
            {request.status}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Request Details */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-muted-foreground">Request ID:</span>
            <div className="font-medium font-mono text-xs">{request.id}</div>
          </div>
          {request.organizationName && (
            <div>
              <span className="text-muted-foreground">Organization:</span>
              <div className="font-medium">{request.organizationName}</div>
            </div>
          )}
        </div>

        {/* Device Selection Details */}
        {request.selectedDevices && request.selectedDevices.length > 0 && (
          <div className="text-sm">
            <span className="text-muted-foreground">Selected Devices:</span>
            <div className="text-xs mt-1 space-y-1">
              {request.selectedDevices.map((device, index) => (
                <div
                  key={`${device.deviceId}-${index}`}
                  className="flex justify-between"
                >
                  <span>Device ID: {device.deviceId}</span>
                  <span>Qty: {device.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Custom Device Specifications */}
        {request.custom &&
          request.specifications &&
          Object.keys(request.specifications).length > 0 && (
            <div className="text-sm">
              <span className="text-muted-foreground">Specifications:</span>
              <div className="text-xs mt-1 space-y-1">
                {Object.entries(request.specifications).map(([key, value]) => (
                  <div key={key}>
                    <span className="capitalize">{key}:</span> {String(value)}
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Additional Notes */}
        {request.additionalNotes && (
          <div className="text-sm">
            <span className="text-muted-foreground">Notes:</span>
            <div className="text-xs mt-1 line-clamp-2">
              {request.additionalNotes}
            </div>
          </div>
        )}

        {/* Delivery Date */}
        {request.deliveryDate && (
          <div className="text-sm">
            <span className="text-muted-foreground">Delivery Date:</span>
            <div className="font-medium">
              {new Date(request.deliveryDate).toLocaleDateString()}
            </div>
          </div>
        )}

        {/* Configuration Options */}
        <div className="text-xs text-muted-foreground space-y-1">
          {request.extractWindowsHash && <div>✓ Extract Windows Hash</div>}
          {request.enrollInAppleBusinessManager && (
            <div>✓ Enroll in Apple Business Manager</div>
          )}
        </div>

        {/* Review Information */}
        {request.reviewedBy && request.reviewedAt && (
          <div className="text-xs text-muted-foreground border-t pt-2">
            <div>Reviewed by: {request.reviewedBy}</div>
            <div>
              Reviewed on: {new Date(request.reviewedAt).toLocaleDateString()}
            </div>
          </div>
        )}

        {/* Review Notes */}
        {request.reviewNotes && (
          <div className="text-xs text-muted-foreground border-t pt-2">
            <div className="font-medium">Review Notes:</div>
            <div>{request.reviewNotes}</div>
          </div>
        )}

        {/* Action Buttons */}
        {showActions && request.status === "pending" && onUpdateStatus && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-green-600 hover:text-green-700"
              onClick={() => handleStatusUpdate("approved")}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-red-600 hover:text-red-700"
              onClick={() => handleStatusUpdate("rejected")}
            >
              Reject
            </Button>
          </div>
        )}

        {/* Request Date */}
        <div className="text-xs text-muted-foreground pt-2 border-t">
          Requested: {new Date(request.createdAt || "").toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}
