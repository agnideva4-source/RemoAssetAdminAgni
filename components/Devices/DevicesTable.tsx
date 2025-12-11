"use client";

import { getHardwareTypeName } from "@/app/(Application)/devices-inventory/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Device } from "@/lib/interface/devices";
import { Search, MoreVertical, Pencil, Ban, CheckCircle, Trash2 } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { MdDevicesFold } from "react-icons/md";
import AddDeviceDropdown from "./AddDeviceDropdown";
import { useDisableDevice, useEnableDevice, useDeleteDevice } from "@/lib/hooks/useDevices";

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
  onEditDevice?: (device: Device) => void;
}

const ITEMS_PER_PAGE = 10;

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
  onEditDevice,
}: DevicesTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const prevSearchTermRef = useRef(searchTerm);
  
  const disableDeviceMutation = useDisableDevice();
  const enableDeviceMutation = useEnableDevice();
  const deleteDeviceMutation = useDeleteDevice();

  // Reset to page 1 when search term changes
  useEffect(() => {
    if (prevSearchTermRef.current !== searchTerm) {
      prevSearchTermRef.current = searchTerm;
      setCurrentPage(1);
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Calculate pagination
  const totalPages = Math.ceil(filteredDevices.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedDevices = useMemo(
    () => filteredDevices.slice(startIndex, endIndex),
    [filteredDevices, startIndex, endIndex]
  );

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: Array<{
      type: "page" | "ellipsis";
      value: number;
      key: string;
    }> = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total pages is less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push({ type: "page", value: i, key: `page-${i}` });
      }
    } else {
      // Always show first page
      pages.push({ type: "page", value: 1, key: "page-1" });

      if (currentPage <= 3) {
        // Near the start
        for (let i = 2; i <= 4; i++) {
          pages.push({ type: "page", value: i, key: `page-${i}` });
        }
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-start" });
        pages.push({
          type: "page",
          value: totalPages,
          key: `page-${totalPages}`,
        });
      } else if (currentPage >= totalPages - 2) {
        // Near the end
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-start" });
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push({ type: "page", value: i, key: `page-${i}` });
        }
      } else {
        // In the middle
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-start" });
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push({ type: "page", value: i, key: `page-${i}` });
        }
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-end" });
        pages.push({
          type: "page",
          value: totalPages,
          key: `page-${totalPages}`,
        });
      }
    }

    return pages;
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
            {filteredDevices.length === 0
              ? "No devices"
              : totalPages > 1
              ? `Showing ${startIndex + 1}-${Math.min(
                  endIndex,
                  filteredDevices.length
                )} of ${filteredDevices.length} devices`
              : `${filteredDevices.length} ${
                  filteredDevices.length === 1 ? "device" : "devices"
                }`}
          </div>
        </div>
      )}

      {/* Table or Empty State */}
      {hasFilteredResults ? (
        <Card className="bg-white rounded-lg overflow-hidden">
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <Table className="w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[150px]">
                      Device Name
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[100px]">
                      Brand
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[100px]">
                      Hardware Type
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[90px]">
                      Display Size
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[140px]">
                      RAM
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[150px]">
                      Disk Space
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[200px]">
                      Processor
                    </TableHead>
                    <TableHead className="p-4 text-sm text-center font-semibold text-gray-900 w-[100px]">
                      Status
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[100px]">
                      Price
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[100px]">
                      Created
                    </TableHead>
                    <TableHead className="p-4 text-sm font-semibold text-gray-900 w-[180px]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedDevices.map((device) => {
                    const isDeleted = device.status === "deleted";
                    const isDisabled = device.status === "disabled";
                    
                    return (
                    <TableRow 
                      key={device.id}
                      className={isDeleted ? "opacity-40 blur-[1px] pointer-events-none" : ""}
                    >
                      <TableCell className="p-4 max-w-[150px]">
                        <div
                          className="font-medium text-sm truncate"
                          title={device.name}
                        >
                          {device.name}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[100px]">
                        <div className="text-sm truncate" title={device.brand}>
                          {device.brand}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[100px]">
                        <div
                          className="text-sm truncate"
                          title={getHardwareTypeName(device)}
                        >
                          {getHardwareTypeName(device)}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[90px]">
                        <div className="text-sm truncate">
                          {device.displaySize}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[140px]">
                        <div className="text-sm truncate" title={device.ram}>
                          {device.ram}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[150px]">
                        <div
                          className="text-sm truncate"
                          title={device.diskSpace}
                        >
                          {device.diskSpace}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[200px]">
                        <div
                          className="text-sm line-clamp-2"
                          title={device.processor}
                        >
                          {device.processor}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[100px]">
                        <div className="flex justify-center items-center">
                          <Badge 
                            className={`text-xs uppercase whitespace-nowrap ${
                              device.status === "rental" 
                                ? "bg-primary-orange hover:bg-primary-orange/90 text-white" 
                                : device.status === "disabled"
                                ? "bg-gray-400 hover:bg-gray-500 text-white"
                                : device.status === "deleted"
                                ? "bg-red-500/80 hover:bg-red-500 text-white"
                                : "bg-gray-500/50 text-white"
                            }`}
                          >
                            {device.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[100px]">
                        <div className="text-sm text-gray-700 whitespace-nowrap">
                          {device.price ? `$${device.price}/month` : "N/A"}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[100px]">
                        <div className="text-sm text-gray-700 whitespace-nowrap">
                          {formatDate(device.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 max-w-[180px]">
                        {!isDeleted && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => onEditDevice?.(device)}
                                className="cursor-pointer"
                              >
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              {isDisabled ? (
                                <DropdownMenuItem
                                  onClick={() => enableDeviceMutation.mutate(device.id)}
                                  className="cursor-pointer text-green-600"
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Enable
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => disableDeviceMutation.mutate(device.id)}
                                  className="cursor-pointer text-orange-600"
                                >
                                  <Ban className="h-4 w-4 mr-2" />
                                  Disable
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete "${device.name}"? This action cannot be undone.`)) {
                                    deleteDeviceMutation.mutate(device.id);
                                  }
                                }}
                                className="cursor-pointer text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Pagination */}
      {hasFilteredResults && totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={
                  currentPage === 1
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>

            {getPageNumbers().map((page) => {
              if (page.type === "ellipsis") {
                return (
                  <PaginationItem key={page.key}>
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }

              return (
                <PaginationItem key={page.key}>
                  <PaginationLink
                    onClick={() => setCurrentPage(page.value)}
                    isActive={currentPage === page.value}
                    className="cursor-pointer"
                  >
                    {page.value}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className={
                  currentPage === totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Empty State */}
      {!hasFilteredResults && (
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
