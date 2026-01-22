import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import { useDevices } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import {
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Monitor,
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

  // Get device count and total quantity
  const deviceCount = request.selectedDevices?.length || 0;
  const totalQuantity = request.selectedDevices?.reduce((sum, d) => sum + (d.quantity || 1), 0) || 0;

  // Get all unique countries from selected devices and request level
  const getUniqueCountries = () => {
    const countrySet = new Set<string>();
    
    // Add request-level country
    if (request.country) countrySet.add(request.country);
    if (request.employeeCountry) countrySet.add(request.employeeCountry);
    
    // Add per-device countries
    request.selectedDevices?.forEach((device) => {
      if (device.country) countrySet.add(device.country);
    });
    
    // Convert country codes to names
    return Array.from(countrySet).map((code) => {
      const country = countries.find((c) => c.code === code);
      return country?.name || code;
    });
  };
  
  const uniqueCountries = getUniqueCountries();

  // Get first device info for display
  const getFirstDeviceInfo = () => {
    if (!request.selectedDevices || request.selectedDevices.length === 0) return null;
    
    const firstSelected = request.selectedDevices[0];
    // Try deviceDetails first, then lookup
    const deviceDetails = firstSelected.deviceDetails;
    const device = deviceDetails || devicesById.get(firstSelected.deviceId);
    
    return device || null;
  };
  
  const firstDevice = getFirstDeviceInfo();

  // Format device information for display
  const getDeviceDisplayInfo = () => {
    if (request.custom && request.deviceType) {
      return {
        title: request.deviceType,
        subtitle: "Custom Device Request",
      };
    }

    if (request.selectedDevices && deviceCount > 0 && firstDevice) {
      const moreCount = deviceCount - 1;
      
      return {
        title: firstDevice.name,
        subtitle: `${firstDevice.brand} • ${firstDevice.ram} • ${firstDevice.diskSpace}`,
        moreDevices: moreCount > 0 ? `+${moreCount} more` : null,
      };
    }

    if (request.selectedDevices && deviceCount > 0) {
      return {
        title: "Device Request",
        subtitle: `${deviceCount} device(s) selected`,
        moreDevices: null,
      };
    }

    return {
      title: "Device Request",
      subtitle: "No device specified",
      moreDevices: null,
    };
  };

  const deviceInfo = getDeviceDisplayInfo();

  return (
    <Card
      className="h-full group shadow-sm cursor-pointer hover:shadow-md transition-shadow w-full max-w-full overflow-hidden border border-gray-100"
      onClick={handleCardClick}
    >
      <CardHeader className="pb-3 px-4 pt-4 relative overflow-hidden max-w-full">
        {/* Clean Header with Status */}
        <div className="flex items-start gap-3 max-w-full">
          {/* Device Image/Icon */}
          <div className="relative shrink-0">
            {firstDevice?.image ? (
              <Image
                src={firstDevice.image}
                alt={firstDevice.name}
                width={48}
                height={48}
                className="object-contain size-12 rounded-lg"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Monitor className="h-5 w-5 text-primary" />
              </div>
            )}
          </div>

          {/* Device Information */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                <h3 className="font-semibold text-sm sm:text-base text-gray-900 group-hover:text-primary transition-colors duration-200 line-clamp-1">
                  {deviceInfo.title}
                </h3>
                {deviceInfo.moreDevices && (
                  <Badge 
                    variant="outline"
                    className="shrink-0 text-[9px] px-1.5 py-0 bg-gray-100 text-gray-600 border-gray-200 h-fit"
                  >
                    {deviceInfo.moreDevices}
                  </Badge>
                )}
                {request.custom && (
                  <Badge 
                    variant="outline"
                    className="shrink-0 text-[9px] px-1.5 py-0 bg-orange-50 text-orange-600 border-orange-200"
                  >
                    Custom
                  </Badge>
                )}
              </div>
              {/* Status Badge */}
              <Badge 
                className={`shrink-0 text-[10px] px-2 py-0.5 capitalize ${
                  request.status === "pending" 
                    ? "bg-orange-500 text-white" 
                    : request.status === "rejected"
                    ? "bg-red-500 text-white"
                    : request.status === "quoted"
                    ? "bg-blue-500 text-white"
                    : "bg-green-500 text-white"
                }`}
              >
                {request.status}
              </Badge>
            </div>
            
            <p className="text-xs text-muted-foreground line-clamp-1 mb-1">
              {deviceInfo.subtitle}
            </p>

            {/* Country and Due Date inline */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              {uniqueCountries.length > 0 && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-blue-500 shrink-0" />
                  <span className="truncate max-w-[150px]">
                    {uniqueCountries.length === 1 
                      ? uniqueCountries[0] 
                      : `${uniqueCountries.length} countries`}
                  </span>
                </div>
              )}
              {request.deliveryDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3 shrink-0" />
                  <span>Due {new Date(request.deliveryDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 px-4 pb-4 pt-0 relative overflow-hidden max-w-full">
        {/* Requester Info */}
        {request.requestedByName &&
          request.requestedByName !== "Employee Not Yet Assigned" && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <User className="h-3 w-3" />
              <span>by {request.requestedByName}</span>
            </div>
          )}

        {/* Selected Devices - Compact View */}
        {request.selectedDevices && request.selectedDevices.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium text-gray-700">
                Selected Devices ({request.selectedDevices.length})
              </div>
              {totalQuantity > 0 && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 bg-blue-50 text-blue-600 border-blue-200 h-fit">
                  {totalQuantity} {totalQuantity === 1 ? 'unit' : 'units'}
                </Badge>
              )}
            </div>
            <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
              {request.selectedDevices.map((selectedDevice, index) => {
                // Try to get device from deviceDetails first, then from lookup
                const deviceDetails = selectedDevice.deviceDetails;
                const device = deviceDetails || devicesById.get(selectedDevice.deviceId);
                const deviceCountry = selectedDevice.country 
                  ? countries.find((c) => c.code === selectedDevice.country)?.name || selectedDevice.country
                  : null;
                
                return device ? (
                  <div
                    key={`${selectedDevice.deviceId}-${index}`}
                    className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
                  >
                    <Image
                      src={device.image}
                      alt={device.name}
                      width={32}
                      height={32}
                      className="rounded object-contain size-8"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-gray-900 truncate">
                        {device.name}
                      </div>
                      <div className="text-[10px] text-muted-foreground truncate">
                        {device.brand} • {device.ram} • {device.diskSpace}
                        {deviceCountry && uniqueCountries.length > 1 && ` • ${deviceCountry}`}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">
                      Qty: {selectedDevice.quantity}
                    </Badge>
                  </div>
                ) : (
                  <div
                    key={`${selectedDevice.deviceId}-${index}`}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <span className="text-xs text-gray-600">
                        Device: {selectedDevice.deviceId.slice(0, 8)}...
                      </span>
                      {deviceCountry && uniqueCountries.length > 1 && (
                        <span className="text-[10px] text-muted-foreground ml-2">
                          {deviceCountry}
                        </span>
                      )}
                    </div>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">
                      Qty: {selectedDevice.quantity}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Assignment Type - Compact */}
        {request.assignmentType && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Type:</span>
            <span className="font-medium text-gray-700 capitalize">
              {request.assignmentType === "inventory" 
                ? "Inventory" 
                : request.assignmentType === "employee" 
                ? "Employee" 
                : request.assignmentType === "office_location"
                ? "Office"
                : request.assignmentType}
            </span>
          </div>
        )}

        {/* Quote/Rejection Info - Compact */}
        {request.status === "rejected" && request.reviewNotes && (
          <div className="p-2 bg-red-50 border border-red-100 rounded-lg">
            <div className="flex items-center gap-1.5 text-xs text-red-700">
              <XCircle className="h-3 w-3" />
              <span className="font-medium">Rejection Reason:</span>
            </div>
            <p className="text-xs text-red-600 mt-1 line-clamp-2">
              {request.reviewNotes}
            </p>
          </div>
        )}

        {/* Quoted Price - Compact */}
        {(request.status === "quoted" || request.status === "completed") &&
          request.quotedPrice && (
            <div className="flex items-center justify-between p-2 bg-green-50 border border-green-100 rounded-lg">
              <div className="flex items-center gap-1.5 text-xs text-green-700">
                <DollarSign className="h-3 w-3" />
                <span className="font-medium">Quoted Price</span>
              </div>
              <span className="text-sm font-bold text-green-700">
                ${request.quotedPrice.toLocaleString()}
              </span>
            </div>
          )}

        {/* Footer - Timestamp */}
        <div className="flex items-center justify-between pt-2 text-[10px] text-muted-foreground border-t border-gray-100">
          <span>
            Requested {new Date(request.createdAt || "").toLocaleDateString()}
          </span>
          <div className="flex items-center gap-1">
            <Clock className="h-2.5 w-2.5" />
            <span>
              {Math.ceil(
                (Date.now() - new Date(request.createdAt || "").getTime()) /
                  (1000 * 60 * 60 * 24)
              )}{" "}
              days ago
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        {showActions &&
          request.status === "pending" &&
          (onQuote || onReject) && (
            <div className="flex gap-2 pt-1">
              {onQuote && (
                <Button
                  className="flex-1 bg-primary hover:bg-primary/90 text-xs h-9"
                  onClick={handleQuoteClick}
                  disabled={isQuoteLoading}
                >
                  {isQuoteLoading ? (
                    <>
                      <div className="h-3 w-3 mr-1.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <DollarSign className="h-3 w-3 mr-1.5" />
                      Quote Price
                    </>
                  )}
                </Button>
              )}
              {onReject && (
                <Button
                  variant="destructive"
                  className="flex-1 text-xs h-9"
                  onClick={handleRejectClick}
                >
                  <XCircle className="h-3 w-3 mr-1.5" />
                  Reject
                </Button>
              )}
            </div>
          )}

        {/* Rejected - New Quote Button */}
        {showActions && request.status === "rejected" && onQuote && (
          <Button
            size="sm"
            variant="outline"
            className="w-full border-primary text-primary hover:bg-primary/10 text-xs h-9"
            onClick={handleQuoteClick}
            disabled={isQuoteLoading}
          >
            {isQuoteLoading ? (
              <>
                <div className="h-3 w-3 mr-1.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <DollarSign className="h-3 w-3 mr-1.5" />
                Provide New Quote
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
