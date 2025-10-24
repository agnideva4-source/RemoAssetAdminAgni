"use client";

import { ArrowLeft, Filter, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { DeviceRequest } from "@/lib/interface/device-requests";
import { REQUEST_STATUSES } from "@/lib/interface/device-requests";
import DeviceRequestCard from "./DeviceRequestCard";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 12;

interface DeviceRequestsContentProps {
  organizationId?: string;
  organizationName?: string;
  onBack?: () => void;
}

export default function DeviceRequestsContent({
  organizationId,
  organizationName,
  onBack,
}: DeviceRequestsContentProps) {
  const [requests, setRequests] = useState<Partial<DeviceRequest>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingRequestId, setUpdatingRequestId] = useState<string | null>(
    null,
  );

  // Filter and pagination state
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"createdAt" | "updatedAt" | "urgency">(
    "createdAt",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentOffset, setCurrentOffset] = useState(0);

  // Pagination metadata
  const [pagination, setPagination] = useState({
    total: 0,
    limit: ITEMS_PER_PAGE,
    offset: 0,
    hasMore: false,
  });

  const fetchDeviceRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query parameters
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (organizationId) params.append("organizationId", organizationId);
      params.append("limit", ITEMS_PER_PAGE.toString());
      params.append("offset", currentOffset.toString());
      params.append("sortBy", sortBy);
      params.append("order", sortOrder);

      const response = await fetch(`/api/device-requests?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Failed to fetch device requests");
      }

      const data = await response.json();

      if (data.success && data.data) {
        setRequests(data.data);
        setPagination(data.pagination);
      } else {
        setRequests([]);
        setPagination({
          total: 0,
          limit: ITEMS_PER_PAGE,
          offset: 0,
          hasMore: false,
        });
      }
    } catch (err) {
      console.error("Error fetching device requests:", err);
      setError("Failed to load device requests. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sortBy, sortOrder, currentOffset, organizationId]);

  useEffect(() => {
    fetchDeviceRequests();
  }, [fetchDeviceRequests]);

  const handleStatusUpdate = async (requestId: string, status: string) => {
    try {
      setUpdatingRequestId(requestId);

      const response = await fetch(`/api/device-requests/${requestId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          reviewedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || errorData.message || "Failed to update status",
        );
      }

      const result = await response.json();

      if (result.success) {
        // Immediately update the local state for better UX
        // Update all requests with matching originalRequestId OR matching id
        setRequests((prev) =>
          prev.map((req) => {
            // Match by exact ID or by originalRequestId
            const matches =
              req.id === requestId || req.originalRequestId === requestId;
            return matches
              ? { ...req, status: status as typeof req.status }
              : req;
          }),
        );

        // Show success message
        alert(
          `Device request ${status === "approved" ? "approved" : "rejected"} successfully!`,
        );

        // Refresh the list to get latest data
        await fetchDeviceRequests();
      } else {
        // Backend returned success: false
        throw new Error(
          result.error || result.message || "Failed to update status",
        );
      }
    } catch (err) {
      console.error("Error updating status:", err);
      alert(
        err instanceof Error
          ? err.message
          : "Failed to update device request status",
      );
    } finally {
      setUpdatingRequestId(null);
    }
  };

  const handlePageChange = (newOffset: number) => {
    setCurrentOffset(newOffset);
  };

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
    setCurrentOffset(0); // Reset to first page when filter changes
  };

  const handleSortChange = (
    newSortBy: "createdAt" | "updatedAt" | "urgency",
  ) => {
    if (newSortBy === sortBy) {
      // Toggle sort order if clicking the same field
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(newSortBy);
      setSortOrder("desc");
    }
    setCurrentOffset(0); // Reset to first page when sort changes
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <Button
          onClick={fetchDeviceRequests}
          variant="outline"
          className="mt-4"
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          {onBack && (
            <Button
              onClick={onBack}
              variant="ghost"
              size="sm"
              className="gap-2 mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Organizations
            </Button>
          )}
          <h1 className="text-2xl font-bold text-gray-900">
            {organizationName
              ? `${organizationName} - Device Requests`
              : "Device Requests"}
          </h1>
          <p className="text-gray-600 mt-1">
            {organizationName
              ? `Manage device requests from ${organizationName}`
              : "Manage and review employee device requests"}
          </p>
        </div>
        <Button
          onClick={fetchDeviceRequests}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Filters and Sort */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Status Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter:</span>
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant={statusFilter === "all" ? "default" : "outline"}
                className={
                  statusFilter === "all"
                    ? "bg-primary-orange hover:bg-action-hover"
                    : ""
                }
                onClick={() => handleStatusFilterChange("all")}
              >
                All
              </Button>
              {REQUEST_STATUSES.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={statusFilter === status ? "default" : "outline"}
                  className={
                    statusFilter === status
                      ? "bg-primary-orange hover:bg-action-hover"
                      : ""
                  }
                  onClick={() => handleStatusFilterChange(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={sortBy === "createdAt" ? "default" : "outline"}
                className={
                  sortBy === "createdAt"
                    ? "bg-primary-orange hover:bg-action-hover"
                    : ""
                }
                onClick={() => handleSortChange("createdAt")}
              >
                Created{" "}
                {sortBy === "createdAt" && (sortOrder === "asc" ? "↑" : "↓")}
              </Button>
              <Button
                size="sm"
                variant={sortBy === "urgency" ? "default" : "outline"}
                className={
                  sortBy === "urgency"
                    ? "bg-primary-orange hover:bg-action-hover"
                    : ""
                }
                onClick={() => handleSortChange("urgency")}
              >
                Urgency{" "}
                {sortBy === "urgency" && (sortOrder === "asc" ? "↑" : "↓")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600">
        Found <span className="font-semibold">{pagination.total}</span> request
        {pagination.total !== 1 ? "s" : ""}
      </div>

      {/* Content */}
      {requests.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 text-lg mb-4">
            {statusFilter === "all"
              ? "No device requests found"
              : `No ${statusFilter} requests found`}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map((request) => (
              <DeviceRequestCard
                key={request.id}
                request={request}
                onStatusUpdate={handleStatusUpdate}
                isUpdating={
                  updatingRequestId === request.id ||
                  updatingRequestId === request.originalRequestId
                }
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.total > ITEMS_PER_PAGE && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <Pagination
                currentOffset={currentOffset}
                limit={ITEMS_PER_PAGE}
                total={pagination.total}
                hasMore={pagination.hasMore}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
