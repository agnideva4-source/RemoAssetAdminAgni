"use client";

import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { DeviceRequest } from "@/lib/interface/device-requests";
import DeviceRequestCard from "./DeviceRequestCard";

export default function DeviceRequestsContent() {
  const [requests, setRequests] = useState<Partial<DeviceRequest>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeviceRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/device-requests");

      if (!response.ok) {
        throw new Error("Failed to fetch device requests");
      }

      const data = await response.json();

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
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No device requests found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Device Requests</h1>
          <p className="text-gray-600 mt-1">
            Manage and review employee device requests
          </p>
        </div>
        <div className="text-sm text-gray-500">
          Total: {requests.length} requests
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((request) => (
          <DeviceRequestCard
            key={request.id}
            request={request}
            onStatusUpdate={handleStatusUpdate}
          />
        ))}
      </div>
    </div>
  );
}
