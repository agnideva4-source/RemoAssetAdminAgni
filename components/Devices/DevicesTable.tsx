"use client";

import { getHardwareTypeName } from "@/app/(Application)/devices-inventory/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Device } from "@/lib/interface/devices";
import { Eye, Search } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { MdDevicesFold } from "react-icons/md";
import AddDeviceDropdown from "./AddDeviceDropdown";

interface DevicesTableProps {
  devices?: Device[];
  isLoading?: boolean;
  error?: Error | null;
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  filteredDevices: Device[];
  onAddRentalDevice?: () => void;
  onAddNormalDevice?: () => void;
  isDropdownOpen?: boolean;
  setIsDropdownOpen?: (open: boolean) => void;
}

export default function DevicesTable({
  searchTerm,
  setSearchTerm,
  filteredDevices,
  devices = [],
  isLoading = false,
  error = null,
  onAddRentalDevice,
  onAddNormalDevice,
  isDropdownOpen = false,
  setIsDropdownOpen,
}: DevicesTableProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-muted-foreground">Loading devices...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-destructive">
            Error loading devices: {error.message}
          </div>
        </div>
      </div>
    );
  }

  const hasNoDevices = devices.length === 0;
  const hasFilteredResults = filteredDevices.length > 0;

  return (
    <div className="space-y-6">
      {/* Search Bar - only show if there are devices */}
      {!hasNoDevices && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search devices by name, brand, type, or processor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredDevices.length}{" "}
            {filteredDevices.length === 1 ? "device" : "devices"}
          </div>
        </div>
      )}

      {/* Table or Empty State */}
      {hasFilteredResults ? (
        <Card className="bg-white rounded-lg">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Device Name
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Brand
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Hardware Type
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Display Size
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    RAM
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Disk Space
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Processor
                  </TableHead>
                  <TableHead className="p-4 text-sm w-32 text-center font-semibold text-gray-900">
                    Status
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Created
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevices.map((device) => (
                  <TableRow key={device.id}>
                    <TableCell className="p-4">
                      <div className="font-medium text-sm">{device.name}</div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">{device.brand}</div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">
                        {getHardwareTypeName(device)}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">{device.displaySize}</div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">{device.ram}</div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">{device.diskSpace}</div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">{device.processor}</div>
                    </TableCell>
                    <TableCell className="p-4 flex justify-center items-center">
                      <Badge className="text-sm uppercase bg-primary-orange/50">
                        {device.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm text-gray-700">
                        {formatDate(device.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-primary-orange hover:text-primary-orange/90 border-primary-orange/20 hover:border-primary-orange/40"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-white rounded-lg">
          <CardContent className="py-16">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                <MdDevicesFold className="h-8 w-8 text-gray-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {searchTerm ? "No devices found" : "No devices available"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  {searchTerm
                    ? `No devices match "${searchTerm}". Try adjusting your search criteria.`
                    : "Get started by adding your first device to the inventory."}
                </p>
              </div>
              {!searchTerm &&
                onAddRentalDevice &&
                onAddNormalDevice &&
                setIsDropdownOpen && (
                  <AddDeviceDropdown
                    onAddRentalDevice={onAddRentalDevice}
                    onAddNormalDevice={onAddNormalDevice}
                    isDropdownOpen={isDropdownOpen}
                    setIsDropdownOpen={setIsDropdownOpen}
                  />
                )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
