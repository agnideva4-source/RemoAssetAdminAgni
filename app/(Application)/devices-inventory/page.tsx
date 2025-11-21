"use client";

import AddDeviceDialog from "@/components/Devices/AddDeviceDialog";
import AddDeviceDropdown from "@/components/Devices/AddDeviceDropdown";
import BulkUploadDialog from "@/components/Devices/BulkUploadDialog";
import { HARDWARE_TYPES } from "@/components/Devices/deviceConstants";
import DevicesInventoryHeader from "@/components/Devices/DevicesInventoryHeader";
import DevicesTable from "@/components/Devices/DevicesTable";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDevices } from "@/lib/hooks/useDevices";
import type { Device } from "@/lib/interface/devices";
import { useMemo, useState } from "react";
import { MdDevicesFold } from "react-icons/md";

type DeviceType = "rental" | "normal";

export const getHardwareTypeName = (device: Device): string => {
  if (device.hardwareType && typeof device.hardwareType === "object") {
    if (device.hardwareType.name) {
      return device.hardwareType.name;
    }
    if (device.hardwareType.id) {
      const hardwareTypeId = device.hardwareType.id;
      const foundType = HARDWARE_TYPES.find(
        (type) => type.id === hardwareTypeId
      );
      if (foundType) {
        return foundType.name;
      }
    }
  }
  if (typeof device.hardwareType === "string") {
    return device.hardwareType;
  }
  return "N/A";
};

export default function DevicesInventoryPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBulkUploadDialogOpen, setIsBulkUploadDialogOpen] = useState(false);
  const [isHeaderDropdownOpen, setIsHeaderDropdownOpen] = useState(false);
  const [isEmptyStateDropdownOpen, setIsEmptyStateDropdownOpen] =
    useState(false);

  const [deviceType, setDeviceType] = useState<DeviceType>("normal");
  const [activeTab, setActiveTab] = useState<"rental" | "purchase">("rental");
  const { data: devices, isLoading, error } = useDevices();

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
    setIsHeaderDropdownOpen(false);
    setIsEmptyStateDropdownOpen(false);
    setIsAddDialogOpen(true);
  };

  const handleAddNormalDevice = () => {
    setDeviceType("normal");
    setIsHeaderDropdownOpen(false);
    setIsEmptyStateDropdownOpen(false);
    setIsAddDialogOpen(true);
  };

  const handleBulkUpload = () => {
    setIsHeaderDropdownOpen(false);
    setIsEmptyStateDropdownOpen(false);
    setIsBulkUploadDialogOpen(true);
  };

  const [searchTerm, setSearchTerm] = useState("");

  // Filter devices based on active tab and search term
  const filteredRentalDevices = useMemo(() => {
    return rentalDevices.filter((device) => {
      const hardwareTypeName = getHardwareTypeName(device);
      return (
        device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hardwareTypeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.processor?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [rentalDevices, searchTerm]);

  const filteredPurchaseDevices = useMemo(() => {
    return purchaseDevices.filter((device) => {
      const hardwareTypeName = getHardwareTypeName(device);
      return (
        device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hardwareTypeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.processor?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [purchaseDevices, searchTerm]);

  const hasNoDevices =
    !isLoading && !error && (!devices || devices.length === 0);

  return (
    <section className="space-y-6">
      <DevicesInventoryHeader
        devices={devices}
        rentalDevices={rentalDevices}
        purchaseDevices={purchaseDevices}
        onAddRentalDevice={handleAddRentalDevice}
        onAddNormalDevice={handleAddNormalDevice}
        onBulkUpload={handleBulkUpload}
        isDropdownOpen={isHeaderDropdownOpen}
        setIsDropdownOpen={setIsHeaderDropdownOpen}
        hideDropdown={hasNoDevices}
      />

      {hasNoDevices ? (
        <Card className="bg-white rounded-lg">
          <CardContent className="py-16">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                <MdDevicesFold className="h-8 w-8 text-gray-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  No devices available
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Get started by adding your first device to the inventory.
                </p>
              </div>
              <AddDeviceDropdown
                onAddRentalDevice={handleAddRentalDevice}
                onAddNormalDevice={handleAddNormalDevice}
                onBulkUpload={handleBulkUpload}
                isDropdownOpen={isEmptyStateDropdownOpen}
                setIsDropdownOpen={setIsEmptyStateDropdownOpen}
              />
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs
          value={activeTab}
          onValueChange={(value) =>
            setActiveTab(value as "rental" | "purchase")
          }
          className="w-full"
        >
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="rental">Rental Devices</TabsTrigger>
            <TabsTrigger value="purchase">Purchase Devices</TabsTrigger>
          </TabsList>

          <TabsContent value="rental" className="mt-6">
            <DevicesTable
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filteredDevices={filteredRentalDevices}
              devices={rentalDevices}
              isLoading={isLoading}
              error={error}
              onAddRentalDevice={handleAddRentalDevice}
              onAddNormalDevice={handleAddNormalDevice}
              isDropdownOpen={isEmptyStateDropdownOpen}
              setIsDropdownOpen={setIsEmptyStateDropdownOpen}
            />
          </TabsContent>

          <TabsContent value="purchase" className="mt-6">
            <DevicesTable
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filteredDevices={filteredPurchaseDevices}
              devices={purchaseDevices}
              isLoading={isLoading}
              error={error}
              onAddRentalDevice={handleAddRentalDevice}
              onAddNormalDevice={handleAddNormalDevice}
              isDropdownOpen={isEmptyStateDropdownOpen}
              setIsDropdownOpen={setIsEmptyStateDropdownOpen}
            />
          </TabsContent>
        </Tabs>
      )}

      <AddDeviceDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        deviceType={deviceType}
      />
      <BulkUploadDialog
        open={isBulkUploadDialogOpen}
        onOpenChange={setIsBulkUploadDialogOpen}
      />
    </section>
  );
}
