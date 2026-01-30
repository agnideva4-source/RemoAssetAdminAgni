"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Organization } from "@/lib/interface/organizations";
import type { ShipmentStatus } from "@/lib/interface/shipment";
import { Search, X } from "lucide-react";

export type FilterStatus = "all" | ShipmentStatus;

interface ShipmentFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedOrganization: string;
  onOrganizationChange: (value: string) => void;
  selectedStatus: FilterStatus;
  onStatusChange: (value: FilterStatus) => void;
  organizations: Organization[];
  statusCounts?: Record<string, number>;
}

const statusOptions: { value: FilterStatus; label: string }[] = [
  { value: "label_created", label: "Label Created" },
  { value: "pickup_scheduled", label: "Pickup Scheduled" },
  { value: "pickup_confirmed", label: "Pickup Confirmed" },
  { value: "in_transit", label: "In Transit" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All Statuses" },
];

export default function ShipmentFilters({
  searchTerm,
  onSearchChange,
  selectedOrganization,
  onOrganizationChange,
  selectedStatus,
  onStatusChange,
  organizations,
  statusCounts,
}: ShipmentFiltersProps) {
  const hasActiveFilters =
    searchTerm || selectedOrganization !== "all" || selectedStatus !== "label_created";

  const clearFilters = () => {
    onSearchChange("");
    onOrganizationChange("all");
    onStatusChange("label_created");
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-col gap-2 sm:gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="flex-1 relative w-full lg:max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by device, serial number, employee..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 h-10 bg-white rounded-lg"
          />
        </div>

        {/* Organization Filter */}
        <Select value={selectedOrganization} onValueChange={onOrganizationChange}>
          <SelectTrigger className="w-full lg:w-[200px] h-10 bg-white">
            <SelectValue placeholder="All Organizations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Organizations</SelectItem>
            {organizations.map((org) => (
              <SelectItem key={org.id} value={org.id}>
                {org.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select
          value={selectedStatus}
          onValueChange={(value) => onStatusChange(value as FilterStatus)}
        >
          <SelectTrigger className="w-full lg:w-[180px] h-10 bg-white">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                <span className="flex items-center gap-2">
                  {option.label}
                  {statusCounts && option.value !== "all" && statusCounts[option.value] > 0 && (
                    <span className="text-xs text-muted-foreground">
                      ({statusCounts[option.value]})
                    </span>
                  )}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="h-10 px-3 gap-1.5"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Status Quick Filters */}
      <div className="flex gap-1.5 sm:gap-2 flex-wrap">
        {statusOptions
          .filter((option) => option.value !== "all")
          .slice(0, 6)
          .map((option) => {
            const count = statusCounts?.[option.value] || 0;
            const isActive = selectedStatus === option.value;

            return (
              <Button
                key={option.value}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => onStatusChange(option.value)}
                className={`h-7 sm:h-8 px-2 sm:px-3 text-[10px] sm:text-xs transition-all duration-200 ${
                  isActive && "bg-primary text-white scale-105"
                }`}
              >
                {option.label}
                {count > 0 && (
                  <span
                    className={`ml-1.5 text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-current"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </Button>
            );
          })}
        {/* All Statuses at the end */}
        {statusOptions
          .filter((option) => option.value === "all")
          .map((option) => {
            const count = statusCounts?.[option.value] || 0;
            const isActive = selectedStatus === option.value;

            return (
              <Button
                key={option.value}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => onStatusChange(option.value)}
                className={`h-7 sm:h-8 px-2 sm:px-3 text-[10px] sm:text-xs transition-all duration-200 ${
                  isActive && "bg-primary text-white scale-105"
                }`}
              >
                {option.label}
                {count > 0 && (
                  <span
                    className={`ml-1.5 text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-current"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </Button>
            );
          })}
      </div>
    </div>
  );
}
