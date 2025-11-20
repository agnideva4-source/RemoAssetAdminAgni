"use client";

import { Eye, Search } from "lucide-react";
import { useState } from "react";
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
import { HARDWARE_TYPES } from "./deviceConstants";

// Helper function to get hardware type name
const getHardwareTypeName = (device: Device): string => {
  // If hardwareType is an object with a name, use it
  if (device.hardwareType && typeof device.hardwareType === "object") {
    if (device.hardwareType.name) {
      return device.hardwareType.name;
    }
    // If it has an id but no name, try to look it up from constants
    if (device.hardwareType.id) {
      const hardwareTypeId = device.hardwareType.id;
      const foundType = HARDWARE_TYPES.find(
        (type) => type.id === hardwareTypeId
      );
      if (foundType) {
        return foundType.name;
      }
    }
  }
  // If hardwareType is a string, use it directly
  if (typeof device.hardwareType === "string") {
    return device.hardwareType;
  }
  // Fallback: return N/A if hardwareType is null, undefined, or invalid
  return "N/A";
};

interface DevicesTableProps {
  devices?: Device[];
  isLoading?: boolean;
  error?: Error | null;
}

export default function DevicesTable({
  devices = [],
  isLoading = false,
  error = null,
}: DevicesTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter devices based on search term
  const filteredDevices =
    devices?.filter(
      (device) => {
        const hardwareTypeName = getHardwareTypeName(device);

        return (
          device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          device.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          hardwareTypeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          device.processor?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
    ) || [];

  // Format date as "DD MMM YYYY" (e.g., "01 Nov 2025")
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

  return (
    <div className="space-y-6">
      {/* Search Bar */}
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

      {/* Devices Table */}
      {filteredDevices.length > 0 ? (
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
                    <TableCell className="p-4">
                      <div className="flex gap-2 justify-center">
                        {device.visible && (
                          <Badge
                            variant="outline"
                            className="h-8 rounded-full bg-green-100 text-green-800 border-green-300 text-xs px-3 py-1"
                          >
                            Visible
                          </Badge>
                        )}
                        {device.recommended && (
                          <Badge
                            variant="outline"
                            className="h-8 rounded-full bg-blue-100 text-blue-800 border-blue-300 text-xs px-3 py-1"
                          >
                            Recommended
                          </Badge>
                        )}
                        {!device.visible && !device.recommended && (
                          <Badge
                            variant="outline"
                            className="h-8 rounded-full bg-gray-100 text-gray-800 border-gray-300 text-xs px-3 py-1"
                          >
                            Hidden
                          </Badge>
                        )}
                      </div>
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
        <div className="text-center py-12 text-muted-foreground">
          {searchTerm
            ? "No devices found matching your search."
            : "No devices available."}
        </div>
      )}
    </div>
  );
}

