"use client";

import { useMemo, useState } from "react";
import AddDeviceDialog from "@/components/Devices/AddDeviceDialog";
import DevicesInventoryHeader from "@/components/Devices/DevicesInventoryHeader";
import DevicesTable from "@/components/Devices/DevicesTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDevices } from "@/lib/hooks/useDevices";

type DeviceType = "rental" | "normal";

export default function DevicesInventoryPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [deviceType, setDeviceType] = useState<DeviceType>("normal");
  const [activeTab, setActiveTab] = useState<"rental" | "purchase">("rental");
  const { data: devices, isLoading, error } = useDevices();

  // Filter devices by status
  const rentalDevices = useMemo(
    () => devices?.filter((device) => device.status === "rental") || [],
    [devices]
  );

  const purchaseDevices = useMemo(
    () => devices?.filter((device) => device.status === "purchase") || [],
    [devices]
  );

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
        rentalDevices={rentalDevices}
        purchaseDevices={purchaseDevices}
        onAddRentalDevice={handleAddRentalDevice}
        onAddNormalDevice={handleAddNormalDevice}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as "rental" | "purchase")}
        className="w-full"
      >
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="rental">Rental Devices</TabsTrigger>
          <TabsTrigger value="purchase">Purchase Devices</TabsTrigger>
        </TabsList>

        <TabsContent value="rental" className="mt-6">
          <DevicesTable
            devices={rentalDevices}
            isLoading={isLoading}
            error={error}
          />
        </TabsContent>

        <TabsContent value="purchase" className="mt-6">
          <DevicesTable
            devices={purchaseDevices}
            isLoading={isLoading}
            error={error}
          />
        </TabsContent>
      </Tabs>

      <AddDeviceDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        deviceType={deviceType}
      />
    </section>
  );
}
