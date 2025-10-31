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
import { Button } from "../ui/button";

interface OrganizationCardProps {
  organization: Organization;
  deviceRequests: Partial<DeviceRequest>[];
  onViewRequests?: (organizationId: string) => void;
  onSwitchToOrganizations?: () => void;
}

export default function OrganizationCard({
  organization,
  deviceRequests,
  onViewRequests,
  onSwitchToOrganizations,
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
  const fulfilledRequests = deviceRequests.filter(
    (request) =>
      request.status === "fulfilled" || request.status === "completed"
  );

  // Calculate completion rate
  const completedRequests = quotedRequests.length + fulfilledRequests.length;
  const totalProcessedRequests = completedRequests + rejectedRequests.length;
  const completionRate =
    totalProcessedRequests > 0
      ? Math.round((completedRequests / totalProcessedRequests) * 100)
      : 0;

  const statusData = [
    {
      label: "Pending",
      count: pendingRequests.length,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
    },
    {
      label: "Quoted",
      count: quotedRequests.length,
      icon: DollarSign,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
    },
    {
      label: "Rejected",
      count: rejectedRequests.length,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
    },
    {
      label: "Fulfilled",
      count: fulfilledRequests.length,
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
        {onViewRequests && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              // Switch to organizations view first, then expand
              if (onSwitchToOrganizations) {
                onSwitchToOrganizations();
              }
              // Small delay to ensure view switch completes before expansion
              setTimeout(() => {
                onViewRequests(organization.name);
              }, 50);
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
