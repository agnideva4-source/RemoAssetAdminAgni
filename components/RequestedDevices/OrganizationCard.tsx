import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DeviceRequest } from "@/lib/interface/device-requests";
import type { Organization } from "@/lib/interface/organizations";

interface OrganizationCardProps {
  organization: Organization;
  deviceRequests: Partial<DeviceRequest>[];
  onViewRequests?: (organizationId: string) => void;
}

export default function OrganizationCard({
  organization,
  deviceRequests,
  onViewRequests,
}: OrganizationCardProps) {
  const pendingRequests = deviceRequests.filter(
    (request) => request.status === "pending"
  );
  const quotedRequests = deviceRequests.filter(
    (request) => request.status === "quoted"
  );
  const approvedRequests = deviceRequests.filter(
    (request) => request.status === "approved"
  );
  const rejectedRequests = deviceRequests.filter(
    (request) => request.status === "rejected"
  );
  const _fulfilledRequests = deviceRequests.filter(
    (request) => request.status === "fulfilled"
  );

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="text-lg font-semibold">{organization.name}</span>
          <Badge variant="secondary">{deviceRequests.length} requests</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Statistics */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Pending:</span>
            <Badge variant="outline" className="text-yellow-600">
              {pendingRequests.length}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Quoted:</span>
            <Badge
              variant="outline"
              className="bg-primary text-primary-foreground"
            >
              {quotedRequests.length}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Approved:</span>
            <Badge variant="outline" className="text-green-600">
              {approvedRequests.length}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Rejected:</span>
            <Badge variant="outline" className="text-red-600">
              {rejectedRequests.length}
            </Badge>
          </div>
        </div>

        {/* Organization Info */}
        <div className="text-sm text-muted-foreground space-y-1">
          {organization.domain && <div>Domain: {organization.domain}</div>}
          {organization.totalEmployees && (
            <div>Employees: {organization.totalEmployees}</div>
          )}
          <div className="text-xs">
            Created: {new Date(organization.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Action Button */}
        {onViewRequests && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewRequests(organization.name);
            }}
            className="w-full mt-4 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            View All Requests
          </button>
        )}
      </CardContent>
    </Card>
  );
}
