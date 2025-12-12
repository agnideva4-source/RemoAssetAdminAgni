"use client";

import { MdDevicesFold } from "react-icons/md";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/ui/PageHeader";
import type { Device } from "@/lib/interface/devices";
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
  isDropdownOpen,
  setIsDropdownOpen,
  hideDropdown = false,
}: DevicesInventoryHeaderProps) {
  return (
    <PageHeader
      title="Devices Inventory"
      description="Manage and track all devices in your inventory"
      icon={<MdDevicesFold className="h-6 w-6 text-primary" />}
      rightContent={
        !hideDropdown ? (
          <AddDeviceDropdown
            onAddRentalDevice={onAddRentalDevice}
            onAddNormalDevice={onAddNormalDevice}
            onAddRefurbishedDevice={onAddRefurbishedDevice}
            onBulkUpload={onBulkUpload}
            isDropdownOpen={isDropdownOpen}
            setIsDropdownOpen={setIsDropdownOpen}
          />
        ) : undefined
      }
      bottomContent={
        <div className="flex gap-6 flex-wrap">
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <MdDevicesFold className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{devices.length} Total devices</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <MdDevicesFold className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{rentalDevices.length} Rental devices</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <MdDevicesFold className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{purchaseDevices.length} Purchase devices</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <MdDevicesFold className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{refurbishedDevices.length} Refurbished devices</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <MdDevicesFold className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{devices.filter((d) => d.visible).length} Visible</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <MdDevicesFold className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{devices.filter((d) => d.recommended).length} Recommended</span>
          </Badge>
        </div>
      }
    />
  );
}
