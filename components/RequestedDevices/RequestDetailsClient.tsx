"use client";

import { AssignmentTypeBadge } from "@/components/ui/AssignmentTypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { NotesSection } from "@/components/ui/NotesSection";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useDevices } from "@/lib/hooks/useDevices";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  HardDrive,
  Monitor,
  Package,
  Recycle,
  User,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface RequestDetailsClientProps {
  request: DeviceRequestWithUser;
}

export default function RequestDetailsClient({
  request,
}: RequestDetailsClientProps) {
  const router = useRouter();
  const { data: allDevices } = useDevices();
  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  // Format device information for display
  const getDeviceDisplayInfo = () => {
    if (request.custom && request.deviceType) {
      return {
        title: request.deviceType,
        subtitle: "Custom Device",
        details: request.specifications
          ? Object.entries(request.specifications)
              .map(([key, value]) => `${key}: ${value}`)
              .join(", ")
          : "",
      };
    }

    if (request.selectedDevices && request.selectedDevices.length > 0) {
      const firstDevice = request.selectedDevices[0];
      const device = devicesById.get(firstDevice.deviceId);

      if (device) {
        return {
          title: device.name,
          subtitle: `${device.brand} • ${device.processor} • ${device.ram} • ${device.diskSpace}`,
          details: `Display: ${device.displaySize}`,
          image: device.image,
          brand: device.brand,
        };
      }

      return {
        title: `Device ID: ${firstDevice.deviceId}`,
        subtitle: `Quantity: ${firstDevice.quantity}`,
        details:
          request.selectedDevices.length > 1
            ? `+ ${request.selectedDevices.length - 1} more device(s)`
            : "",
      };
    }

    return {
      title: "Device Request",
      subtitle: "No device specified",
      details: "",
    };
  };

  const deviceInfo = getDeviceDisplayInfo();

  const handleBack = () => {
    router.back();
  };

  const handleQuote = () => {
    router.push(`/requested-devices/${request.id}/quote`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="mb-6 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Requests
          </Button>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/30 shadow-sm">
                <FileText className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-1">
                  Request Details
                </h1>
                <p className="text-base text-muted-foreground">
                  View complete information about this device request
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant={request.status === "quoted" ? "default" : "secondary"}
                className={`capitalize font-semibold px-4 py-2 text-sm ${
                  request.status === "quoted"
                    ? "bg-primary text-primary-foreground"
                    : request.status === "rejected"
                    ? "bg-red-100 text-red-700"
                    : request.status === "completed"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {request.status}
              </Badge>
              {request.status === "pending" && (
                <Button
                  onClick={handleQuote}
                  className="bg-primary hover:bg-primary/90"
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Create Quote
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Request Overview Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:p-8 mb-6">
          <div className="flex flex-col lg:flex-row items-start gap-6">
            <div className="relative flex-shrink-0">
              {deviceInfo.image ? (
                <div className="relative overflow-hidden rounded-2xl shadow-lg ring-2 ring-gray-100">
                  <Image
                    src={deviceInfo.image}
                    alt={deviceInfo.title}
                    width={120}
                    height={120}
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-30 h-30 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 border-2 border-primary/30 flex items-center justify-center shadow-md">
                  <Monitor className="h-16 w-16 text-primary" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <h2 className="font-bold text-2xl text-gray-900">
                  {deviceInfo.title}
                </h2>
                {request.custom && (
                  <Badge
                    variant="outline"
                    className="text-xs font-semibold bg-orange-50 text-orange-600 border-2 border-orange-200 px-2.5 py-1"
                  >
                    Custom
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground mb-4 text-base">
                {deviceInfo.subtitle}
              </p>
              {deviceInfo.details && (
                <div className="text-sm text-muted-foreground bg-gray-50 px-4 py-2.5 rounded-lg border border-gray-200 inline-block mb-4">
                  {deviceInfo.details}
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">
                    Request ID
                  </div>
                  <div className="text-sm font-mono font-semibold">
                    {request.id.slice(0, 8)}...
                  </div>
                </div>
                {request.organizationName && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">
                      Organization
                    </div>
                    <div className="text-sm font-semibold">
                      {request.organizationName}
                    </div>
                  </div>
                )}
                {request.requestedByName &&
                  request.requestedByName !== "Employee Not Yet Assigned" && (
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Requested By
                      </div>
                      <div className="text-sm font-semibold">
                        {request.requestedByName}
                      </div>
                    </div>
                  )}
                {request.deliveryDate && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">
                      Delivery Date
                    </div>
                    <div className="text-sm font-semibold">
                      {new Date(request.deliveryDate).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Device Selection Details */}
        {request.selectedDevices && request.selectedDevices.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:p-8 mb-6">
            <SectionHeader
              icon={Package}
              title={`Selected Devices (${request.selectedDevices.length})`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              {request.selectedDevices.map((selectedDevice, index) => {
                const device = devicesById.get(selectedDevice.deviceId);
                return device ? (
                  <div
                    key={device.id}
                    className="flex flex-col items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl hover:border-primary/40 hover:shadow-md transition-all duration-200 text-center"
                  >
                    <div className="relative w-full">
                      <div className="relative overflow-hidden">
                        <Image
                          src={device.image}
                          alt={device.name}
                          width={120}
                          height={120}
                          className="object-contain w-full h-48"
                        />
                      </div>
                    </div>
                    <div className="w-full">
                      <div className="font-bold text-gray-900 text-sm mb-1 line-clamp-2">
                        {device.name}
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        {device.brand} • {device.processor}
                      </div>
                      <Badge
                        variant="outline"
                        className="text-sm font-semibold px-3 py-1 bg-primary/5 border-primary/20 text-primary w-full justify-center"
                      >
                        Qty: {selectedDevice.quantity}
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div
                    key={`${selectedDevice.deviceId}-${index}`}
                    className="flex flex-col items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-xl text-center"
                  >
                    <span className="font-medium text-sm mb-2">
                      Device ID: {selectedDevice.deviceId.slice(0, 8)}...
                    </span>
                    <Badge variant="outline" className="text-sm font-semibold">
                      Qty: {selectedDevice.quantity}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Status and Quote Information */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:p-8 mb-6">
          <SectionHeader icon={FileText} title="Status & Quote Information" />
          <div className="mt-6 space-y-4">
            {/* Quoted Status */}
            {request.status === "quoted" && request.quotedPrice && (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-6 w-6 text-green-600" />
                    <span className="text-lg font-bold text-green-800">
                      Quoted Price
                    </span>
                  </div>
                  <span className="text-3xl font-bold text-green-700">
                    ${request.quotedPrice.toLocaleString()}
                  </span>
                </div>
                {request.quotedAt && (
                  <div className="text-sm text-green-600 mb-3">
                    Quoted on {new Date(request.quotedAt).toLocaleDateString()}
                  </div>
                )}
                {request.quoteNotes && (
                  <div className="bg-green-100 p-4 rounded-lg border border-green-200">
                    <div className="text-sm font-semibold text-green-800 mb-2">
                      Quote Notes:
                    </div>
                    <p className="text-sm text-green-900">
                      {request.quoteNotes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Rejected Status */}
            {request.status === "rejected" && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <XCircle className="h-6 w-6 text-red-600" />
                  <span className="text-lg font-bold text-red-800">
                    Request Rejected
                  </span>
                </div>
                {request.reviewNotes && (
                  <div className="bg-red-100 p-4 rounded-lg border border-red-200 mb-3">
                    <div className="text-sm font-semibold text-red-800 mb-2">
                      Rejection Reason:
                    </div>
                    <p className="text-sm text-red-900">
                      {request.reviewNotes}
                    </p>
                  </div>
                )}
                {request.quotedPrice && (
                  <div className="text-sm text-red-600">
                    Previously quoted: ${request.quotedPrice.toLocaleString()}
                  </div>
                )}
              </div>
            )}

            {/* Pending Status */}
            {request.status === "pending" && (
              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="h-6 w-6 text-yellow-600" />
                  <span className="text-lg font-bold text-yellow-800">
                    Pending Review
                  </span>
                </div>
                <p className="text-sm text-yellow-700">
                  This request is awaiting a quote from the admin.
                </p>
              </div>
            )}

            {/* Completed Status */}
            {request.status === "completed" && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                  <span className="text-lg font-bold text-blue-800">
                    Request Completed
                  </span>
                </div>
                {request.quotedPrice && (
                  <div className="text-sm text-blue-700 mb-2">
                    Final Price: ${request.quotedPrice.toLocaleString()}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Additional Notes */}
        {request.additionalNotes && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:p-8 mb-6">
            <NotesSection notes={request.additionalNotes} />
          </div>
        )}

        {/* Timestamps */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:p-8">
          <SectionHeader icon={Clock} title="Timeline" />
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Created</span>
              <span className="text-sm text-gray-600">
                {new Date(request.createdAt).toLocaleString()}
              </span>
            </div>
            {request.updatedAt && (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">
                  Last Updated
                </span>
                <span className="text-sm text-gray-600">
                  {new Date(request.updatedAt).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
