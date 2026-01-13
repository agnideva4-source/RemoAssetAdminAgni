import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DeviceRequest } from "@/lib/interface/device-requests";
import type { Organization } from "@/lib/interface/organizations";
import { Building2, Calendar, Users } from "lucide-react";

interface OrganizationCardProps {
  organization: Organization;
  deviceRequests: Partial<DeviceRequest>[];
  onViewRequests?: (organizationId: string) => void;
  onSwitchToOrganizations?: () => void;
  onCardClick?: () => void;
}

export default function OrganizationCard({
  organization,
  deviceRequests,
  onViewRequests: _onViewRequests,
  onSwitchToOrganizations: _onSwitchToOrganizations,
  onCardClick,
}: OrganizationCardProps) {
  const pendingRequests = deviceRequests.filter(
    (request) => request.status === "pending"
  );
  const quotedRequests = deviceRequests.filter(
    (request) => request.status === "quoted"
  );
  const rejectedRequests = deviceRequests.filter(
    (request) => request.status === "rejected"
  );
  const completedRequests = deviceRequests.filter(
    (request) => request.status === "completed"
  );

  // Calculate completion rate
  const totalCompletedRequests =
    quotedRequests.length + completedRequests.length;
  const totalProcessedRequests =
    totalCompletedRequests + rejectedRequests.length;
  const completionRate =
    totalProcessedRequests > 0
      ? Math.round((totalCompletedRequests / totalProcessedRequests) * 100)
      : 0;

  const statusData = [
    {
      label: "Pending",
      count: pendingRequests.length,
    },
    {
      label: "Quoted",
      count: quotedRequests.length,
    },
    {
      label: "Rejected",
      count: rejectedRequests.length,
    },
    {
      label: "Completed",
      count: completedRequests.length,
    },
  ];

  return (
    <Card
      className={`h-full group w-full max-w-full overflow-hidden ${onCardClick ? "cursor-pointer" : ""}`}
      onClick={onCardClick}
    >
      <CardHeader className="p-2 sm:p-3 md:p-4 lg:pb-4 overflow-hidden max-w-full">
        <div className="flex items-start justify-between gap-2 sm:gap-3 max-w-full">
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 flex-1 min-w-0">
            <div className="p-1 sm:p-1.5 md:p-2 rounded-lg sm:rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-all duration-200 shrink-0">
              <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0 overflow-hidden">
              <CardTitle className="text-sm sm:text-base md:text-lg font-bold group-hover:text-primary transition-colors duration-200 break-words">
                {organization.name}
              </CardTitle>
              <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 mt-0.5 sm:mt-1 flex-wrap max-w-full">
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary border-primary/20 text-[9px] sm:text-[10px] md:text-[10px] lg:text-xs px-1 sm:px-1.5 py-0.5 shrink-0 whitespace-nowrap"
                >
                  {deviceRequests.length} requests
                </Badge>
                {completionRate > 0 && (
                  <Badge
                    variant="outline"
                    className="text-green-600 border-green-200 text-[9px] sm:text-[10px] md:text-[10px] lg:text-xs px-1 sm:px-1.5 py-0.5 shrink-0 whitespace-nowrap"
                  >
                    {completionRate}%
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-2 sm:p-3 md:p-4 pt-0 space-y-2 sm:space-y-3 md:space-y-4 lg:space-y-6 overflow-hidden max-w-full">
        {/* Enhanced Statistics */}
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3 max-w-full">
          {statusData.map((status) => {
            return (
              <div
                key={status.label}
                className="p-1.5 sm:p-2 md:p-3 rounded-md sm:rounded-lg border bg-white text-primary-orange overflow-hidden min-w-0"
              >
                <div className="flex items-center gap-1 sm:gap-2 min-w-0">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm md:text-base lg:text-lg font-bold truncate">{status.count}</div>
                    <div className="text-[9px] sm:text-[10px] md:text-[10px] lg:text-xs truncate">{status.label}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Organization Info */}
        <div className="space-y-1 sm:space-y-1.5 md:space-y-2 text-[10px] sm:text-xs md:text-sm max-w-full overflow-hidden">
          {organization.domain && (
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 text-muted-foreground min-w-0">
              <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 rounded-full bg-muted-foreground shrink-0"></div>
              <span className="truncate min-w-0">{organization.domain}</span>
            </div>
          )}
          {organization.totalEmployees && (
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 text-muted-foreground min-w-0">
              <Users className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
              <span className="truncate">{organization.totalEmployees} employees</span>
            </div>
          )}
          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 text-muted-foreground min-w-0">
            <Calendar className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
            <span className="text-[9px] sm:text-[10px] md:text-xs truncate">
              Created {new Date(organization.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
