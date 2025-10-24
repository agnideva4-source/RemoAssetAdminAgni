"use client";

import { Filter, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { DeviceRequest } from "@/lib/interface/device-requests";
import { REQUEST_STATUSES } from "@/lib/interface/device-requests";
import DeviceRequestCard from "./DeviceRequestCard";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 12;

export default function DeviceRequestsContent() {
  const [requests, setRequests] = useState<Partial<DeviceRequest>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
  }, [statusFilter, sortBy, sortOrder, currentOffset]);

  useEffect(() => {
    fetchDeviceRequests();
  }, [fetchDeviceRequests]);

  const handleStatusUpdate = async (requestId: string, status: string) => {
    try {
      const response = await fetch(`/api/device-requests/${requestId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      // Refresh the list
      fetchDeviceRequests();
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update device request status");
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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Device Requests</h1>
          <p className="text-gray-600 mt-1">
            Manage and review employee device requests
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
                onClick={() => handleStatusFilterChange("all")}
              >
                All
              </Button>
              {REQUEST_STATUSES.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={statusFilter === status ? "default" : "outline"}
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
                onClick={() => handleSortChange("createdAt")}
              >
                Created{" "}
                {sortBy === "createdAt" && (sortOrder === "asc" ? "↑" : "↓")}
              </Button>
              <Button
                size="sm"
                variant={sortBy === "urgency" ? "default" : "outline"}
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
          <p className="text-gray-500 text-lg">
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
