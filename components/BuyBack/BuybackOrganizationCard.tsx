import {
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Package,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BuybackRequestWithOrg } from "@/lib/interface/buyback";
import type { Organization } from "@/lib/interface/organizations";

interface BuybackOrganizationCardProps {
  organization: Organization;
  buybackRequests: BuybackRequestWithOrg[];
  onViewRequests?: (organizationId: string) => void;
  onSwitchToAllRequests?: () => void;
}

export default function BuybackOrganizationCard({
  organization,
  buybackRequests,
  onViewRequests: _onViewRequests,
  onSwitchToAllRequests,
}: BuybackOrganizationCardProps) {
  const pendingRequests = buybackRequests.filter(
    (request) => request.status === "pending"
  );
  const underReviewRequests = buybackRequests.filter(
    (request) => request.status === "under_review"
  );
  const quoteProvidedRequests = buybackRequests.filter(
    (request) => request.status === "quote_provided"
  );
  const quoteAcceptedRequests = buybackRequests.filter(
    (request) => request.status === "quote_accepted"
  );
  const quoteRejectedRequests = buybackRequests.filter(
    (request) => request.status === "quote_rejected"
  );
  const pickupScheduledRequests = buybackRequests.filter(
    (request) => request.status === "pickup_scheduled"
  );
  const completedRequests = buybackRequests.filter(
    (request) => request.status === "completed"
  );
  const cancelledRequests = buybackRequests.filter(
    (request) => request.status === "cancelled"
  );

  // Calculate total quoted value
  const totalQuotedValue = buybackRequests.reduce((sum, request) => {
    return sum + (request.quotedPrice || 0);
  }, 0);

  // Calculate completion rate
  const completedCount = completedRequests.length;
  const totalProcessedCount = 
    completedCount + 
    quoteRejectedRequests.length + 
    cancelledRequests.length;
  const completionRate =
    totalProcessedCount > 0
      ? Math.round((completedCount / totalProcessedCount) * 100)
      : 0;

  const statusData = [
    {
      label: "Pending",
      count: pendingRequests.length + underReviewRequests.length,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
    },
    {
      label: "Quoted",
      count: quoteProvidedRequests.length + quoteAcceptedRequests.length,
      icon: DollarSign,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
    },
    {
      label: "Rejected",
      count: quoteRejectedRequests.length + cancelledRequests.length,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
    },
    {
      label: "Completed",
      count: pickupScheduledRequests.length + completedRequests.length,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
    },
  ];

  return (
    <Card className="h-full group border-0 shadow-lg bg-linear-to-br from-white to-gray-50/30 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm w-full max-w-full overflow-hidden">
      <CardHeader className="pb-4 overflow-hidden max-w-full">
        <div className="flex items-start justify-between gap-2 sm:gap-3 max-w-full">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <div className="p-1.5 sm:p-2 rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-all duration-200 shrink-0">
              <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0 overflow-hidden">
              <CardTitle className="text-base sm:text-lg font-bold group-hover:text-primary transition-colors duration-200 break-words">
                {organization.name}
              </CardTitle>
              <div className="flex items-center gap-1.5 sm:gap-2 mt-1 flex-wrap max-w-full">
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary border-primary/20 text-[9px] sm:text-[10px] md:text-[10px] lg:text-xs px-1 sm:px-1.5 py-0.5 shrink-0 whitespace-nowrap"
                >
                  {buybackRequests.length} requests
                </Badge>
                {completionRate > 0 && (
                  <Badge
                    variant="outline"
                    className="text-green-600 border-green-200 text-[9px] sm:text-[10px] md:text-[10px] lg:text-xs px-1 sm:px-1.5 py-0.5 shrink-0 whitespace-nowrap"
                  >
                    {completionRate}% success
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 sm:space-y-4 md:space-y-6 overflow-hidden max-w-full">
        {/* Enhanced Statistics */}
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3 max-w-full">
          {statusData.map((status) => {
            const Icon = status.icon;
            return (
              <div
                key={status.label}
                className={`p-2 sm:p-2.5 md:p-3 rounded-lg border ${status.bgColor} ${status.borderColor} transition-all duration-200 hover:scale-105 overflow-hidden min-w-0`}
              >
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <Icon className={`h-3 w-3 sm:h-4 sm:w-4 ${status.color} shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm sm:text-base md:text-lg font-bold ${status.color} truncate`}>
                      {status.count}
                    </div>
                    <div className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground truncate">
                      {status.label}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Total Quoted Value */}
        {totalQuotedValue > 0 && (
          <div className="flex items-center justify-between p-2 sm:p-3 bg-green-50 border border-green-200 rounded-lg max-w-full overflow-hidden">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Package className="h-3 w-3 sm:h-4 sm:w-4 text-green-600 shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-green-700 truncate">
                Total Quoted
              </span>
            </div>
            <span className="text-sm sm:text-base md:text-lg font-bold text-green-800 shrink-0 ml-2">
              ${totalQuotedValue.toLocaleString()}
            </span>
          </div>
        )}

        {/* Organization Info */}
        <div className="space-y-1.5 sm:space-y-2 text-[10px] sm:text-xs md:text-sm max-w-full overflow-hidden">
          {organization.domain && (
            <div className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground min-w-0">
              <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 rounded-full bg-muted-foreground shrink-0"></div>
              <span className="truncate min-w-0">{organization.domain}</span>
            </div>
          )}
          {organization.totalEmployees && (
            <div className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground min-w-0">
              <Users className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
              <span className="truncate">{organization.totalEmployees} employees</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground min-w-0">
            <Calendar className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
            <span className="text-[9px] sm:text-[10px] md:text-xs truncate">
              Created {new Date(organization.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Enhanced Action Button */}
        {onSwitchToAllRequests && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onSwitchToAllRequests();
            }}
            className="w-full max-w-full text-xs sm:text-sm px-2 sm:px-4 py-2 h-9 sm:h-10 overflow-hidden"
          >
            <span className="truncate">View All Requests</span>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

