"use client";

import { useState } from "react";
import AddDeviceDialog, {
  type AddDeviceFormData,
} from "@/components/Devices/AddDeviceDialog";
import DevicesInventoryHeader from "@/components/Devices/DevicesInventoryHeader";
import DevicesTable from "@/components/Devices/DevicesTable";
import { useDevices } from "@/lib/hooks/useDevices";

export default function DevicesInventoryPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { data: devices, isLoading, error } = useDevices();

  const handleAddDevice = (data: AddDeviceFormData) => {
    setIsAddDialogOpen(false);
  };

  return (
    <section className="space-y-6">
      <DevicesInventoryHeader
        devices={devices}
        onAddDevice={() => setIsAddDialogOpen(true)}
      />

      <DevicesTable devices={devices} isLoading={isLoading} error={error} />

      <AddDeviceDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddDevice={handleAddDevice}
        isLoading={false}
      />
    </section>
  );
}
