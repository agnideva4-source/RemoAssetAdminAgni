"use client";

import { Building2, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Organization } from "@/lib/interface/organizations";

interface LogsHeaderProps {
  selectedOrganizationId: string | null;
  onOrganizationChange: (organizationId: string) => void;
  searchTerm: string;
  onSearchChange: (searchTerm: string) => void;
  organizations?: Organization[];
  isLoading?: boolean;
}

export default function LogsHeader({
  selectedOrganizationId,
  onOrganizationChange,
  searchTerm,
  onSearchChange,
  organizations,
  isLoading,
}: LogsHeaderProps) {
  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm w-full max-w-full">
      <CardContent className="p-3 sm:p-4 md:p-6">
        <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-center">
          {/* Organization Selector */}
          <div className="flex items-center gap-2 w-full lg:min-w-[220px] lg:max-w-[280px] xl:min-w-[250px]">
            <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
            <Select
              value={selectedOrganizationId || ""}
              onValueChange={onOrganizationChange}
            >
              <SelectTrigger className="w-full h-9 sm:h-10 text-xs sm:text-sm">
                <SelectValue placeholder="Choose organization" />
              </SelectTrigger>
              <SelectContent>
                {isLoading ? (
                  <div className="p-2 text-sm text-muted-foreground">
                    Loading organizations...
                  </div>
                ) : organizations && organizations.length > 0 ? (
                  organizations.map((org) => (
                    <SelectItem key={org.id} value={org.id} className="text-sm">
                      {org.name}
                    </SelectItem>
                  ))
                ) : (
                  <div className="p-2 text-sm text-muted-foreground">
                    No organizations available
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="flex-1 relative w-full min-w-0">
            <Search className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs by action, description, user, or device..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-8 sm:pl-10 h-9 sm:h-10 text-xs sm:text-sm border-2 border-gray-200 focus:border-primary transition-all duration-200 w-full"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

