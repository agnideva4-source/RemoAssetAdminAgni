"use client";

import { Building2, Calendar, FileText, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Organization } from "@/lib/interface/organizations";

interface OrganizationCardProps {
  organization: Organization;
  onSelect?: (organizationId: string) => void;
}

export default function OrganizationCard({
  organization,
  onSelect,
}: OrganizationCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleClick = () => {
    if (onSelect && organization.id) {
      onSelect(organization.id);
    }
  };

  return (
    <Card
      className="hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-primary"
      onClick={handleClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              {organization.name}
            </CardTitle>
            {organization.domain && (
              <CardDescription className="mt-2 flex items-center gap-2">
                <span className="text-gray-500">{organization.domain}</span>
              </CardDescription>
            )}
          </div>
          {organization.pendingRequestsCount > 0 && (
            <Badge
              variant="default"
              className="bg-yellow-500 hover:bg-yellow-600"
            >
              {organization.pendingRequestsCount} Pending
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {organization.totalEmployees !== null && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-4 w-4 shrink-0" />
            <span className="font-medium">
              {organization.totalEmployees} Employee
              {organization.totalEmployees !== 1 ? "s" : ""}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FileText className="h-4 w-4 shrink-0" />
          <span>
            {organization.totalRequestsCount} Total Request
            {organization.totalRequestsCount !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="h-4 w-4 shrink-0" />
          <span>Joined: {formatDate(organization.createdAt)}</span>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100">
          <p className="text-sm text-primary font-medium">
            Click to view device requests →
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
