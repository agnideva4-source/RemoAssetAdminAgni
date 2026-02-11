"use client";

import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/ui/PageHeader";
import type { Device } from "@/lib/interface/devices";
import { MdDevicesFold } from "react-icons/md";
import AddDeviceDropdown from "./AddDeviceDropdown";

interface DevicesInventoryHeaderProps {
  devices?: Device[];
  rentalDevices?: Device[];
  purchaseDevices?: Device[];
  refurbishedDevices?: Device[];
  onAddRentalDevice: () => void;
  onAddNormalDevice: () => void;
  onAddRefurbishedDevice?: () => void;
  onBulkUpload?: () => void;
  onBulkUploadRefurbished?: () => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (open: boolean) => void;
  hideDropdown?: boolean;
}

export default function DevicesInventoryHeader({
  devices = [],
  rentalDevices = [],
  purchaseDevices = [],
  refurbishedDevices = [],
  onAddRentalDevice,
  onAddNormalDevice,
  onAddRefurbishedDevice,
  onBulkUpload,
  onBulkUploadRefurbished,
  isDropdownOpen,
  setIsDropdownOpen,
  hideDropdown = false,
}: DevicesInventoryHeaderProps) {
  return (
    <PageHeader
      title="Devices Inventory"
      description="Manage and track all devices in your inventory"
      rightContent={
        !hideDropdown ? (
          <AddDeviceDropdown
            onAddRentalDevice={onAddRentalDevice}
            onAddNormalDevice={onAddNormalDevice}
            onAddRefurbishedDevice={onAddRefurbishedDevice}
            onBulkUpload={onBulkUpload}
            onBulkUploadRefurbished={onBulkUploadRefurbished}
            isDropdownOpen={isDropdownOpen}
            setIsDropdownOpen={setIsDropdownOpen}
          />
        ) : undefined
      }
      bottomContent={
        <div className="flex gap-1.5 sm:gap-2 md:gap-3 lg:gap-6 flex-wrap">
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <MdDevicesFold className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{devices.length} Total</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <MdDevicesFold className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{rentalDevices.length} Rental</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <MdDevicesFold className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{purchaseDevices.length} Purchase</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <MdDevicesFold className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{refurbishedDevices.length} Refurb</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <MdDevicesFold className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{devices.filter((d) => d.visible).length} Visible</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <MdDevicesFold className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{devices.filter((d) => d.recommended).length} Rec.</span>
          </Badge>
        </div>
      }
    />
  );
}
