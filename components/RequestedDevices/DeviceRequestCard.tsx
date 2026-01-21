import { AssignmentTypeBadge } from "@/components/ui/AssignmentTypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import { NotesSection } from "@/components/ui/NotesSection";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useDevices } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import {
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  HardDrive,
  MapPin,
  Monitor,
  Package,
  Recycle,
  User,
  XCircle,
} from "lucide-react";

interface DeviceRequestCardProps {
  request: DeviceRequestWithUser;
  onQuote?: (request: DeviceRequestWithUser) => void;
  onReject?: (request: DeviceRequestWithUser) => void;
  onViewDetails?: (request: DeviceRequestWithUser) => void;
  showActions?: boolean;
  isQuoteLoading?: boolean;
}

export default function DeviceRequestCard({
  request,
  onQuote,
  onReject,
  onViewDetails,
  showActions = false,
  isQuoteLoading = false,
}: DeviceRequestCardProps) {
  const handleQuoteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (onQuote) {
      onQuote(request);
    }
  };

  const handleRejectClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (onReject) {
      onReject(request);
    }
  };

  const handleCardClick = () => {
    if (onViewDetails) {
      onViewDetails(request);
    }
  };

  // Get all devices for lookup
  const { data: allDevices } = useDevices();
  const { data: countries = [] } = useCountries();
  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  // Get full country name from country code
  const countryCode = request.country || request.employeeCountry;
  const countryName = countryCode
    ? countries.find((c) => c.code === countryCode)?.name || countryCode
    : null;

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

  return (
    <Card
      className="h-full group shadow-none cursor-pointer hover:shadow-md transition-shadow w-full max-w-full overflow-hidden"
      onClick={handleCardClick}
    >
      <CardHeader className="pb-4 px-3 sm:px-4 md:px-6 relative overflow-hidden max-w-full">
        {/* Enhanced Header with Status */}
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-2 sm:gap-3 md:gap-3 lg:gap-4 max-w-full">
          <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0 pr-0 lg:pr-1 xl:pr-2 2xl:pr-3 max-w-full overflow-visible lg:overflow-hidden">
            {/* Device Image/Icon */}
            <div className="relative shrink-0">
              {deviceInfo.image ? (
                <Image
                  src={deviceInfo.image}
                  alt={deviceInfo.title}
                  width={56}
                  height={56}
                  className="object-contain size-20"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Monitor className="h-7 w-7 text-primary" />
                </div>
              )}
            </div>

            {/* Device Information */}
            <div className="flex-1 min-w-0 max-w-full overflow-visible lg:overflow-hidden">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="font-bold text-base sm:text-lg lg:text-lg group-hover:text-primary transition-colors duration-200 break-words">
                  {deviceInfo.title}
                </h3>
                {request.custom && (
                  <Badge
                    variant="outline"
                    className="hidden xl:inline-flex text-xs bg-orange-50 text-orange-600 border-orange-200 shrink-0"
                  >
                    Custom
                  </Badge>
                )}
              </div>
              
              {/* Badges below device name for 1200px-1400px (using xl:1280px as closest match) */}
              <div className="hidden xl:flex 2xl:hidden items-center gap-1 sm:gap-1 md:gap-1 lg:gap-1.5 flex-wrap mb-1">
                {/* Country Badge */}
                {countryName && (
                  <div className="flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] md:text-[10px] lg:text-[11px] text-gray-600 bg-blue-50 px-1 sm:px-1.5 py-0.5 rounded-md border border-blue-200 shrink-0 min-w-0 max-w-[120px] sm:max-w-[140px] md:max-w-[160px] overflow-hidden">
                    <MapPin className="h-2 w-2 sm:h-2.5 sm:w-2.5 md:h-2.5 md:w-2.5 lg:h-3 lg:w-3 text-blue-500 shrink-0" />
                    <span className="font-medium text-blue-700 whitespace-nowrap truncate min-w-0">
                      {countryName}
                    </span>
                  </div>
                )}
                {/* Order Type Badge */}
                <Badge
                  variant="outline"
                  className={`text-[9px] sm:text-[10px] md:text-[10px] lg:text-[11px] font-medium px-1 sm:px-1.5 py-0.5 flex items-center shrink-0 min-w-0 ${
                    request.orderType === "refurbished"
                      ? "bg-amber-50 text-amber-700 border-amber-300"
                      : "bg-blue-50 text-blue-700 border-blue-300"
                  }`}
                >
                  {request.orderType === "refurbished" ? (
                    <>
                      <Recycle className="h-2 w-2 sm:h-2.5 sm:w-2.5 md:h-2.5 md:w-2.5 lg:h-3 lg:w-3 mr-0.5 shrink-0" />
                      <span className="whitespace-nowrap">Refurbished</span>
                    </>
                  ) : (
                    <span className="whitespace-nowrap">Factory New</span>
                  )}
                </Badge>
                <Badge className="text-white text-[9px] sm:text-[10px] md:text-[10px] lg:text-[11px] px-1 sm:px-1.5 py-0.5 flex items-center shrink-0 whitespace-nowrap min-w-0">{request.status}</Badge>
              </div>

              <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                {deviceInfo.subtitle}
              </p>
              {deviceInfo.details && (
                <div className="text-[10px] sm:text-xs text-dark-text-inverse break-words">
                  {deviceInfo.details}
                </div>
              )}

              <div className="text-[9px] sm:text-[10px] md:text-[10px] lg:text-[9px] xl:text-[10px] 2xl:text-xs text-dark-text-inverse whitespace-nowrap overflow-x-auto lg:overflow-x-visible max-w-full">
                <span className="inline-block">ID: {request.id}</span>
              </div>
            </div>
          </div>

          {/* Badges Container - Right side for mobile/tablet/laptop, hidden for xl (1280px+), shown again for 2xl (1536px+) */}
          <div className="flex xl:hidden 2xl:flex items-center gap-1 sm:gap-1 md:gap-1 lg:gap-1.5 flex-wrap shrink-0 max-w-full min-w-0">
            {/* Country Badge */}
            {countryName && (
              <div className="flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] md:text-[10px] lg:text-[11px] text-gray-600 bg-blue-50 px-1 sm:px-1.5 py-0.5 rounded-md border border-blue-200 shrink-0 min-w-0 max-w-[120px] sm:max-w-[140px] md:max-w-[160px] overflow-hidden">
                <MapPin className="h-2 w-2 sm:h-2.5 sm:w-2.5 md:h-2.5 md:w-2.5 lg:h-3 lg:w-3 text-blue-500 shrink-0" />
                <span className="font-medium text-blue-700 whitespace-nowrap truncate min-w-0">
                  {countryName}
                </span>
              </div>
            )}
            {/* Order Type Badge */}
            <Badge
              variant="outline"
              className={`text-[9px] sm:text-[10px] md:text-[10px] lg:text-[11px] font-medium px-1 sm:px-1.5 py-0.5 flex items-center shrink-0 min-w-0 ${
                request.orderType === "refurbished"
                  ? "bg-amber-50 text-amber-700 border-amber-300"
                  : "bg-blue-50 text-blue-700 border-blue-300"
              }`}
            >
              {request.orderType === "refurbished" ? (
                <>
                  <Recycle className="h-2 w-2 sm:h-2.5 sm:w-2.5 md:h-2.5 md:w-2.5 lg:h-3 lg:w-3 mr-0.5 shrink-0" />
                  <span className="whitespace-nowrap">Refurbished</span>
                </>
              ) : (
                <span className="whitespace-nowrap">Factory New</span>
              )}
            </Badge>
            <Badge className="text-white text-[9px] sm:text-[10px] md:text-[10px] lg:text-[11px] px-1 sm:px-1.5 py-0.5 flex items-center shrink-0 whitespace-nowrap min-w-0">{request.status}</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 sm:space-y-4 px-3 sm:px-4 md:px-6 relative overflow-hidden max-w-full">
        {/* Enhanced Request Details */}
        <div className="grid grid-cols-1 gap-3 text-sm">
          {/* Requested By, Delivery Date, and Assignment Type */}
          <div className="flex items-center gap-2 sm:gap-3 md:gap-3 lg:gap-4 flex-wrap max-w-full">
            {request.requestedByName &&
              request.requestedByName !== "Employee Not Yet Assigned" && (
                <div className="flex items-center gap-1 sm:gap-2 text-muted-foreground shrink-0">
                  <User className="h-3 w-3 shrink-0" />
                  <span className="text-[10px] sm:text-xs whitespace-nowrap">by {request.requestedByName}</span>
                </div>
              )}
            {request.deliveryDate && (
              <div className="flex items-center gap-1 sm:gap-2 text-muted-foreground shrink-0">
                <Calendar className="h-3 w-3 shrink-0" />
                <span className="text-[10px] sm:text-xs whitespace-nowrap">
                  Due {new Date(request.deliveryDate).toLocaleDateString()}
                </span>
              </div>
            )}
            {request.assignmentType && (
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <AssignmentTypeBadge assignmentType={request.assignmentType} />
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Device Selection Details */}
        {request.selectedDevices && request.selectedDevices.length > 0 && (
          <div className="space-y-3">
            <SectionHeader
              icon={Package}
              title={`Selected Devices (${request.selectedDevices.length})`}
              className="text-sm"
            />

            <div className="space-y-2 h-[210px] overflow-y-scroll">
              {request.selectedDevices.map((selectedDevice, index) => {
                const device = devicesById.get(selectedDevice.deviceId);
                return device ? (
                  <div
                    key={`${selectedDevice.deviceId}-${index}`}
                    className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-lg hover:border-primary/30 transition-all duration-200 hover:shadow-sm"
                  >
                    <div className="relative">
                      <Image
                        src={device.image}
                        alt={device.name}
                        width={40}
                        height={40}
                        className="rounded-lg object-contain size-12"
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

        {/* Assignment Details */}
        {request.assignmentType && (
          <div className="space-y-3">
            <SectionHeader
              icon={Package}
              title="Assignment Details"
              className="text-sm"
            />
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-blue-900">
                  Type:{" "}
                </span>
                <AssignmentTypeBadge assignmentType={request.assignmentType} />
              </div>
              {/* Inventory Assignment - Show Country */}
              {request.assignmentType === "inventory" && countryName && (
                <div className="text-xs text-blue-800 mt-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span className="font-medium">Country: </span>
                  {countryName}
                </div>
              )}
              {request.assignmentType === "employee" && request.employeeId && (
                <div className="text-xs text-blue-800 mt-1">
                  <span className="font-medium">Employee ID: </span>
                  {request.employeeId}
                </div>
              )}
              {request.assignmentType === "employee" && countryName && (
                <div className="text-xs text-blue-800 mt-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span className="font-medium">Employee Country: </span>
                  {countryName}
                </div>
              )}
              {request.assignmentType === "office_location" &&
                request.officeAddress && (
                  <div className="text-xs text-blue-800 mt-1">
                    <span className="font-medium">Office Address: </span>
                    {request.officeAddress}
                  </div>
                )}
              {request.assignmentType === "office_location" &&
                request.selectedOfficeLocationId && (
                  <div className="text-xs text-blue-800 mt-1">
                    <span className="font-medium">Office Location ID: </span>
                    {request.selectedOfficeLocationId}
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Enhanced Custom Device Specifications */}
        {request.custom &&
          request.specifications &&
          Object.keys(request.specifications).length > 0 && (
            <div className="space-y-3">
              <SectionHeader
                icon={HardDrive}
                title="Custom Specifications"
                className="text-sm"
              />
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
          <NotesSection
            title="Client Additional Notes"
            notes={request.additionalNotes}
            className="space-y-3"
          />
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
          <NotesSection
            title="Client Additional Notes"
            notes={request.additionalNotes}
            className="space-y-3"
          />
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
            <div className="flex gap-2 max-w-full overflow-hidden">
              {onQuote && (
                <Button
                  className="flex-1 min-w-0 bg-primary hover:bg-primary/90 transition-all duration-200 hover:shadow-lg text-xs sm:text-sm px-2 sm:px-4 py-2 h-9 sm:h-10 cursor-pointer"
                  onClick={handleQuoteClick}
                  disabled={isQuoteLoading}
                >
                  {isQuoteLoading ? (
                    <>
                      <div className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 shrink-0 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span className="truncate">Processing...</span>
                    </>
                  ) : (
                    <>
                      <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 shrink-0" />
                      <span className="truncate">Quote Price</span>
                    </>
                  )}
                </Button>
              )}
              {onReject && (
                <Button
                  variant="destructive"
                  className="flex-1 min-w-0 hover:bg-red-600 transition-all duration-200 hover:shadow-lg text-xs sm:text-sm px-2 sm:px-4 py-2 h-9 sm:h-10 cursor-pointer"
                  onClick={handleRejectClick}
                >
                  <XCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 shrink-0" />
                  <span className="truncate">Reject</span>
                </Button>
              )}
            </div>
          )}

        {/* Actions for Rejected Requests - Can provide new quote */}
        {showActions && request.status === "rejected" && onQuote && (
          <div className="pt-3 max-w-full overflow-hidden">
            <Button
              size="sm"
              variant="outline"
              className="w-full max-w-full border-primary text-primary hover:bg-primary/10 transition-all duration-200 text-xs sm:text-sm px-2 sm:px-4 py-2 h-9 sm:h-10 cursor-pointer"
              onClick={handleQuoteClick}
              disabled={isQuoteLoading}
            >
              {isQuoteLoading ? (
                <>
                  <div className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 shrink-0 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="truncate">Processing...</span>
                </>
              ) : (
                <>
                  <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 shrink-0" />
                  <span className="truncate">Provide New Quote</span>
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
