"use client";

import { Building2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader, { type StatItem } from "@/components/ui/PageHeader";
import type { Organization } from "@/lib/interface/organizations";

export interface ShipmentTrackingHeaderProps {
  title: string;
  description: string;
  stats?: StatItem[];
  selectedOrganizationId: string;
  onOrganizationChange: (value: string) => void;
  organizations: Organization[];
  organizationsLoading?: boolean;
}

export default function ShipmentTrackingHeader({
  title,
  description,
  stats,
  selectedOrganizationId,
  onOrganizationChange,
  organizations,
  organizationsLoading = false,
}: ShipmentTrackingHeaderProps) {
  const organizationDropdown = (
    <div className="flex items-center gap-2 min-w-[200px] max-w-[280px] bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-primary/20">
      <Building2 className="h-5 w-5 text-primary shrink-0" />
      <Select
        value={selectedOrganizationId}
        onValueChange={onOrganizationChange}
        disabled={organizationsLoading}
      >
        <SelectTrigger className="w-full h-9 border-0 bg-transparent focus:ring-0 focus:ring-offset-0">
          <SelectValue
            placeholder={organizationsLoading ? "Loading..." : "All organizations"}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All organizations</SelectItem>
          {!organizationsLoading &&
            organizations.map((org) => (
              <SelectItem key={org.id} value={org.id}>
                {org.name}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <PageHeader
      title={title}
      description={description}
      stats={stats}
      rightContent={organizationDropdown}
    />
  );
}
