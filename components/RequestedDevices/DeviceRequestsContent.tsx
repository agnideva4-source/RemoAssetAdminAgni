"use client";

import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import type { DeviceRequest } from "@/lib/interface/device-requests";
import DeviceRequestCard from "./DeviceRequestCard";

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
    null
  );

  const fetchDeviceRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/devices/admin/raw`,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;

      if (data.success && data.data) {
        setRequests(data.data);
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error("Error fetching device requests:", err);
      setError("Failed to load device requests. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeviceRequests();
  }, [fetchDeviceRequests]);

  const handleStatusUpdate = async (requestId: string, status: string) => {
    try {
      setUpdatingRequestId(requestId);

      const response = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/devices/request/${requestId}/status`,
        {
          status,
          reviewedAt: new Date().toISOString(),
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result = response.data;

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
          })
        );

        // Show success message
        alert(
          `Device request ${
            status === "approved" ? "approved" : "rejected"
          } successfully!`
        );

        // Refresh the list to get latest data
        await fetchDeviceRequests();
      } else {
        // Backend returned success: false
        throw new Error(
          result.error || result.message || "Failed to update status"
        );
      }
    } catch (err) {
      console.error("Error updating status:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to update device request status";
      alert(errorMessage);
    } finally {
      setUpdatingRequestId(null);
    }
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

      {/* Content */}
      {requests.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 text-lg mb-4">No device requests found</p>
        </div>
      ) : (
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
      )}
    </div>
  );
}
