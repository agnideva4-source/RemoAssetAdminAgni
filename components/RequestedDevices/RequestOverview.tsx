"use client";

import { AssignmentTypeBadge } from "@/components/ui/AssignmentTypeBadge";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { InfoCard } from "@/components/ui/InfoCard";
import { NotesSection } from "@/components/ui/NotesSection";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { Building2, Calendar, Package, Recycle, Monitor, MapPin } from "lucide-react";
import type { Device } from "@/lib/interface/devices";
import { DeviceSelectionGrid } from "./DeviceSelectionGrid";
import { CustomSpecifications } from "./CustomSpecifications";
import { ConfigurationRequirements } from "./ConfigurationRequirements";
import { User } from "lucide-react";
import { useCountries } from "@/lib/hooks/useCountries";

interface RequestOverviewProps {
  request: DeviceRequestWithUser;
  devicesById: Map<string, Device>;
  deviceInfo: {
    title: string;
    subtitle: string;
    details: string;
    image?: string;
    brand?: string;
  };
}

export function RequestOverview({
  request,
  devicesById,
  deviceInfo,
}: RequestOverviewProps) {
  const { data: countries = [] } = useCountries();
  
  // Get full country name from country code
  const countryCode = request.country || request.employeeCountry;
  const countryName = countryCode
    ? countries.find((c) => c.code === countryCode)?.name || countryCode
    : null;

  return (
    <div className="space-y-6 mb-8">
      {/* Enhanced Request Card */}
      <div className="flex flex-col lg:flex-row items-start justify-between gap-6 p-6 lg:p-8 bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-start gap-4 flex-1">
          {/* Enhanced Device Image */}
          <div className="relative shrink-0">
            {deviceInfo.image ? (
              <div className="relative overflow-hidden rounded-2xl shadow-lg ring-2 ring-gray-100">
                <Image
                  src={deviceInfo.image}
                  alt={deviceInfo.title}
                  width={100}
                  height={100}
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-linear-to-br from-primary/20 to-primary/10 border-2 border-primary/30 flex items-center justify-center shadow-md">
                <Monitor className="h-12 w-12 text-primary" />
              </div>
            )}
          </div>

          {/* Device Information */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="font-bold text-2xl text-gray-900 truncate">
                {deviceInfo.title}
              </h3>
              {request.custom && (
                <Badge
                  variant="outline"
                  className="text-xs font-semibold bg-orange-50 text-orange-600 border-2 border-orange-200 px-2.5 py-1"
                >
                  Custom
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground mb-4 text-base line-clamp-2">
              {deviceInfo.subtitle}
            </p>
            {deviceInfo.details && (
              <div className="text-sm text-muted-foreground bg-gray-50 px-4 py-2.5 rounded-lg border border-gray-200 inline-block">
                {deviceInfo.details}
              </div>
            )}
          </div>
        </div>

        {/* Status Badge and Country */}
        <div className="flex flex-col items-start lg:items-end gap-2 w-full lg:w-auto">
          <div className="flex items-center gap-2">
            {/* Country Display - Left of Status */}
            {countryName && (
              <div className="flex items-center gap-1.5 text-sm text-gray-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                <MapPin className="h-3.5 w-3.5 text-blue-500" />
                <span className="font-medium text-blue-700"> ++
                  {countryName}
                </span>
              </div>
            )}
            <Badge
              variant={request.status === "quoted" ? "default" : "secondary"}
              className={`capitalize font-semibold px-4 py-1.5 text-sm ${
                request.status === "quoted"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {request.status}
            </Badge>
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            ID: {request.id.slice(0, 8)}...
          </div>
        </div>
      </div>

      {/* Enhanced Request Information */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InfoCard
          icon={Building2}
          label="Organization"
          value={request.organizationName || "N/A"}
        />

        {request.requestedByName &&
          request.requestedByName !== "Employee Not Yet Assigned" && (
            <InfoCard
              icon={User}
              label="Requested By"
              value={request.requestedByName}
            />
          )}

        {request.deliveryDate && (
          <InfoCard
            icon={Calendar}
            label="Delivery Date"
            value={new Date(request.deliveryDate).toLocaleDateString()}
          />
        )}

        {request.selectedDevices && request.selectedDevices.length > 0 && (
          <InfoCard
            icon={Package}
            label="Devices"
            value={`${request.selectedDevices.length} device(s)`}
          />
        )}

        {/* Assignment Type Display */}
        {request.assignmentType && (
          <InfoCard
            icon={Package}
            label="Assignment Type"
            value={
              <AssignmentTypeBadge assignmentType={request.assignmentType} />
            }
          />
        )}

        {/* Order Type Display (Factory New / Refurbished) */}
        <InfoCard
          icon={request.orderType === "refurbished" ? Recycle : Package}
          label="Device Source"
          value={
            <Badge
              variant="outline"
              className={
                request.orderType === "refurbished"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }
            >
              {request.orderType === "refurbished" ? (
                <span className="flex items-center gap-1">
                  <Recycle className="h-3 w-3" />
                  Refurbished
                </span>
              ) : (
                "Factory New"
              )}
            </Badge>
          }
        />


        {/* Show office address only if assignmentType is office_location */}
        {request.assignmentType === "office_location" &&
          request.officeAddress && (
            <InfoCard
              icon={Building2}
              label="Office Address"
              value={request.officeAddress}
            />
          )}
      </div>

      {/* Enhanced Device Selection Details */}
      {request.selectedDevices && request.selectedDevices.length > 0 && (
        <DeviceSelectionGrid
          selectedDevices={request.selectedDevices}
          devicesById={devicesById}
        />
      )}

      {/* Enhanced Custom Device Specifications */}
      {request.custom &&
        request.specifications &&
        Object.keys(request.specifications).length > 0 && (
          <CustomSpecifications specifications={request.specifications} />
        )}

      {/* Enhanced Additional Notes */}
      {request.additionalNotes && (
        <NotesSection notes={request.additionalNotes} />
      )}

      {/* Enhanced Configuration Options */}
      <ConfigurationRequirements
        extractWindowsHash={request.extractWindowsHash}
        enrollInAppleBusinessManager={request.enrollInAppleBusinessManager}
      />
    </div>
  );
}
