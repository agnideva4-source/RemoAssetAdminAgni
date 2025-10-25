"use client";

import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useDeviceRequests,
  useUpdateDeviceRequestStatus,
} from "@/lib/hooks/useDeviceRequests";
import DeviceRequestCard from "./DeviceRequestCard";

interface DeviceRequestsContentProps {
  organizationId?: string;
  organizationName?: string;
  onBack?: () => void;
}

export default function DeviceRequestsContent({
  organizationId: _organizationId,
  organizationName: _organizationName,
  onBack: _onBack,
}: DeviceRequestsContentProps) {
  const {
    data: requests = [],
    isLoading,
    error,
    refetch,
  } = useDeviceRequests();
  const updateStatusMutation = useUpdateDeviceRequestStatus();

  const handleStatusUpdate = (requestId: string, status: string) => {
    updateStatusMutation.mutate({
      requestId,
      status: status as "pending" | "approved" | "rejected" | "fulfilled",
      reviewedAt: new Date().toISOString(),
    });
  };

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">
          {error instanceof Error
            ? error.message
            : "Failed to load device requests. Please try again later."}
        </p>
        <Button onClick={handleRefresh} variant="outline" className="mt-4">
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
          {_onBack && (
            <Button
              onClick={_onBack}
              variant="ghost"
              size="sm"
              className="gap-2 mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Organizations
            </Button>
          )}
          <h1 className="text-2xl font-bold text-gray-900">
            {_organizationName
              ? `${_organizationName} - Device Requests`
              : "Device Requests"}
          </h1>
          <p className="text-gray-600 mt-1">
            {_organizationName
              ? `Manage device requests from ${_organizationName}`
              : "Manage and review employee device requests"}
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={isLoading}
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
              isUpdating={updateStatusMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
