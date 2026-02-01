"use client";

import { AssignmentTypeBadge } from "@/components/ui/AssignmentTypeBadge";
import { Badge } from "@/components/ui/badge";
import { InfoCard } from "@/components/ui/InfoCard";
import { NotesSection } from "@/components/ui/NotesSection";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { Building2, Calendar, Package, Recycle } from "lucide-react";
import type { Device } from "@/lib/interface/devices";
import { CountryGroupedDevices } from "./CountryGroupedDevices";
import { CustomSpecifications } from "./CustomSpecifications";
import { ConfigurationRequirements } from "./ConfigurationRequirements";
import { User } from "lucide-react";

interface RequestOverviewProps {
  request: DeviceRequestWithUser;
  devicesById: Map<string, Device>;
  hideDeviceList?: boolean; // Hide device list when showing quote form separately
}

export function RequestOverview({
  request,
  devicesById,
  hideDeviceList = false,
}: RequestOverviewProps) {
  return (
    <div className="space-y-4 sm:space-y-6 mb-6 sm:mb-8">
      {/* Enhanced Request Information */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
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
              className={`text-[10px] sm:text-xs md:text-[11px] px-1.5 sm:px-2 py-0.5 sm:py-1 flex items-center ${
                request.orderType === "refurbished"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }`}
            >
              {request.orderType === "refurbished" ? (
                <span className="flex items-center gap-1">
                  <Recycle className="h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-2.5 md:w-2.5" />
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

      {/* Enhanced Device Selection Details - Grouped by Country */}
      {!hideDeviceList && (
        <CountryGroupedDevices
          request={request}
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
