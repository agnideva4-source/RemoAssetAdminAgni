"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, User, Building2, Laptop, Clock } from "lucide-react";
import type { LogType, LogUnion } from "@/lib/interface/logs";

// Format date and time in exact format: YYYY-MM-DD HH:mm:ss
const formatExactDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// Format date for mobile (shorter format)
const formatMobileDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  
  return `${month}/${day} ${hours}:${minutes}`;
};

// Get log type badge color
const getLogTypeBadge = (type: LogType) => {
  const variants: Record<
    LogType,
    { variant: "default" | "secondary" | "outline"; className?: string }
  > = {
    device: {
      variant: "default",
      className: "bg-blue-100 text-blue-800 border-blue-200",
    },
    employee: {
      variant: "default",
      className: "bg-green-100 text-green-800 border-green-200",
    },
    activity: {
      variant: "default",
      className: "bg-purple-100 text-purple-800 border-purple-200",
    },
    buyback: {
      variant: "default",
      className: "bg-orange-100 text-orange-800 border-orange-200",
    },
    mdm: {
      variant: "default",
      className: "bg-cyan-100 text-cyan-800 border-cyan-200",
    },
    shipment: {
      variant: "default",
      className: "bg-teal-100 text-teal-800 border-teal-200",
    },
    replacement: {
      variant: "default",
      className: "bg-pink-100 text-pink-800 border-pink-200",
    },
    order: {
      variant: "default",
      className: "bg-amber-100 text-amber-800 border-amber-200",
    },
  };
  return variants[type] || { variant: "secondary" };
};

// Format action name for display
const formatAction = (action: string) => {
  return action
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

interface LogsTableProps {
  logs: LogUnion[];
  isLoading?: boolean;
  searchTerm?: string;
  currentPage?: number;
}

export default function LogsTable({
  logs,
  isLoading,
  searchTerm,
  currentPage = 1,
}: LogsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((key) => (
          <Skeleton key={key} className="h-20 sm:h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center">
        <div className="p-3 sm:p-4 rounded-full bg-muted">
          <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
        </div>
        <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-semibold">No logs found</h3>
        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground px-4">
          {searchTerm
            ? "Try adjusting your search criteria"
            : "No logs available for this organization"}
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Card Layout (< md) */}
      <div className="block md:hidden space-y-2 sm:space-y-3">
        {logs.map((log, index) => {
          const typeBadge = getLogTypeBadge(log.type);
          const formattedDate = formatMobileDateTime(log.createdAt);

          return (
            <div
              key={log.id}
              className="rounded-lg border bg-white p-3 space-y-2 hover:bg-muted/50 hover:border-primary/30 transition-all duration-200"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              {/* Header: Type Badge + Action + Time */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <Badge
                    variant={typeBadge.variant}
                    className={`${typeBadge.className} text-[10px] px-1.5 py-0.5 capitalize`}
                  >
                    {log.type}
                  </Badge>
                  <span className="text-xs sm:text-sm font-medium truncate">{formatAction(log.action)}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground shrink-0">
                  <Clock className="h-3 w-3" />
                  {formattedDate}
                </div>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-foreground line-clamp-2">{log.description}</p>

              {/* Footer: Organization, User, Device */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-2 border-t text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Building2 className="h-3 w-3 text-primary shrink-0" />
                  <span className="font-medium truncate max-w-[100px] sm:max-w-[140px]">{log.organizationName}</span>
                </div>
                {log.userName && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <User className="h-3 w-3 text-muted-foreground shrink-0" />
                    <span className="truncate max-w-[80px] sm:max-w-[120px]">{log.userName}</span>
                  </div>
                )}
                {log.deviceName && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Laptop className="h-3 w-3 text-muted-foreground shrink-0" />
                    <span className="truncate max-w-[80px] sm:max-w-[120px]">{log.deviceName}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablet/Desktop Table Layout (>= md) */}
      <div className="hidden md:block rounded-lg border w-full max-w-full overflow-hidden">
        <div className="w-full overflow-x-auto">
          <Table className="w-full min-w-[600px]">
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-[160px] lg:w-[200px]">Action</TableHead>
                <TableHead className="min-w-[200px]">Description</TableHead>
                <TableHead className="w-[130px] hidden lg:table-cell">Organization</TableHead>
                <TableHead className="w-[100px] hidden xl:table-cell">User</TableHead>
                <TableHead className="w-[120px] hidden xl:table-cell">Device</TableHead>
                <TableHead className="w-[140px] lg:w-[160px]">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody key={`page-${currentPage}`}>
              {logs.map((log, index) => {
                const typeBadge = getLogTypeBadge(log.type);
                const formattedDate = formatExactDateTime(log.createdAt);

                return (
                  <TableRow 
                    key={log.id} 
                    className="hover:bg-muted/50 transition-colors"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <TableCell className="py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge
                          variant={typeBadge.variant}
                          className={`${typeBadge.className} text-[10px] lg:text-xs px-1.5 py-0.5 capitalize`}
                        >
                          {log.type}
                        </Badge>
                        <span className="text-xs lg:text-sm">{formatAction(log.action)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="text-xs lg:text-sm line-clamp-2" title={log.description}>
                        {log.description}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 hidden lg:table-cell">
                      <div className="text-xs lg:text-sm font-medium truncate" title={log.organizationName}>
                        {log.organizationName}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 hidden xl:table-cell">
                      {log.userName ? (
                        <div className="text-xs lg:text-sm truncate" title={log.userName}>
                          {log.userName}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs lg:text-sm">N/A</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3 hidden xl:table-cell">
                      {log.deviceName ? (
                        <div className="text-xs lg:text-sm truncate" title={log.deviceName}>
                          {log.deviceName}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs lg:text-sm">N/A</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="text-xs lg:text-sm text-muted-foreground whitespace-nowrap">
                        {formattedDate}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}

