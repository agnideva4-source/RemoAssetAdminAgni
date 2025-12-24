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
  // When backend is ready, remove the mock data fallback
  // Currently showing all mock logs regardless of organization for demo purposes
  const allMockLogs = getAllMockShipmentLogs();
  
  // Use API logs if available, otherwise use mock data
  // Don't show loading state for mock data
  const shipmentLogs = (logs && logs.length > 0 ? logs : allMockLogs) as ShipmentLog[];
  const showLoading = isLoading && !error && shipmentLogs.length === 0;

  // Filter logs by search term and exclude rental device logs if rentalDevice is false
  const filteredLogs = useMemo(() => {
    if (!shipmentLogs || shipmentLogs.length === 0) return [];

    const filtered = shipmentLogs.filter((log: ShipmentLog) => {
      // Exclude rental device logs if rentalDevice is false or undefined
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

    // Sort by createdAt descending (newest first)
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

  return (
    <div className="space-y-4">
      <ShipmentLogsTable logs={paginatedItems} isLoading={showLoading} searchTerm={searchTerm} currentPage={currentPage} />
      
      {totalPages > 1 && (
        <Pagination className="transition-opacity duration-300">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`transition-all duration-200 ${
                  currentPage === 1
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer hover:scale-105 active:scale-95"
                }`}
              />
            </PaginationItem>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  onClick={() => setCurrentPage(page)}
                  isActive={currentPage === page}
                  className="cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95"
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`transition-all duration-200 ${
                  currentPage === totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer hover:scale-105 active:scale-95"
                }`}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}

