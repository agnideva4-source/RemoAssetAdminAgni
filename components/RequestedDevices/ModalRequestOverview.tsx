"use client";

import { AssignmentTypeBadge } from "@/components/ui/AssignmentTypeBadge";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { InfoCard } from "@/components/ui/InfoCard";
import { NotesSection } from "@/components/ui/NotesSection";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { Building2, Calendar, Package, Recycle, Monitor } from "lucide-react";
import type { Device } from "@/lib/interface/devices";
import { ModalDeviceSelectionList } from "./ModalDeviceSelectionList";
import { CustomSpecifications } from "./CustomSpecifications";
import { ConfigurationRequirements } from "./ConfigurationRequirements";
import { User } from "lucide-react";

interface ModalRequestOverviewProps {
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

export function ModalRequestOverview({
  request,
  devicesById,
  deviceInfo,
}: ModalRequestOverviewProps) {
  return (
    <div className="space-y-6">
      {/* Enhanced Request Card */}
      <div className="flex items-start justify-between gap-6 p-6 bg-linear-to-r from-gray-50 to-white rounded-xl border border-gray-100">
        <div className="flex items-start gap-4 flex-1">
          {/* Enhanced Device Image */}
          <div className="relative">
            {deviceInfo.image ? (
              <Image
                src={deviceInfo.image}
                alt={deviceInfo.title}
                width={80}
                height={80}
                className="rounded-xl object-cover shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Monitor className="h-10 w-10 text-primary" />
              </div>
            )}
          </div>

          {/* Device Information */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-bold text-xl text-gray-900 truncate">
                {deviceInfo.title}
              </h3>
              {request.custom && (
                <Badge
                  variant="outline"
                  className="text-xs bg-orange-50 text-orange-600 border-orange-200"
                >
                  Custom
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground mb-3 line-clamp-2">
              {deviceInfo.subtitle}
            </p>
            {deviceInfo.details && (
              <div className="text-sm text-muted-foreground bg-gray-100 px-3 py-2 rounded-lg border">
                {deviceInfo.details}
              </div>
            )}
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex flex-col items-end gap-2">
          <Badge
            variant={request.status === "quoted" ? "default" : "secondary"}
            className={`capitalize font-medium px-3 py-1 ${
              request.status === "quoted"
                ? "bg-primary text-primary-foreground"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {request.status}
          </Badge>
          <div className="text-xs text-muted-foreground">ID: {request.id}</div>
        </div>
      </div>

      {/* Enhanced Request Information */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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

        {/* Show employee country only if assignmentType is employee */}
        {request.assignmentType === "employee" && request.employeeCountry && (
          <InfoCard
            icon={Package}
            label="Employee Country"
            value={request.employeeCountry}
          />
        )}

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
        <ModalDeviceSelectionList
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
