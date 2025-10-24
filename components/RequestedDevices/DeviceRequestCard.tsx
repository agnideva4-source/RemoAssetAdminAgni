"use client";

import { Calendar, Clock, DollarSign, Laptop, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DeviceRequest } from "@/lib/interface/device-requests";

interface DeviceRequestCardProps {
  request: Partial<DeviceRequest>;
  onStatusUpdate?: (requestId: string, status: string) => void;
  isUpdating?: boolean;
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
  approved: "bg-green-100 text-green-800 border-green-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
  fulfilled: "bg-blue-100 text-blue-800 border-blue-300",
};

const urgencyColors = {
  "Low - Within 2 weeks": "bg-gray-100 text-gray-700",
  "Medium - Within 1 week": "bg-blue-100 text-blue-700",
  "High - Within 3 days": "bg-orange-100 text-orange-700",
  "Critical - Within 24 hours": "bg-red-100 text-red-700",
  Other: "bg-gray-100 text-gray-700",
};

export default function DeviceRequestCard({
  request,
  onStatusUpdate,
  isUpdating = false,
}: DeviceRequestCardProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDeviceDisplayName = () => {
    // For custom devices, prioritize brand and model name
    if (request.custom) {
      if (request.brand && request.modelName) {
        return `${request.brand} ${request.modelName}`;
      }
      if (request.brand) {
        return request.brand;
      }
      if (request.modelName) {
        return request.modelName;
      }
    }

    // Check if deviceName is "Custom Device" and we have brand/model info
    if (
      request.deviceName === "Custom Device" &&
      (request.brand || request.modelName)
    ) {
      if (request.brand && request.modelName) {
        return `${request.brand} ${request.modelName}`;
      }
      return request.brand || request.modelName || "Custom Device";
    }

    // For non-custom devices, show the device name
    return request.deviceName || "Unknown Device";
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-gray-900">
              {getDeviceDisplayName()}
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-2 flex-wrap">
              <Laptop className="h-4 w-4" />
              {request.custom && request.deviceType
                ? request.deviceType
                : request.category || "N/A"}
              {request.custom && (
                <Badge
                  variant="secondary"
                  className="bg-purple-100 text-purple-700 text-xs"
                >
                  Custom
                </Badge>
              )}
            </CardDescription>
          </div>
          <Badge
            className={`${
              statusColors[request.status as keyof typeof statusColors] ||
              statusColors.pending
            }`}
            variant="outline"
          >
            {request.status || "pending"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <User className="h-4 w-4 shrink-0" />
          <span className="font-medium">
            {request.requestedByName || "Unknown"}
          </span>
          <span className="text-gray-400">•</span>
          <span className="truncate">{request.requestedBy || "No email"}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="h-4 w-4 shrink-0" />
          <span>Requested: {formatDate(request.createdAt)}</span>
        </div>

        {request.urgency && (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 shrink-0 text-gray-600" />
            <Badge
              className={
                urgencyColors[request.urgency as keyof typeof urgencyColors] ||
                urgencyColors.Other
              }
              variant="secondary"
            >
              {request.urgency}
            </Badge>
          </div>
        )}

        {request.budget && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <DollarSign className="h-4 w-4 shrink-0" />
            <span>{request.budget}</span>
          </div>
        )}

        {request.custom && request.specifications && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-sm text-gray-700">
              <span className="font-medium">Specs: </span>
              {request.specifications.processor &&
                `${request.specifications.processor}, `}
              {request.specifications.ram && `${request.specifications.ram}, `}
              {request.specifications.storage && request.specifications.storage}
            </p>
          </div>
        )}

        {request.justification && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-sm text-gray-700 line-clamp-2">
              <span className="font-medium">Justification: </span>
              {request.justification}
            </p>
          </div>
        )}

        {request.custom && request.additionalNotes && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-sm text-gray-700 line-clamp-2">
              <span className="font-medium">Notes: </span>
              {request.additionalNotes}
            </p>
          </div>
        )}

        {request.status === "pending" && onStatusUpdate && request.id && (
          <div className="mt-4 pt-3 border-t border-gray-100 flex gap-2">
            <Button
              size="sm"
              className="flex-1 bg-primary-orange hover:bg-action-hover text-white"
              onClick={() =>
                onStatusUpdate(
                  request.originalRequestId || (request.id as string),
                  "approved",
                )
              }
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : "Approve"}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="flex-1"
              onClick={() =>
                onStatusUpdate(
                  request.originalRequestId || (request.id as string),
                  "rejected",
                )
              }
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : "Reject"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
