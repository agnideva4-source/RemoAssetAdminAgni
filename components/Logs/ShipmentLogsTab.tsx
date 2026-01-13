"use client";

import { useMemo } from "react";
import { useLogs } from "@/lib/hooks/useLogs";
import { useCustomPagination } from "@/lib/hooks/useCustomPagination";
import ShipmentLogsTable from "./ShipmentLogsTable";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { getAllMockShipmentLogs } from "@/lib/mocks/shipmentLogs";
import type { ShipmentLog } from "@/lib/interface/logs";

interface ShipmentLogsTabProps {
  organizationId: string;
  searchTerm: string;
  rentalDevice?: boolean;
}

export default function ShipmentLogsTab({
  organizationId,
  searchTerm,
  rentalDevice = false,
}: ShipmentLogsTabProps) {
  const { data: logs, isLoading, error } = useLogs({
    organizationId,
    type: "shipment",
    rentalDevice: rentalDevice ? true : undefined,
  });

  // Use mock data for now since there's no backend integration yet
  const allMockLogs = getAllMockShipmentLogs();
  
  // Use API logs if available, otherwise use mock data
  const shipmentLogs = (logs && logs.length > 0 ? logs : allMockLogs) as ShipmentLog[];
  const showLoading = isLoading && !error && shipmentLogs.length === 0;

  // Filter logs by search term and exclude rental device logs if rentalDevice is false
  const filteredLogs = useMemo(() => {
    if (!shipmentLogs || shipmentLogs.length === 0) return [];

    const filtered = shipmentLogs.filter((log: ShipmentLog) => {
      if (rentalDevice === false || rentalDevice === undefined) {
        const metadata = log.metadata as Record<string, unknown> | undefined;
        if (metadata?.isRental === true) {
          return false;
        }
      }

      const matchesSearch =
        searchTerm === "" ||
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.organizationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.metadata?.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.metadata?.fromAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.metadata?.toAddress?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesSearch;
    });

    return filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA;
    });
  }, [shipmentLogs, searchTerm, rentalDevice]);

  const { paginatedItems, totalPages, currentPage, setCurrentPage } = useCustomPagination(
    filteredLogs,
    searchTerm
  );

  // Generate page numbers to display (responsive)
  const getVisiblePages = () => {
    const pages: (number | "ellipsis")[] = [];
    
    if (totalPages <= 5) {
      // Show all pages if 5 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push("ellipsis");
      }
      
      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) {
          pages.push(i);
        }
      }
      
      if (currentPage < totalPages - 2) {
        pages.push("ellipsis");
      }
      
      // Always show last page
      if (!pages.includes(totalPages)) {
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="space-y-3 sm:space-y-4 w-full max-w-full overflow-hidden">
      <ShipmentLogsTable logs={paginatedItems} isLoading={showLoading} searchTerm={searchTerm} currentPage={currentPage} />
      
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          {/* Page info for mobile */}
          <div className="text-xs sm:text-sm text-muted-foreground order-2 sm:order-1">
            Page {currentPage} of {totalPages}
          </div>
          
          <Pagination className="order-1 sm:order-2">
            <PaginationContent className="gap-1">
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={`h-8 w-8 sm:h-9 sm:w-auto sm:px-3 p-0 sm:p-2 transition-all duration-200 ${
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer hover:bg-muted"
                  }`}
                />
              </PaginationItem>

              {/* Mobile: Show only current page */}
              <div className="hidden sm:contents">
                {getVisiblePages().map((page, idx) => (
                  page === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-before-${idx > 2 ? "end" : "start"}`}>
                      <PaginationEllipsis className="h-8 w-8" />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="h-8 w-8 sm:h-9 sm:w-9 text-xs sm:text-sm cursor-pointer transition-all duration-200 hover:bg-muted"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  )
                ))}
              </div>

              {/* Mobile: Only show current page number */}
              <div className="sm:hidden">
                <PaginationItem>
                  <PaginationLink
                    isActive
                    className="h-8 w-8 text-xs cursor-default"
                  >
                    {currentPage}
                  </PaginationLink>
                </PaginationItem>
              </div>

              <PaginationItem>
                <PaginationNext
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={`h-8 w-8 sm:h-9 sm:w-auto sm:px-3 p-0 sm:p-2 transition-all duration-200 ${
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer hover:bg-muted"
                  }`}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}

