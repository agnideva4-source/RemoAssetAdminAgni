"use client";

import { useMemo } from "react";
import { useLogs } from "@/lib/hooks/useLogs";
import LogsTable from "./LogsTable";
import type { LogUnion } from "@/lib/interface/logs";

interface ShipmentLogsTabProps {
  organizationId: string;
  searchTerm: string;
}

export default function ShipmentLogsTab({
  organizationId,
  searchTerm,
}: ShipmentLogsTabProps) {
  const { data: logs, isLoading } = useLogs({
    organizationId,
    type: "shipment",
  });

  // Filter logs by search term
  const filteredLogs = useMemo(() => {
    if (!logs) return [];

    return logs.filter((log: LogUnion) => {
      const matchesSearch =
        searchTerm === "" ||
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.organizationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.type === "shipment" &&
          log.metadata &&
          typeof log.metadata === "object" &&
          "trackingNumber" in log.metadata &&
          String(log.metadata.trackingNumber).toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesSearch;
    });
  }, [logs, searchTerm]);

  return <LogsTable logs={filteredLogs} isLoading={isLoading} searchTerm={searchTerm} />;
}

