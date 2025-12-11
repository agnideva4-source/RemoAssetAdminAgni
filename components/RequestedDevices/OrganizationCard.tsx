import {
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DeviceRequest } from "@/lib/interface/device-requests";
import type { Organization } from "@/lib/interface/organizations";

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
      className={`h-full group ${
        onCardClick ? "cursor-pointer" : ""
      }`}
      onClick={onCardClick}
    >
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
                  {deviceRequests.length} requests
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
            return (
              <div
                key={status.label}
                className="p-3 rounded-lg border bg-white text-primary-orange"
              >
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <div className="text-lg font-bold">{status.count}</div>
                    <div className="text-xs">{status.label}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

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
      </CardContent>
    </Card>
  );
}
