"use client";

import { useState } from "react";
import AddDeviceDialog, {
  type AddDeviceFormData,
} from "@/components/Devices/AddDeviceDialog";
import DevicesInventoryHeader from "@/components/Devices/DevicesInventoryHeader";
import DevicesTable from "@/components/Devices/DevicesTable";
import { useDevices } from "@/lib/hooks/useDevices";

type DeviceType = "rental" | "normal";

export default function DevicesInventoryPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [deviceType, setDeviceType] = useState<DeviceType>("normal");
  const { data: devices, isLoading, error } = useDevices();

  const handleAddDevice = (data: AddDeviceFormData) => {
    // TODO: Implement API call to create device with deviceType
    console.log("Adding device:", { ...data, deviceType });
    setIsAddDialogOpen(false);
  };

  const handleAddRentalDevice = () => {
    setDeviceType("rental");
    setIsAddDialogOpen(true);
  };

  const handleAddNormalDevice = () => {
    setDeviceType("normal");
    setIsAddDialogOpen(true);
  };

  return (
    <section className="space-y-6">
      <DevicesInventoryHeader
        devices={devices}
        onAddRentalDevice={handleAddRentalDevice}
        onAddNormalDevice={handleAddNormalDevice}
      />

      <DevicesTable devices={devices} isLoading={isLoading} error={error} />

      <AddDeviceDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddDevice={handleAddDevice}
        deviceType={deviceType}
        isLoading={false}
      />
    </section>
  );
}
