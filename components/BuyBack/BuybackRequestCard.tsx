import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  Package,
  Smartphone,
  User,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { BuybackRequestWithOrg } from "@/lib/interface/buyback";

interface BuybackRequestCardProps {
  request: BuybackRequestWithOrg;
  onProvideQuote?: (request: BuybackRequestWithOrg) => void;
  onUpdateStatus?: (request: BuybackRequestWithOrg) => void;
  showActions?: boolean;
}

const getStatusConfig = (
  status: string,
): {
  variant: "default" | "destructive" | "outline" | "secondary";
  icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
} => {
  switch (status) {
    case "pending":
      return {
        variant: "secondary",
        icon: Clock,
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
      };
    case "under_review":
      return {
        variant: "default",
        icon: AlertCircle,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
      };
    case "quote_provided":
      return {
        variant: "default",
        icon: DollarSign,
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
      };
    case "quote_accepted":
      return {
        variant: "outline",
        icon: CheckCircle,
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      };
    case "quote_rejected":
      return {
        variant: "destructive",
        icon: XCircle,
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
      };
    case "pickup_scheduled":
      return {
        variant: "default",
        icon: Calendar,
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
      };
    case "completed":
      return {
        variant: "outline",
        icon: Package,
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      };
    case "cancelled":
      return {
        variant: "outline",
        icon: XCircle,
        color: "text-gray-600",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200",
      };
    default:
      return {
        variant: "outline",
        icon: AlertCircle,
        color: "text-gray-600",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200",
      };
  }
};

const getConditionColor = (condition: string) => {
  switch (condition) {
    case "excellent":
      return "bg-green-50 text-green-700 border-green-200";
    case "good":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "fair":
      return "bg-yellow-50 text-yellow-700 border-yellow-200";
    case "poor":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
};

export default function BuybackRequestCard({
  request,
  onProvideQuote,
  onUpdateStatus,
  showActions = false,
}: BuybackRequestCardProps) {
  const handleQuoteClick = () => {
    if (onProvideQuote) {
      onProvideQuote(request);
    }
  };

  const handleUpdateStatusClick = () => {
    if (onUpdateStatus) {
      onUpdateStatus(request);
    }
  };

  const statusConfig = getStatusConfig(request.status || "");

  return (
    <Card className="h-full group border-0 shadow-lg bg-linear-to-br from-white to-gray-50/30 hover:shadow-xl transition-all duration-300 hover:scale-[1.01] backdrop-blur-sm">
      <CardHeader className="pb-4">
        {/* Enhanced Header with Status */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            {/* Device Icon */}
            <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Smartphone className="h-7 w-7 text-primary" />
            </div>

            {/* Device Information */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors duration-200">
                  {request.brand} {request.modelName}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                {request.deviceType}
              </p>
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={`text-xs ${getConditionColor(request.overallCondition)}`}
                >
                  {request.overallCondition}
                </Badge>
                {request.isFullyFunctional && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-green-50 text-green-600 border-green-200"
                  >
                    Functional
                  </Badge>
                )}
              </div>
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
            {request.status.replace(/_/g, " ")}
          </Badge>

          {/* Quick Info */}
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <span>{request.id.slice(0, 8)}...</span>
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

          {/* Requested By */}
          {request.requestedByName && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-3 w-3" />
              <span className="text-xs">by {request.requestedByName}</span>
            </div>
          )}
        </div>

        {/* Device Specifications */}
        {(request.processor || request.ram || request.storage) && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-900">
                Specifications
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs">
                {request.processor && (
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                    <span className="text-muted-foreground">Processor:</span>
                    <span className="font-medium">{request.processor}</span>
                  </div>
                )}
                {request.ram && (
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                    <span className="text-muted-foreground">RAM:</span>
                    <span className="font-medium">{request.ram}</span>
                  </div>
                )}
                {request.storage && (
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                    <span className="text-muted-foreground">Storage:</span>
                    <span className="font-medium">{request.storage}</span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Condition Details */}
        {(request.batteryHealth || request.screenCondition) && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-900">Condition</div>
              <div className="grid grid-cols-1 gap-2 text-xs">
                {request.batteryHealth &&
                  request.batteryHealth !== "not_applicable" && (
                    <div className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                      <span className="text-muted-foreground">Battery:</span>
                      <Badge
                        variant="outline"
                        className={`text-xs ${getConditionColor(request.batteryHealth)}`}
                      >
                        {request.batteryHealth}
                      </Badge>
                    </div>
                  )}
                {request.screenCondition && (
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                    <span className="text-muted-foreground">Screen:</span>
                    <span className="font-medium">
                      {request.screenCondition}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Reason & Method */}
        <Separator />
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-blue-50 rounded border border-blue-200">
            <span className="text-xs text-blue-700 font-medium">Reason:</span>
            <span className="text-xs text-blue-900">{request.reason}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-purple-50 rounded border border-purple-200">
            <span className="text-xs text-purple-700 font-medium">Method:</span>
            <span className="text-xs text-purple-900">
              {request.preferredBuybackMethod}
            </span>
          </div>
        </div>

        {/* Device Photos */}
        {request.devicePhotos && request.devicePhotos.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-gray-900">
                  Device Photos ({request.devicePhotos.length})
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {request.devicePhotos.slice(0, 4).map((photo, index) => (
                  <div
                    key={photo}
                    className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 hover:border-primary/50 transition-all cursor-pointer group"
                  >
                    <Image
                      src={photo}
                      alt={`Device ${index + 1}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                ))}
              </div>
              {request.devicePhotos.length > 4 && (
                <div className="text-xs text-muted-foreground text-center">
                  +{request.devicePhotos.length - 4} more photos
                </div>
              )}
            </div>
          </>
        )}

        {/* Additional Notes */}
        {request.additionalNotes && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-gray-900">Notes</span>
              </div>
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800 line-clamp-3">
                  {request.additionalNotes}
                </p>
              </div>
            </div>
          </>
        )}

        {/* Quote Information - Awaiting Response */}
        {request.status === "quote_provided" && (request.quotedMinPrice || request.quotedPrice) && (
          <>
            <Separator />
            <div className="space-y-2 pt-3 bg-purple-50 border-purple-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-800">
                    Quote Sent - Awaiting Response
                  </span>
                </div>
                <span className="text-lg font-bold text-purple-700">
                  {request.quotedMinPrice && request.quotedMaxPrice
                    ? `$${request.quotedMinPrice.toLocaleString()} - $${request.quotedMaxPrice.toLocaleString()}`
                    : request.quotedPrice
                      ? `$${request.quotedPrice.toLocaleString()}`
                      : "N/A"}
                </span>
              </div>
              {request.quoteNotes && (
                <div className="text-xs text-purple-700 bg-purple-100 p-2 rounded border border-purple-200">
                  <span className="font-medium">Notes:</span>{" "}
                  {request.quoteNotes}
                </div>
              )}
              {request.quoteValidUntil && (
                <div className="text-xs text-purple-600 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Valid until{" "}
                  {new Date(request.quoteValidUntil).toLocaleDateString()}
                </div>
              )}
            </div>
          </>
        )}

        {/* Quote Accepted Information */}
        {request.status === "quote_accepted" && (request.quotedMinPrice || request.quotedPrice) && (
          <>
            <Separator />
            <div className="space-y-2 pt-3 bg-green-50 border-green-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800">
                    Quote Accepted
                  </span>
                </div>
                <span className="text-lg font-bold text-green-700">
                  {request.quotedMinPrice && request.quotedMaxPrice
                    ? `$${request.quotedMinPrice.toLocaleString()} - $${request.quotedMaxPrice.toLocaleString()}`
                    : request.quotedPrice
                      ? `$${request.quotedPrice.toLocaleString()}`
                      : "N/A"}
                </span>
              </div>
              {request.quoteNotes && (
                <div className="text-xs text-green-700 bg-green-100 p-2 rounded border border-green-200">
                  <span className="font-medium">Quote Notes:</span>{" "}
                  {request.quoteNotes}
                </div>
              )}
              {request.userResponseNotes && (
                <div className="text-xs text-green-700 bg-green-100 p-2 rounded border border-green-200">
                  <span className="font-medium">User Response:</span>{" "}
                  {request.userResponseNotes}
                </div>
              )}
            </div>
          </>
        )}

        {/* Quote Rejected Information */}
        {request.status === "quote_rejected" && (request.quotedMinPrice || request.quotedPrice) && (
          <>
            <Separator />
            <div className="space-y-2 pt-3 bg-red-50 border-red-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-800">
                    Quote Rejected
                  </span>
                </div>
                <span className="text-lg font-bold text-red-700 line-through">
                  {request.quotedMinPrice && request.quotedMaxPrice
                    ? `$${request.quotedMinPrice.toLocaleString()} - $${request.quotedMaxPrice.toLocaleString()}`
                    : request.quotedPrice
                      ? `$${request.quotedPrice.toLocaleString()}`
                      : "N/A"}
                </span>
              </div>
              {request.quoteNotes && (
                <div className="text-xs text-red-700 bg-red-100 p-2 rounded border border-red-200">
                  <span className="font-medium">Quote Notes:</span>{" "}
                  {request.quoteNotes}
                </div>
              )}
              {request.userResponseNotes && (
                <div className="text-xs text-red-700 bg-red-100 p-2 rounded border border-red-200">
                  <span className="font-medium">Rejection Reason:</span>{" "}
                  {request.userResponseNotes}
                </div>
              )}
            </div>
          </>
        )}

        {/* Pickup Details */}
        {request.status === "pickup_scheduled" && request.pickupDate && (
          <>
            <Separator />
            <div className="space-y-2 bg-orange-50 border-orange-200 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">
                  Pickup Scheduled
                </span>
              </div>
              <div className="text-xs text-orange-700">
                <div>
                  Date: {new Date(request.pickupDate).toLocaleDateString()}
                </div>
                {request.pickupTime && <div>Time: {request.pickupTime}</div>}
                {request.pickupAddress && (
                  <div>Address: {request.pickupAddress}</div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Review Notes */}
        {request.reviewNotes && (
          <>
            <Separator />
            <div className="p-2 bg-gray-50 rounded-lg">
              <div className="text-xs font-medium text-gray-700 mb-1">
                Review Notes:
              </div>
              <p className="text-xs text-gray-600">{request.reviewNotes}</p>
            </div>
          </>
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
                  (1000 * 60 * 60 * 24),
              )}{" "}
              days ago
            </span>
          </div>
        </div>

        {/* Enhanced Action Buttons in Footer */}
        {showActions && request.status === "pending" && onProvideQuote && (
          <div className="pt-3">
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1 bg-primary hover:bg-primary/90 transition-all duration-200 hover:shadow-lg"
                onClick={handleQuoteClick}
              >
                <DollarSign className="h-4 w-4 mr-2" />
                Provide Quote
              </Button>
              {onUpdateStatus && (
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 hover:bg-gray-100 transition-all duration-200"
                  onClick={handleUpdateStatusClick}
                >
                  Update Status
                </Button>
              )}
            </div>
          </div>
        )}

        {showActions && request.status === "under_review" && onProvideQuote && (
          <div className="pt-3">
            <Button
              size="sm"
              className="w-full bg-primary hover:bg-primary/90 transition-all duration-200 hover:shadow-lg"
              onClick={handleQuoteClick}
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Provide Quote
            </Button>
          </div>
        )}

        {/* Actions for Quote Provided - Awaiting User Response */}
        {showActions && request.status === "quote_provided" && (
          <div className="pt-3">
            <div className="flex items-center justify-center gap-2 p-2 bg-purple-50 rounded-lg border border-purple-200">
              <Clock className="h-4 w-4 text-purple-600 animate-pulse" />
              <span className="text-xs font-medium text-purple-700">
                Waiting for user to accept or reject quote
              </span>
            </div>
          </div>
        )}

        {/* Actions for Quote Accepted - Schedule Pickup */}
        {showActions && request.status === "quote_accepted" && (
          <div className="pt-3">
            <Button
              size="sm"
              className="w-full bg-green-600 hover:bg-green-700 transition-all duration-200 hover:shadow-lg"
              onClick={handleUpdateStatusClick}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Pickup
            </Button>
          </div>
        )}

        {/* Actions for Quote Rejected - Can provide new quote */}
        {showActions &&
          request.status === "quote_rejected" &&
          onProvideQuote && (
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
