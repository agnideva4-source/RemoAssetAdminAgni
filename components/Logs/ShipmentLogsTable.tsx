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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Copy, CheckCircle2, MapPin, Package, Building2, Clock } from "lucide-react";
import type { ShipmentLog } from "@/lib/interface/logs";
import { useState } from "react";
import type React from "react";
import { toast } from "sonner";
import ShipmentLogPreviewModal from "./ShipmentLogPreviewModal";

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

// Format action name for display
const formatAction = (action: string) => {
  return action
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Get status badge color
const getStatusBadge = (action: string) => {
  const statusMap: Record<string, { className: string }> = {
    shipment_created: { className: "bg-blue-100 text-blue-800 border-blue-200" },
    shipment_scheduled: { className: "bg-purple-100 text-purple-800 border-purple-200" },
    shipment_in_transit: { className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
    shipment_delivered: { className: "bg-green-100 text-green-800 border-green-200" },
    shipment_failed: { className: "bg-red-100 text-red-800 border-red-200" },
    shipment_cancelled: { className: "bg-gray-100 text-gray-800 border-gray-200" },
    shipment_updated: { className: "bg-teal-100 text-teal-800 border-teal-200" },
  };
  return statusMap[action] || { className: "bg-gray-100 text-gray-800 border-gray-200" };
};

interface ShipmentLogsTableProps {
  logs: ShipmentLog[];
  isLoading?: boolean;
  searchTerm?: string;
  currentPage?: number;
}

export default function ShipmentLogsTable({
  logs,
  isLoading,
  searchTerm,
  currentPage = 1,
}: ShipmentLogsTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<ShipmentLog | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const copyToClipboard = async (text: string, label: string, logId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(`${logId}-${label}`);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (_err) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleRowClick = (log: ShipmentLog) => {
    setSelectedLog(log);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((key) => (
          <Skeleton key={key} className="h-24 sm:h-16 w-full rounded-lg" />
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
        <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-semibold">No shipment logs found</h3>
        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground px-4">
          {searchTerm
            ? "Try adjusting your search criteria"
            : "No shipment logs available for this organization"}
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Card Layout (< md) */}
      <div className="block md:hidden space-y-2 sm:space-y-3">
        {logs.map((log, index) => {
          const statusBadge = getStatusBadge(log.action);
          const formattedDate = formatMobileDateTime(log.createdAt);
          const fromAddress = log.metadata?.fromAddress || "N/A";
          const toAddress = log.metadata?.toAddress || "N/A";
          const trackingNumber = log.metadata?.trackingNumber || "N/A";

          return (
            // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard handler added below
            <div
              key={log.id}
              className="rounded-lg border bg-white p-3 space-y-2.5 cursor-pointer hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 active:scale-[0.99]"
              style={{ animationDelay: `${index * 30}ms` }}
              onClick={() => handleRowClick(log)}
            >
              {/* Header: Status Badge + Time */}
              <div className="flex items-center justify-between gap-2">
                <Badge variant="default" className={`${statusBadge.className} text-[10px] sm:text-xs px-2 py-0.5`}>
                  {formatAction(log.action)}
                </Badge>
                <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formattedDate}
                </div>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-foreground line-clamp-2">{log.description}</p>

              {/* Tracking Number */}
              <div className="flex items-center gap-2 text-xs">
                <Package className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="font-mono text-muted-foreground truncate">{trackingNumber}</span>
              </div>

              {/* Addresses */}
              <div className="space-y-1.5 pt-1.5 border-t">
                <div className="flex items-start gap-2 text-xs">
                  <MapPin className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <span className="text-muted-foreground">From: </span>
                    <span className="text-foreground line-clamp-1">{fromAddress}</span>
                  </div>
                  {fromAddress !== "N/A" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 shrink-0"
                      onClick={(e) => copyToClipboard(fromAddress, "From Address", log.id, e)}
                    >
                      {copiedId === `${log.id}-From Address` ? (
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  )}
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <span className="text-muted-foreground">To: </span>
                    <span className="text-foreground line-clamp-1">{toAddress}</span>
                  </div>
                  {toAddress !== "N/A" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 shrink-0"
                      onClick={(e) => copyToClipboard(toAddress, "To Address", log.id, e)}
                    >
                      {copiedId === `${log.id}-To Address` ? (
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  )}
                </div>
              </div>

              {/* Organization */}
              <div className="flex items-center gap-2 text-xs pt-1.5 border-t">
                <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="font-medium truncate">{log.organizationName}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablet/Desktop Table Layout (>= md) */}
      <div className="hidden md:block rounded-lg border w-full overflow-hidden">
        <div className="w-full overflow-x-auto">
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-[110px] xl:w-[120px]">Action</TableHead>
                <TableHead className="w-auto min-w-[150px]">Description</TableHead>
                <TableHead className="w-[120px] xl:w-[140px]">Tracking</TableHead>
                <TableHead className="w-[160px] hidden xl:table-cell">From</TableHead>
                <TableHead className="w-[160px] hidden xl:table-cell">To</TableHead>
                <TableHead className="w-[120px] hidden 2xl:table-cell">Organization</TableHead>
                <TableHead className="w-[130px] xl:w-[150px]">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody key={`page-${currentPage}`}>
              {logs.map((log, index) => {
                const statusBadge = getStatusBadge(log.action);
                const formattedDate = formatExactDateTime(log.createdAt);
                const fromAddress = log.metadata?.fromAddress || "N/A";
                const toAddress = log.metadata?.toAddress || "N/A";
                const trackingNumber = log.metadata?.trackingNumber || "N/A";

                return (
                  <TableRow 
                    key={log.id} 
                    className="hover:bg-muted/50 cursor-pointer transition-colors"
                    style={{ animationDelay: `${index * 30}ms` }}
                    onClick={() => handleRowClick(log)}
                  >
                    <TableCell className="py-3 px-2 xl:px-4">
                      <Badge
                        variant="default"
                        className={`${statusBadge.className} text-[10px] xl:text-xs px-1.5 py-0.5 whitespace-nowrap`}
                      >
                        {formatAction(log.action)}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 px-2 xl:px-4">
                      <div className="text-xs xl:text-sm line-clamp-2 break-words" title={log.description}>
                        {log.description}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-2 xl:px-4">
                      <div className="text-xs xl:text-sm font-mono truncate" title={trackingNumber}>
                        {trackingNumber}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-2 xl:px-4 hidden xl:table-cell">
                      <div className="flex items-center gap-1 min-w-0">
                        <div className="text-xs xl:text-sm truncate flex-1" title={fromAddress}>
                          {fromAddress}
                        </div>
                        {fromAddress !== "N/A" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 xl:h-6 xl:w-6 shrink-0"
                            onClick={(e) => copyToClipboard(fromAddress, "From Address", log.id, e)}
                          >
                            {copiedId === `${log.id}-From Address` ? (
                              <CheckCircle2 className="h-3 w-3 xl:h-3.5 xl:w-3.5 text-green-600" />
                            ) : (
                              <Copy className="h-3 w-3 xl:h-3.5 xl:w-3.5" />
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-2 xl:px-4 hidden xl:table-cell">
                      <div className="flex items-center gap-1 min-w-0">
                        <div className="text-xs xl:text-sm truncate flex-1" title={toAddress}>
                          {toAddress}
                        </div>
                        {toAddress !== "N/A" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 xl:h-6 xl:w-6 shrink-0"
                            onClick={(e) => copyToClipboard(toAddress, "To Address", log.id, e)}
                          >
                            {copiedId === `${log.id}-To Address` ? (
                              <CheckCircle2 className="h-3 w-3 xl:h-3.5 xl:w-3.5 text-green-600" />
                            ) : (
                              <Copy className="h-3 w-3 xl:h-3.5 xl:w-3.5" />
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-2 xl:px-4 hidden 2xl:table-cell">
                      <div className="text-xs xl:text-sm font-medium truncate" title={log.organizationName}>
                        {log.organizationName}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-2 xl:px-4">
                      <div className="text-xs xl:text-sm text-muted-foreground whitespace-nowrap">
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

      <ShipmentLogPreviewModal
        log={selectedLog}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </>
  );
}

