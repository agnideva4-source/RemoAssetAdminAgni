"use client";

import { Building2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Organization } from "@/lib/interface/organizations";
import type { OrganizationRentalOverview } from "@/lib/api/daas";
import { useMemo } from "react";

interface DaaSHeaderProps {
  selectedOrganizationId: string | null;
  onOrganizationChange: (organizationId: string) => void;
  organizations?: Organization[];
  isLoading?: boolean;
  daasOrganizations?: OrganizationRentalOverview[];
}

export default function DaaSHeader({
  selectedOrganizationId,
  onOrganizationChange,
  organizations,
  isLoading,
  daasOrganizations = [],
}: DaaSHeaderProps) {
  // Create a map for quick lookup of DaaS data by organization name (case-insensitive)
  const daasDataMap = useMemo(() => {
    const map = new Map<string, OrganizationRentalOverview>();
    const normalize = (str: string) => str.toLowerCase().trim();
    
    daasOrganizations.forEach((org) => {
      // Store both normalized and original for lookup
      map.set(normalize(org.companyName), org);
      map.set(org.companyName, org); // Also store original for exact match
    });
    return map;
  }, [daasOrganizations]);

  return (
    <div className="flex items-center gap-2 min-w-[280px] bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-primary/20">
      <Building2 className="h-5 w-5 text-primary shrink-0" />
      <Select
        value={selectedOrganizationId || ""}
        onValueChange={onOrganizationChange}
      >
        <SelectTrigger className="w-full h-9 border-0 bg-transparent focus:ring-0 focus:ring-offset-0">
          <SelectValue placeholder="Choose an organization" />
        </SelectTrigger>
        <SelectContent>
          {isLoading ? (
            <div className="p-2 text-sm text-muted-foreground">
              Loading organizations...
            </div>
          ) : organizations && organizations.length > 0 ? (
            organizations.map((org) => {
              // Try exact match first, then normalized match
              const normalize = (str: string) => str.toLowerCase().trim();
              const daasData = daasDataMap.get(org.name) || daasDataMap.get(normalize(org.name));
              const hasRentals = daasData && daasData.activeRentals > 0;

              return (
                <SelectItem key={org.id} value={org.id}>
                  <div className="flex flex-col">
                    <span className="font-medium">{org.name}</span>
                    {hasRentals ? (
                      <span className="text-xs text-muted-foreground">
                        {daasData.activeRentals} active rentals · ${daasData.totalMonthlyRental.toFixed(2)}/mo
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        No active rentals
                      </span>
                    )}
                  </div>
                </SelectItem>
              );
            })
          ) : (
            <div className="p-2 text-sm text-muted-foreground">
              No organizations available
            </div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}

