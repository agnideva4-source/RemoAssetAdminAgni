"use client";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useCustomPagination } from "@/lib/hooks/useCustomPagination";
import { useLogs } from "@/lib/hooks/useLogs";
import type { LogUnion } from "@/lib/interface/logs";
import { useMemo } from "react";
import LogsTable from "./LogsTable";

interface AllLogsTabProps {
  organizationId: string;
  searchTerm: string;
  excludeBuyback?: boolean;
  rentalDevice?: boolean;
}

export default function AllLogsTab({
  organizationId,
  searchTerm,
  excludeBuyback = false,
  rentalDevice = false,
}: AllLogsTabProps) {
  const { data: logs, isLoading } = useLogs({
    organizationId,
    rentalDevice: rentalDevice ? true : undefined,
  });

  // Filter logs by search term and optionally exclude buyback logs and rental device logs
  const filteredLogs = useMemo(() => {
    if (!logs) return [];

    const filtered = logs.filter((log: LogUnion) => {
      // Exclude buyback logs if requested
      if (excludeBuyback && log.type === "buyback") {
        return false;
      }

      // Exclude rental device logs if rentalDevice is false or undefined
      // This ensures rental logs only show in Rental Devices view
      if (rentalDevice === false || rentalDevice === undefined) {
        const metadata = log.metadata as Record<string, unknown> | undefined;
        if (metadata?.isRental === true) {
          return false;
        }
      }

      // Exclude replacement logs from Requested Devices (they're rental-specific)
      if (
        (rentalDevice === false || rentalDevice === undefined) &&
        log.type === "replacement"
      ) {
        return false;
      }

      const matchesSearch =
        searchTerm === "" ||
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.organizationName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        log.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.type === "device" &&
          "deviceName" in log &&
          log.deviceName?.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesSearch;
    });

    // Sort by createdAt descending (newest first)
    return filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA;
    });
  }, [logs, searchTerm, excludeBuyback, rentalDevice]);

  const { paginatedItems, totalPages, currentPage, setCurrentPage } =
    useCustomPagination(filteredLogs, searchTerm);

  return (
    <div className="space-y-4">
      <LogsTable
        logs={paginatedItems}
        isLoading={isLoading}
        searchTerm={searchTerm}
        currentPage={currentPage}
      />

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
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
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
