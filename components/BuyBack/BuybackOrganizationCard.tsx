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
    <Card className="h-full group border-0 shadow-lg bg-linear-to-br from-white to-gray-50/30 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-all duration-200">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors duration-200">
                {organization.name}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary border-primary/20"
                >
                  {buybackRequests.length} requests
                </Badge>
                {completionRate > 0 && (
                  <Badge
                    variant="outline"
                    className="text-green-600 border-green-200"
                  >
                    {completionRate}% success
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Enhanced Statistics */}
        <div className="grid grid-cols-2 gap-3">
          {statusData.map((status) => {
            const Icon = status.icon;
            return (
              <div
                key={status.label}
                className={`p-3 rounded-lg border ${status.bgColor} ${status.borderColor} transition-all duration-200 hover:scale-105`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${status.color}`} />
                  <div className="flex-1">
                    <div className={`text-lg font-bold ${status.color}`}>
                      {status.count}
                    </div>
                    <div className="text-xs text-muted-foreground">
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
          <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">
                Total Quoted
              </span>
            </div>
            <span className="text-lg font-bold text-green-800">
              ${totalQuotedValue.toLocaleString()}
            </span>
          </div>
        )}

        {/* Organization Info */}
        <div className="space-y-2 text-sm">
          {organization.domain && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-1 h-1 rounded-full bg-muted-foreground"></div>
              <span>{organization.domain}</span>
            </div>
          )}
          {organization.totalEmployees && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-3 w-3" />
              <span>{organization.totalEmployees} employees</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span className="text-xs">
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
            className="w-full"
          >
            View All Requests
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

