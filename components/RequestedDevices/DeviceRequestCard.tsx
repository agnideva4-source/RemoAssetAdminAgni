import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { useDevices } from "@/lib/hooks/useDevices";

interface DeviceRequestCardProps {
  request: DeviceRequestWithUser;
  onQuote?: (request: DeviceRequestWithUser) => void;
  showActions?: boolean;
}

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "pending":
      return "secondary";
    case "quoted":
      return "default";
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

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case "quoted":
      return "bg-primary text-primary-foreground";
    default:
      return "";
  }
};

export default function DeviceRequestCard({
  request,
  onQuote,
  showActions = false,
}: DeviceRequestCardProps) {
  const handleQuoteClick = () => {
    if (onQuote) {
      onQuote(request);
    }
  };

  // Get all devices for lookup
  const { data: allDevices } = useDevices();
  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  // Get device data for the first selected device (if any)
  const firstDevice = request.selectedDevices?.[0];
  const deviceData = firstDevice ? devicesById.get(firstDevice.deviceId) : null;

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

    if (
      request.selectedDevices &&
      request.selectedDevices.length > 0 &&
      deviceData
    ) {
      return {
        title: deviceData.name,
        subtitle: `${deviceData.brand} • ${deviceData.processor} • ${deviceData.ram} • ${deviceData.diskSpace}`,
        details: `Display: ${deviceData.displaySize}`,
        image: deviceData.image,
        brand: deviceData.brand,
      };
    }

    if (request.selectedDevices && request.selectedDevices.length > 0) {
      return {
        title: `Device ID: ${firstDevice!.deviceId}`,
        subtitle: `Quantity: ${firstDevice!.quantity}`,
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
            <div className="flex items-start gap-3">
              {deviceInfo.image && (
                <Image
                  src={deviceInfo.image}
                  alt={deviceInfo.title}
                  width={48}
                  height={48}
                  className="shrink-0"
                />
              )}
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
            </div>
          </div>
          <Badge
            variant={getStatusBadgeVariant(request.status || "")}
            className={getStatusBadgeColor(request.status || "")}
          >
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
            <span className="text-muted-foreground font-medium">
              Selected Devices:
            </span>
            <div className="mt-2 space-y-2">
              {request.selectedDevices.map((selectedDevice, index) => {
                const device = devicesById.get(selectedDevice.deviceId);
                return device ? (
                  <div
                    key={device.id}
                    className="flex items-center gap-3 p-2 bg-muted rounded"
                  >
                    <Image
                      src={device.image}
                      alt={device.name}
                      width={32}
                      height={32}
                      className="flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{device.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {device.brand} • {device.processor} • {device.ram}
                      </div>
                    </div>
                    <span className="text-xs font-medium">
                      Qty: {selectedDevice.quantity}
                    </span>
                  </div>
                ) : (
                  <div
                    key={`${selectedDevice.deviceId}-${index}`}
                    className="flex justify-between p-2 bg-muted rounded"
                  >
                    <span>Device ID: {selectedDevice.deviceId}</span>
                    <span className="font-medium">
                      Qty: {selectedDevice.quantity}
                    </span>
                  </div>
                );
              })}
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

        {/* Quote Information */}
        {request.status === "quoted" && request.quotedPrice && (
          <div className="text-sm border-t pt-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">Quoted Price:</span>
              <span className="font-semibold text-green-600">
                ${request.quotedPrice}
              </span>
            </div>
            {request.quotedAt && (
              <div className="text-xs text-muted-foreground mb-2">
                Quoted on: {new Date(request.quotedAt).toLocaleDateString()}
              </div>
            )}
            {request.quoteNotes && (
              <div className="text-xs text-muted-foreground">
                <span className="font-medium">Notes:</span> {request.quoteNotes}
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        {showActions && request.status === "pending" && onQuote && (
          <div className="pt-2 border-t">
            <Button size="sm" className="w-full" onClick={handleQuoteClick}>
              Quote Price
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
