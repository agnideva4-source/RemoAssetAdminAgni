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

// Format date relative to now
const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  }
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  }
  const days = Math.floor(diffInSeconds / 86400);
  return `${days} day${days > 1 ? "s" : ""} ago`;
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
    quote: {
      variant: "default",
      className: "bg-indigo-100 text-indigo-800 border-indigo-200",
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
}

export default function LogsTable({
  logs,
  isLoading,
  searchTerm,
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
        <TableBody>
          {logs.map((log) => {
            const typeBadge = getLogTypeBadge(log.type);
            const formattedDate = formatRelativeTime(log.createdAt);

            return (
              <TableRow key={log.id} className="hover:bg-muted/50">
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
                  {log.type === "device" &&
                  "deviceName" in log &&
                  log.deviceName ? (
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

