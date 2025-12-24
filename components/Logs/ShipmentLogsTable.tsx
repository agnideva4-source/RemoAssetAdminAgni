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
import { FileText, Copy, CheckCircle2 } from "lucide-react";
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
    e?.stopPropagation(); // Prevent row click when copying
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
    const skeletonKeys = [
      "skeleton-1",
      "skeleton-2",
      "skeleton-3",
      "skeleton-4",
      "skeleton-5",
    ];
    return (
      <div className="space-y-4">
        {skeletonKeys.map((key) => (
          <Skeleton key={key} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="p-4 rounded-full bg-muted">
          <FileText className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-lg font-semibold">No shipment logs found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {searchTerm
            ? "Try adjusting your search criteria"
            : "No shipment logs available for this organization"}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Tracking Number</TableHead>
              <TableHead>From Address</TableHead>
              <TableHead>To Address</TableHead>
              <TableHead>Organization</TableHead>
              <TableHead>Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody key={`page-${currentPage}`} className="transition-opacity duration-300">
            {logs.map((log, index) => {
              const statusBadge = getStatusBadge(log.action);
              const formattedDate = formatExactDateTime(log.createdAt);
              const fromAddress = log.metadata?.fromAddress || "N/A";
              const toAddress = log.metadata?.toAddress || "N/A";
              const trackingNumber = log.metadata?.trackingNumber || "N/A";

              return (
                <TableRow 
                  key={log.id} 
                  className={`hover:bg-muted/50 cursor-pointer animate-[fadeIn_0.3s_ease-in-out]`}
                  style={{ animationDelay: `${index * 30}ms` }}
                  onClick={() => handleRowClick(log)}
                >
                  <TableCell className="font-medium">
                    <Badge
                      variant="default"
                      className={statusBadge.className}
                    >
                      {formatAction(log.action)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm max-w-xs">
                      {log.description}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-mono">
                      {trackingNumber}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="text-sm max-w-[200px] truncate" title={fromAddress}>
                        {fromAddress}
                      </div>
                      {fromAddress !== "N/A" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={(e) => copyToClipboard(fromAddress, "From Address", log.id, e)}
                        >
                          {copiedId === `${log.id}-From Address` ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="text-sm max-w-[200px] truncate" title={toAddress}>
                        {toAddress}
                      </div>
                      {toAddress !== "N/A" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={(e) => copyToClipboard(toAddress, "To Address", log.id, e)}
                        >
                          {copiedId === `${log.id}-To Address` ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-medium">{log.organizationName}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {formattedDate}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <ShipmentLogPreviewModal
        log={selectedLog}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </>
  );
}

