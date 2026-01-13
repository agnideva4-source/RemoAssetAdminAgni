"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Filter } from "lucide-react";
import { useMemo } from "react";
import type { Device } from "@/lib/interface/devices";
import { getHardwareTypeName } from "@/lib/utils/device-utils";

export interface DeviceFilters {
  brand: string;
  hardwareType: string;
  ram: string;
  diskSpace: string;
  status: string;
  processor: string;
}

interface DeviceFiltersProps {
  devices: Device[];
  filters: DeviceFilters;
  onFiltersChange: (filters: DeviceFilters) => void;
  onClearFilters: () => void;
  compact?: boolean;
}

export default function DeviceFiltersComponent({
  devices,
  filters,
  onFiltersChange,
  onClearFilters,
  compact = false,
}: DeviceFiltersProps) {
  // Extract unique values for filters
  const uniqueBrands = useMemo(() => {
    const brands = new Set<string>();
    devices.forEach((device) => {
      if (device.brand) brands.add(device.brand);
    });
    return Array.from(brands).sort();
  }, [devices]);

  const uniqueHardwareTypes = useMemo(() => {
    const types = new Set<string>();
    devices.forEach((device) => {
      const typeName = getHardwareTypeName(device);
      if (typeName && typeName !== "N/A") types.add(typeName);
    });
    return Array.from(types).sort();
  }, [devices]);

  const uniqueRam = useMemo(() => {
    const ramValues = new Set<string>();
    devices.forEach((device) => {
      if (device.ram) ramValues.add(device.ram);
    });
    return Array.from(ramValues).sort();
  }, [devices]);

  const uniqueDiskSpace = useMemo(() => {
    const diskValues = new Set<string>();
    devices.forEach((device) => {
      if (device.diskSpace) diskValues.add(device.diskSpace);
    });
    return Array.from(diskValues).sort();
  }, [devices]);

  const uniqueStatuses = useMemo(() => {
    const statuses = new Set<string>();
    devices.forEach((device) => {
      if (device.status) statuses.add(device.status);
    });
    return Array.from(statuses).sort();
  }, [devices]);

  const uniqueProcessors = useMemo(() => {
    const processors = new Set<string>();
    devices.forEach((device) => {
      if (device.processor) processors.add(device.processor);
    });
    return Array.from(processors).sort();
  }, [devices]);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some((value) => value !== "" && value !== "all");
  }, [filters]);

  const handleFilterChange = (key: keyof DeviceFilters, value: string) => {
    // Convert "all" to empty string for filtering logic
    const filterValue = value === "all" ? "" : value;
    onFiltersChange({
      ...filters,
      [key]: filterValue,
    });
  };

  if (compact) {
    return (
      <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 flex-wrap md:flex-nowrap">
        {/* Brand Filter */}
        <Select
          value={filters.brand || "all"}
          onValueChange={(value) => handleFilterChange("brand", value)}
        >
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[100px] sm:w-[110px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Brand" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {uniqueBrands.map((brand) => (
              <SelectItem key={brand} value={brand}>
                {brand}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Hardware Type Filter */}
        <Select
          value={filters.hardwareType || "all"}
          onValueChange={(value) => handleFilterChange("hardwareType", value)}
        >
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[100px] sm:w-[120px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {uniqueHardwareTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* RAM Filter */}
        <Select
          value={filters.ram || "all"}
          onValueChange={(value) => handleFilterChange("ram", value)}
        >
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[80px] sm:w-[90px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="RAM" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All RAM</SelectItem>
            {uniqueRam.map((ram) => (
              <SelectItem key={ram} value={ram}>
                {ram}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Disk Space Filter */}
        <Select
          value={filters.diskSpace || "all"}
          onValueChange={(value) => handleFilterChange("diskSpace", value)}
        >
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[90px] sm:w-[100px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Storage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Storage</SelectItem>
            {uniqueDiskSpace.map((disk) => (
              <SelectItem key={disk} value={disk}>
                {disk}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select
          value={filters.status || "all"}
          onValueChange={(value) => handleFilterChange("status", value)}
        >
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[90px] sm:w-[100px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {uniqueStatuses.map((status) => (
              <SelectItem key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Processor Filter */}
        <Select
          value={filters.processor || "all"}
          onValueChange={(value) => handleFilterChange("processor", value)}
        >
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[100px] sm:w-[120px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Processor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Processors</SelectItem>
            {uniqueProcessors.map((processor) => (
              <SelectItem key={processor} value={processor}>
                {processor}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-7 sm:h-8 md:h-8 px-2 sm:px-2.5 md:px-2.5 text-[10px] sm:text-xs md:text-[11px] text-red-500 hover:text-gray-900 hover:bg-gray-100 border border-gray-200 shrink-0"
          >
            <X className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-900">Filters</h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-8 text-xs text-gray-600 hover:text-gray-900"
          >
            <X className="h-3 w-3 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {/* Brand Filter */}
        <div className="space-y-1.5 min-w-[140px]">
          <Label htmlFor="brand-filter" className="text-xs font-medium text-gray-700">Brand</Label>
          <Select
            value={filters.brand || "all"}
            onValueChange={(value) => handleFilterChange("brand", value)}
          >
            <SelectTrigger id="brand-filter" className="h-9">
              <SelectValue placeholder="All Brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Brands</SelectItem>
              {uniqueBrands.map((brand) => (
                <SelectItem key={brand} value={brand}>
                  {brand}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Hardware Type Filter */}
        <div className="space-y-1.5 min-w-[160px]">
          <Label htmlFor="hardware-type-filter" className="text-xs font-medium text-gray-700">
            Hardware Type
          </Label>
          <Select
            value={filters.hardwareType || "all"}
            onValueChange={(value) => handleFilterChange("hardwareType", value)}
          >
            <SelectTrigger id="hardware-type-filter" className="h-9">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {uniqueHardwareTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* RAM Filter */}
        <div className="space-y-1.5 min-w-[140px]">
          <Label htmlFor="ram-filter" className="text-xs font-medium text-gray-700">RAM</Label>
          <Select
            value={filters.ram || "all"}
            onValueChange={(value) => handleFilterChange("ram", value)}
          >
            <SelectTrigger id="ram-filter" className="h-9">
              <SelectValue placeholder="All RAM" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All RAM</SelectItem>
              {uniqueRam.map((ram) => (
                <SelectItem key={ram} value={ram}>
                  {ram}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Disk Space Filter */}
        <div className="space-y-1.5 min-w-[160px]">
          <Label htmlFor="disk-space-filter" className="text-xs font-medium text-gray-700">Disk Space</Label>
          <Select
            value={filters.diskSpace || "all"}
            onValueChange={(value) => handleFilterChange("diskSpace", value)}
          >
            <SelectTrigger id="disk-space-filter" className="h-9">
              <SelectValue placeholder="All Storage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Storage</SelectItem>
              {uniqueDiskSpace.map((disk) => (
                <SelectItem key={disk} value={disk}>
                  {disk}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status Filter */}
        <div className="space-y-1.5 min-w-[140px]">
          <Label htmlFor="status-filter" className="text-xs font-medium text-gray-700">Status</Label>
          <Select
            value={filters.status || "all"}
            onValueChange={(value) => handleFilterChange("status", value)}
          >
            <SelectTrigger id="status-filter" className="h-9">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {uniqueStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Processor Filter */}
        <div className="space-y-1.5 min-w-[180px] flex-1">
          <Label htmlFor="processor-filter" className="text-xs font-medium text-gray-700">Processor</Label>
          <Select
            value={filters.processor || "all"}
            onValueChange={(value) => handleFilterChange("processor", value)}
          >
            <SelectTrigger id="processor-filter" className="h-9">
              <SelectValue placeholder="All Processors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Processors</SelectItem>
              {uniqueProcessors.map((processor) => (
                <SelectItem key={processor} value={processor}>
                  {processor}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

