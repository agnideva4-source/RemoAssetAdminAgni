import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  HardDrive,
  Monitor,
  Package,
  User,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import { useDevices } from "@/lib/hooks/useDevices";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";

interface DeviceRequestCardProps {
  request: DeviceRequestWithUser;
  onQuote?: (request: DeviceRequestWithUser) => void;
  onReject?: (request: DeviceRequestWithUser) => void;
  showActions?: boolean;
}

const getStatusConfig = (status: string) => {
  switch (status) {
    case "pending":
      return {
        variant: "secondary" as const,
        icon: Clock,
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
      };
    case "quoted":
      return {
        variant: "default" as const,
        icon: DollarSign,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
      };
    case "rejected":
      return {
        variant: "destructive" as const,
        icon: XCircle,
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
      };
    case "completed":
      return {
        variant: "outline" as const,
        icon: Package,
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      };
    default:
      return {
        variant: "outline" as const,
        icon: AlertCircle,
        color: "text-gray-600",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200",
      };
  }
};

export default function DeviceRequestCard({
  request,
  onQuote,
  onReject,
  showActions = false,
}: DeviceRequestCardProps) {
  const handleQuoteClick = () => {
    if (onQuote) {
      onQuote(request);
    }
  };

  const handleRejectClick = () => {
    if (onReject) {
      onReject(request);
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
        title: `Custom Device Request`,
        subtitle: `Quantity: ${firstDevice?.quantity}`,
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
  const statusConfig = getStatusConfig(request.status || "");

  return (
    <Card className="h-full group border-0 shadow-lg bg-linear-to-br from-white to-gray-50/30 hover:shadow-xl transition-all duration-300 hover:scale-[1.01] backdrop-blur-sm">
      <CardHeader className="pb-4">
        {/* Enhanced Header with Status */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            {/* Device Image/Icon */}
            <div className="relative">
              {deviceInfo.image ? (
                <div className="relative">
                  <Image
                    src={deviceInfo.image}
                    alt={deviceInfo.title}
                    width={56}
                    height={56}
                    className="rounded-xl object-cover shadow-md"
                  />
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary/20 rounded-full border-2 border-white"></div>
                </div>
              ) : (
                <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Monitor className="h-7 w-7 text-primary" />
                </div>
              )}
            </div>

            {/* Device Information */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors duration-200 truncate">
                  {deviceInfo.title}
                </h3>
                {request.custom && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-orange-50 text-orange-600 border-orange-200"
                  >
                    Custom
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                {deviceInfo.subtitle}
              </p>
              {deviceInfo.details && (
                <div className="text-xs text-muted-foreground bg-gray-50 px-2 py-1 rounded border">
                  {deviceInfo.details}
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Status Badge */}
          <div
            className={`p-2 rounded-lg border ${statusConfig.bgColor} ${statusConfig.borderColor}`}
          >
            <statusConfig.icon className={`h-5 w-5 ${statusConfig.color}`} />
          </div>
        </div>

        {/* Status Badge with Label */}
        <div className="flex items-center justify-between">
          <Badge
            variant={statusConfig.variant}
            className={`capitalize font-medium ${statusConfig.color} border-0 text-white`}
          >
            {request.status}
          </Badge>

          {/* Quick Actions Indicator */}
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <span>{request.id}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Enhanced Request Details */}
        <div className="grid grid-cols-1 gap-3 text-sm">
          {request.organizationName && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/20">
              <Building2 className="h-3 w-3 text-primary" />
              <span className="text-sm font-medium">
                {request.organizationName}
              </span>
            </div>
          )}

          {/* Requested By and Delivery Date */}
          <div className="flex items-center gap-4">
            {request.requestedByName &&
              request.requestedByName !== "Employee Not Yet Assigned" && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-3 w-3" />
                  <span className="text-xs">by {request.requestedByName}</span>
                </div>
              )}
            {request.deliveryDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span className="text-xs">
                  Due {new Date(request.deliveryDate).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Device Selection Details */}
        {request.selectedDevices && request.selectedDevices.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-gray-900">
                Selected Devices ({request.selectedDevices.length})
              </span>
            </div>

            <div className="space-y-2 h-[210px] overflow-y-scroll">
              {request.selectedDevices.map((selectedDevice, index) => {
                const device = devicesById.get(selectedDevice.deviceId);
                return device ? (
                  <div
                    key={device.id}
                    className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-lg hover:border-primary/30 transition-all duration-200 hover:shadow-sm"
                  >
                    <div className="relative">
                      <Image
                        src={device.image}
                        alt={device.name}
                        width={40}
                        height={40}
                        className="rounded-lg object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-gray-900 truncate">
                        {device.name}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {device.brand} • {device.processor} • {device.ram} •{" "}
                        {device.diskSpace}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Qty: {selectedDevice.quantity}
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div
                    key={`${selectedDevice.deviceId}-${index}`}
                    className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg"
                  >
                    <span className="text-sm font-medium">
                      Device ID: {selectedDevice.deviceId}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      Qty: {selectedDevice.quantity}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Enhanced Custom Device Specifications */}
        {request.custom &&
          request.specifications &&
          Object.keys(request.specifications).length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-gray-900">
                  Custom Specifications
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {Object.entries(request.specifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-2 bg-blue-50 border border-blue-200 rounded-lg"
                  >
                    <span className="text-xs font-medium text-blue-700 capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}:
                    </span>
                    <span className="text-xs font-semibold text-blue-900">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Admin Project Notes Display */}
        {/* Pending Status: Show only client additionalNotes */}
        {request.status === "pending" && request.additionalNotes && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-gray-900">
                Client Additional Notes
              </span>
            </div>
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-xs text-orange-800">
                {request.additionalNotes}
              </p>
            </div>
          </div>
        )}

        {/* Quoted Status: Show both client additionalNotes and admin quoteNotes */}
        {request.status === "quoted" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-gray-900">Notes</span>
            </div>

            {/* Client Additional Notes */}
            {request.additionalNotes && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-orange-700">
                  Client Additional Requirements
                </h4>
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-xs text-orange-800">
                    {request.additionalNotes}
                  </p>
                </div>
              </div>
            )}

            {/* Admin Quote Notes */}
            {request.quoteNotes && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-green-700">
                  Admin Notes
                </h4>
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-xs text-green-800">{request.quoteNotes}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rejected Status: Show only client additionalNotes */}
        {request.status === "rejected" && request.additionalNotes && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-gray-900">
                Client Additional Notes
              </span>
            </div>
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-xs text-orange-800">
                {request.additionalNotes}
              </p>
            </div>
          </div>
        )}

        {/* Other Statuses (completed): Show admin quoteNotes */}
        {request.status === "completed" && request.quoteNotes && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-gray-900">
                Admin Notes
              </span>
            </div>
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs text-green-800">{request.quoteNotes}</p>
            </div>
          </div>
        )}

        {/* Enhanced Configuration Options */}
        {(request.extractWindowsHash ||
          request.enrollInAppleBusinessManager) && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-gray-900">
                Configuration
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {request.extractWindowsHash && (
                <Badge
                  variant="outline"
                  className="text-xs bg-green-50 text-green-700 border-green-200"
                >
                  ✓ Windows Hash Extraction
                </Badge>
              )}
              {request.enrollInAppleBusinessManager && (
                <Badge
                  variant="outline"
                  className="text-xs bg-blue-50 text-blue-700 border-blue-200"
                >
                  ✓ Apple Business Manager
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Quote Rejected Information - Show prominently like buyback */}
        {request.status === "rejected" && request.quotedPrice && (
          <div className="space-y-2 pt-3">
            <div className="bg-red-50 border-red-200 rounded-lg p-3 border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-800">
                    Quote Rejected
                  </span>
                </div>
                <span className="text-lg font-bold text-red-700 line-through">
                  ${request.quotedPrice.toLocaleString()}
                </span>
              </div>
              {request.quoteNotes && (
                <div className="text-xs text-red-700 bg-red-100 p-2 rounded border border-red-200 mb-2">
                  <span className="font-medium">Quote Notes:</span>{" "}
                  {request.quoteNotes}
                </div>
              )}
              {request.reviewNotes && (
                <div className="text-xs text-red-700 bg-red-100 p-2 rounded border border-red-200">
                  <span className="font-medium">Rejection Reason:</span>{" "}
                  {request.reviewNotes}
                </div>
              )}
              {request.quotedAt && (
                <div className="text-xs text-red-600 mt-2">
                  Originally quoted on{" "}
                  {new Date(request.quotedAt).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Review Information - Show prominently for non-rejected statuses */}
        {request.status !== "rejected" &&
          (request.reviewedBy ||
            request.reviewNotes ||
            (request.status === "quoted" && request.quotedPrice) ||
            (request.status === "completed" && request.quotedPrice)) && (
            <div className="space-y-2 pt-3">
              {(request.reviewedBy || request.reviewedAt) && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  <span>
                    Reviewed by{" "}
                    <span className="font-medium">{request.reviewedBy}</span>
                    {request.reviewedAt && (
                      <>
                        {" "}
                        on {new Date(request.reviewedAt).toLocaleDateString()}
                      </>
                    )}
                  </span>
                </div>
              )}

              {/* Review Notes */}
              {request.reviewNotes && (
                <div
                  className={`p-3 rounded-lg border ${
                    request.status === "quoted" ||
                    request.status === "completed"
                      ? "bg-green-50 border-green-200"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div
                    className={`text-xs font-medium mb-1 flex items-center gap-2 ${
                      request.status === "quoted" ||
                      request.status === "completed"
                        ? "text-green-700"
                        : "text-gray-700"
                    }`}
                  >
                    {(request.status === "quoted" ||
                      request.status === "completed") && (
                      <DollarSign className="h-3 w-3" />
                    )}
                    {request.status === "quoted"
                      ? "Quote Details:"
                      : request.status === "completed"
                      ? "Fulfillment Details:"
                      : "Review Notes:"}
                  </div>
                  <p
                    className={`text-xs ${
                      request.status === "quoted" ||
                      request.status === "completed"
                        ? "text-green-800"
                        : "text-gray-600"
                    }`}
                  >
                    {request.reviewNotes}
                  </p>

                  {/* Show quoted price within review notes section for quoted/completed requests */}
                  {(request.status === "quoted" ||
                    request.status === "completed") &&
                    request.quotedPrice && (
                      <div className="mt-3 pt-3 border-t border-green-200">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-green-700">
                            Quoted Price:
                          </span>
                          <span className="text-lg font-bold text-green-800">
                            ${request.quotedPrice.toLocaleString()}
                          </span>
                        </div>
                        {request.quotedAt && (
                          <div className="text-xs text-green-600 mt-1">
                            Quoted on{" "}
                            {new Date(request.quotedAt).toLocaleDateString()}
                          </div>
                        )}
                        {/* Show admin notes when quote is provided (quoted) or completed */}
                        {request.quoteNotes &&
                          (request.status === "quoted" ||
                            request.status === "completed") && (
                            <div className="text-xs text-green-700 bg-green-100 p-2 rounded border border-green-200 mt-2">
                              <span className="font-medium">Quote Notes:</span>{" "}
                              {request.quoteNotes}
                            </div>
                          )}
                      </div>
                    )}
                </div>
              )}

              {/* Show quoted price section if there are no review notes but there is a quote */}
              {!request.reviewNotes &&
                (request.status === "quoted" ||
                  request.status === "completed") &&
                request.quotedPrice && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">
                          Quoted Price
                        </span>
                      </div>
                      <span className="text-lg font-bold text-green-700">
                        ${request.quotedPrice.toLocaleString()}
                      </span>
                    </div>
                    {request.quotedAt && (
                      <div className="text-xs text-green-600">
                        Quoted on{" "}
                        {new Date(request.quotedAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                )}
            </div>
          )}

        {/* Show review info for rejected requests without quoted price */}
        {request.status === "rejected" &&
          !request.quotedPrice &&
          (request.reviewedBy || request.reviewNotes) && (
            <div className="space-y-2 pt-3">
              {(request.reviewedBy || request.reviewedAt) && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  <span>
                    Reviewed by{" "}
                    <span className="font-medium">{request.reviewedBy}</span>
                    {request.reviewedAt && (
                      <>
                        {" "}
                        on {new Date(request.reviewedAt).toLocaleDateString()}
                      </>
                    )}
                  </span>
                </div>
              )}
              {request.reviewNotes && (
                <div className="p-3 rounded-lg border bg-red-50 border-red-200">
                  <div className="text-xs font-medium mb-1 flex items-center gap-2 text-red-700">
                    <XCircle className="h-3 w-3" />
                    Rejection Reason:
                  </div>
                  <p className="text-xs text-red-800">{request.reviewNotes}</p>
                </div>
              )}
            </div>
          )}

        {/* Enhanced Footer */}
        <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>
            Requested {new Date(request.createdAt || "").toLocaleDateString()}
          </span>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>
              {Math.ceil(
                (Date.now() - new Date(request.createdAt || "").getTime()) /
                  (1000 * 60 * 60 * 24)
              )}{" "}
              days ago
            </span>
          </div>
        </div>

        {/* Enhanced Action Buttons in Footer */}
        {showActions &&
          request.status === "pending" &&
          (onQuote || onReject) && (
            <div className="pt-3">
              <div className="flex gap-2">
                {onQuote && (
                  <Button
                    size="sm"
                    className="flex-1 bg-primary hover:bg-primary/90 transition-all duration-200 hover:shadow-lg"
                    onClick={handleQuoteClick}
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Quote Price
                  </Button>
                )}
                {onReject && (
                  <Button
                    size="sm"
                    variant="destructive"
                    className="flex-1 hover:bg-red-600 transition-all duration-200 hover:shadow-lg"
                    onClick={handleRejectClick}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                )}
              </div>
            </div>
          )}

        {/* Actions for Rejected Requests - Can provide new quote */}
        {showActions && request.status === "rejected" && onQuote && (
          <div className="pt-3">
            <Button
              size="sm"
              variant="outline"
              className="w-full border-primary text-primary hover:bg-primary/10 transition-all duration-200"
              onClick={handleQuoteClick}
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Provide New Quote
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
