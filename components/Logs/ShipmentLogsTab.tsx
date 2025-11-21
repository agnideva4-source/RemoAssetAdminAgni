"use client";

import { useMemo } from "react";
import { useLogs } from "@/lib/hooks/useLogs";
import ShipmentLogsTable from "./ShipmentLogsTable";
import { getAllMockShipmentLogs } from "@/lib/mocks/shipmentLogs";
import type { ShipmentLog } from "@/lib/interface/logs";

interface ShipmentLogsTabProps {
  organizationId: string;
  searchTerm: string;
}

export default function ShipmentLogsTab({
  organizationId,
  searchTerm,
}: ShipmentLogsTabProps) {
  const { data: logs, isLoading, error } = useLogs({
    organizationId,
    type: "shipment",
  });

  // Use mock data for now since there's no backend integration yet
  // When backend is ready, remove the mock data fallback
  // Currently showing all mock logs regardless of organization for demo purposes
  const allMockLogs = getAllMockShipmentLogs();
  
  // Use API logs if available, otherwise use mock data
  // Don't show loading state for mock data
  const shipmentLogs = (logs && logs.length > 0 ? logs : allMockLogs) as ShipmentLog[];
  const showLoading = isLoading && !error && shipmentLogs.length === 0;

  // Filter logs by search term
  const filteredLogs = useMemo(() => {
    if (!shipmentLogs || shipmentLogs.length === 0) return [];

    return shipmentLogs.filter((log: ShipmentLog) => {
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
  }, [shipmentLogs, searchTerm]);

  return <ShipmentLogsTable logs={filteredLogs} isLoading={showLoading} searchTerm={searchTerm} />;
}

