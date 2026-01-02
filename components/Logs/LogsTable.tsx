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
import { FileText } from "lucide-react";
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
        <h3 className="mt-4 text-lg font-semibold">No logs found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {searchTerm
            ? "Try adjusting your search criteria"
            : "No logs available for this organization"}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Action</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Organization</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Device</TableHead>
            <TableHead>Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody key={`page-${currentPage}`} className="transition-opacity duration-300">
          {logs.map((log, index) => {
            const typeBadge = getLogTypeBadge(log.type);
            const formattedDate = formatExactDateTime(log.createdAt);

            return (
              <TableRow 
                key={log.id} 
                className={`hover:bg-muted/50 animate-[fadeIn_0.3s_ease-in-out]`}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={typeBadge.variant}
                      className={typeBadge.className}
                    >
                      {log.type}
                    </Badge>
                    <span className="text-sm">{formatAction(log.action)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">{log.description}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm font-medium">{log.organizationName}</div>
                </TableCell>
                <TableCell>
                  {log.userName ? (
                    <div className="text-sm">{log.userName}</div>
                  ) : (
                    <span className="text-muted-foreground text-sm">N/A</span>
                  )}
                </TableCell>
                <TableCell>
                  {log.deviceName ? (
                    <div className="text-sm">{log.deviceName}</div>
                  ) : (
                    <span className="text-muted-foreground text-sm">N/A</span>
                  )}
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
  );
}

