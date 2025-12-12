"use client";

import AddDeviceDialog from "@/components/Devices/AddDeviceDialog";
import AddDeviceDropdown from "@/components/Devices/AddDeviceDropdown";
import BulkUploadDialog from "@/components/Devices/BulkUploadDialog";
import { HARDWARE_TYPES } from "@/components/Devices/deviceConstants";
import DevicesInventoryHeader from "@/components/Devices/DevicesInventoryHeader";
import DevicesTable from "@/components/Devices/DevicesTable";
import PurchaseDevicesTable from "@/components/Devices/PurchaseDevicesTable";
import RefurbishedDevicesTable from "@/components/Devices/RefurbishedDevicesTable";
import type { DeviceFilters } from "@/components/Devices/DeviceFilters";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDevices } from "@/lib/hooks/useDevices";
import type { Device } from "@/lib/interface/devices";
import { useMemo, useState } from "react";
import { MdDevicesFold } from "react-icons/md";

type DeviceType = "rental" | "normal" | "refurbished";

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
  const [editDevice, setEditDevice] = useState<Device | null>(null);

  const [deviceType, setDeviceType] = useState<DeviceType>("normal");
  const [activeTab, setActiveTab] = useState<"rental" | "purchase" | "refurbished">("rental");
  const { data: devices, isLoading, error } = useDevices();

  const rentalDevices = useMemo(
    () => devices?.filter((device) => {
      // Include active rental devices
      if (device.status === "rental") {
        return true;
      }
      // Include disabled/deleted devices that have a price field (indicating they were rental devices)
      if ((device.status === "disabled" || device.status === "deleted") && device.price) {
        return true;
      }
      return false;
    }) || [],
    [devices]
  );

  const purchaseDevices = useMemo(
    () => devices?.filter((device) => {
      // Exclude rental and refurbished devices: status === "rental" OR status === "refurbished" OR has price field (rental devices have price)
      if (device.status === "rental" || device.status === "refurbished" || device.price) {
        return false;
      }
      // Include purchase devices (status === "purchase")
      if (device.status === "purchase") {
        return true;
      }
      // Include disabled/deleted devices that don't have a price field
      // (these are purchase devices, not rental or refurbished devices)
      // Note: We already excluded devices with price field and refurbished status above
      if (device.status === "disabled" || device.status === "deleted") {
        return true;
      }
      return false;
    }) || [],
    [devices]
  );

  const refurbishedDevices = useMemo(
    () => devices?.filter((device) => {
      // Include active refurbished devices
      if (device.status === "refurbished") {
        return true;
      }
      // Include disabled/deleted devices that don't have price field and are not rental
      // Note: We can't perfectly distinguish between purchase and refurbished when disabled,
      // but we'll include them here. Users can edit to set the correct type.
      // For now, we'll only show devices with status "refurbished" to avoid confusion
      return false;
    }) || [],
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

  const handleAddRefurbishedDevice = () => {
    setDeviceType("refurbished");
    setIsHeaderDropdownOpen(false);
    setIsEmptyStateDropdownOpen(false);
    setIsAddDialogOpen(true);
  };

  const handleBulkUpload = () => {
    setIsHeaderDropdownOpen(false);
    setIsEmptyStateDropdownOpen(false);
    setIsBulkUploadDialogOpen(true);
  };

  const handleEditDevice = (device: Device) => {
    setEditDevice(device);
    // Set device type based on device status
    // For disabled/deleted devices, check if they have a price field to determine original type
    // Rental devices have price field, purchase/refurbished devices don't
    if (device.status === "purchase") {
      setDeviceType("normal");
    } else if (device.status === "refurbished") {
      setDeviceType("refurbished");
    } else if (device.status === "disabled" || device.status === "deleted") {
      // Check if device has price field - if yes, it was originally a rental device
      // If no price field, check if it was refurbished (we can't reliably determine this)
      // For now, default to purchase if no price field
      if (device.price) {
        setDeviceType("rental");
      } else {
        // Could be purchase or refurbished, default to purchase
        setDeviceType("normal");
      }
    } else {
      // status === "rental"
      setDeviceType("rental");
    }
    setIsAddDialogOpen(true);
  };

  const [searchTerm, setSearchTerm] = useState("");
  
  // Separate filter states for rental and purchase devices
  const [rentalFilters, setRentalFilters] = useState<DeviceFilters>({
    brand: "",
    hardwareType: "",
    ram: "",
    diskSpace: "",
    status: "",
    processor: "",
  });

  const [purchaseFilters, setPurchaseFilters] = useState<DeviceFilters>({
    brand: "",
    hardwareType: "",
    ram: "",
    diskSpace: "",
    status: "",
    processor: "",
  });

  const [refurbishedFilters, setRefurbishedFilters] = useState<DeviceFilters>({
    brand: "",
    hardwareType: "",
    ram: "",
    diskSpace: "",
    status: "",
    processor: "",
  });

  // Filter devices based on active tab, search term, and filters
  const filteredRentalDevices = useMemo(() => {
    const filtered = rentalDevices.filter((device) => {
      const hardwareTypeName = getHardwareTypeName(device);
      
      // Search term filter
      const matchesSearch =
        device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hardwareTypeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.processor?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Apply filters
      if (rentalFilters.brand && device.brand !== rentalFilters.brand) {
        return false;
      }
      if (rentalFilters.hardwareType && hardwareTypeName !== rentalFilters.hardwareType) {
        return false;
      }
      if (rentalFilters.ram && device.ram !== rentalFilters.ram) {
        return false;
      }
      if (rentalFilters.diskSpace && device.diskSpace !== rentalFilters.diskSpace) {
        return false;
      }
      if (rentalFilters.status && device.status !== rentalFilters.status) {
        return false;
      }
      if (rentalFilters.processor && device.processor !== rentalFilters.processor) {
        return false;
      }

      return true;
    });
    
    // Sort: deleted devices to the end
    return filtered.sort((a, b) => {
      if (a.status === "deleted" && b.status !== "deleted") return 1;
      if (a.status !== "deleted" && b.status === "deleted") return -1;
      return 0;
    });
  }, [rentalDevices, searchTerm, rentalFilters]);

  const filteredPurchaseDevices = useMemo(() => {
    const filtered = purchaseDevices.filter((device) => {
      const hardwareTypeName = getHardwareTypeName(device);
      
      // Search term filter
      const matchesSearch =
        device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hardwareTypeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.processor?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Apply filters
      if (purchaseFilters.brand && device.brand !== purchaseFilters.brand) {
        return false;
      }
      if (purchaseFilters.hardwareType && hardwareTypeName !== purchaseFilters.hardwareType) {
        return false;
      }
      if (purchaseFilters.ram && device.ram !== purchaseFilters.ram) {
        return false;
      }
      if (purchaseFilters.diskSpace && device.diskSpace !== purchaseFilters.diskSpace) {
        return false;
      }
      if (purchaseFilters.status && device.status !== purchaseFilters.status) {
        return false;
      }
      if (purchaseFilters.processor && device.processor !== purchaseFilters.processor) {
        return false;
      }

      return true;
    });
    
    // Sort: deleted devices to the end
    return filtered.sort((a, b) => {
      if (a.status === "deleted" && b.status !== "deleted") return 1;
      if (a.status !== "deleted" && b.status === "deleted") return -1;
      return 0;
    });
  }, [purchaseDevices, searchTerm, purchaseFilters]);

  const clearRentalFilters = () => {
    setRentalFilters({
      brand: "",
      hardwareType: "",
      ram: "",
      diskSpace: "",
      status: "",
      processor: "",
    });
  };

  const clearPurchaseFilters = () => {
    setPurchaseFilters({
      brand: "",
      hardwareType: "",
      ram: "",
      diskSpace: "",
      status: "",
      processor: "",
    });
  };

  const filteredRefurbishedDevices = useMemo(() => {
    const filtered = refurbishedDevices.filter((device) => {
      const hardwareTypeName = getHardwareTypeName(device);
      
      // Search term filter
      const matchesSearch =
        device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hardwareTypeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.processor?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Apply filters
      if (refurbishedFilters.brand && device.brand !== refurbishedFilters.brand) {
        return false;
      }
      if (refurbishedFilters.hardwareType && hardwareTypeName !== refurbishedFilters.hardwareType) {
        return false;
      }
      if (refurbishedFilters.ram && device.ram !== refurbishedFilters.ram) {
        return false;
      }
      if (refurbishedFilters.diskSpace && device.diskSpace !== refurbishedFilters.diskSpace) {
        return false;
      }
      if (refurbishedFilters.status && device.status !== refurbishedFilters.status) {
        return false;
      }
      if (refurbishedFilters.processor && device.processor !== refurbishedFilters.processor) {
        return false;
      }

      return true;
    });
    
    // Sort: deleted devices to the end
    return filtered.sort((a, b) => {
      if (a.status === "deleted" && b.status !== "deleted") return 1;
      if (a.status !== "deleted" && b.status === "deleted") return -1;
      return 0;
    });
  }, [refurbishedDevices, searchTerm, refurbishedFilters]);

  const clearRefurbishedFilters = () => {
    setRefurbishedFilters({
      brand: "",
      hardwareType: "",
      ram: "",
      diskSpace: "",
      status: "",
      processor: "",
    });
  };

  const hasNoDevices =
    !isLoading && !error && (!devices || devices.length === 0);

  return (
    <section className="space-y-6">
      <DevicesInventoryHeader
        devices={devices}
        rentalDevices={rentalDevices}
        purchaseDevices={purchaseDevices}
        refurbishedDevices={refurbishedDevices}
        onAddRentalDevice={handleAddRentalDevice}
        onAddNormalDevice={handleAddNormalDevice}
        onAddRefurbishedDevice={handleAddRefurbishedDevice}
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
                onAddRefurbishedDevice={handleAddRefurbishedDevice}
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
            setActiveTab(value as "rental" | "purchase" | "refurbished")
          }
          className="w-full"
        >
          <TabsList className="grid w-full max-w-lg grid-cols-3">
            <TabsTrigger value="rental">Rental Devices</TabsTrigger>
            <TabsTrigger value="purchase">Purchase Devices</TabsTrigger>
            <TabsTrigger value="refurbished">Refurbished Devices</TabsTrigger>
          </TabsList>

          <TabsContent value="rental" className="mt-6">
            <DevicesTable
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filteredDevices={filteredRentalDevices}
              devices={rentalDevices}
              isLoading={isLoading}
              error={error}
              filters={rentalFilters}
              onFiltersChange={setRentalFilters}
              onClearFilters={clearRentalFilters}
              onAddRentalDevice={handleAddRentalDevice}
              onAddNormalDevice={handleAddNormalDevice}
              isDropdownOpen={isEmptyStateDropdownOpen}
              setIsDropdownOpen={setIsEmptyStateDropdownOpen}
              onEditDevice={handleEditDevice}
            />
          </TabsContent>

          <TabsContent value="purchase" className="mt-6">
            <PurchaseDevicesTable
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filteredDevices={filteredPurchaseDevices}
              devices={purchaseDevices}
              isLoading={isLoading}
              error={error}
              filters={purchaseFilters}
              onFiltersChange={setPurchaseFilters}
              onClearFilters={clearPurchaseFilters}
              onAddRentalDevice={handleAddRentalDevice}
              onAddNormalDevice={handleAddNormalDevice}
              isDropdownOpen={isEmptyStateDropdownOpen}
              setIsDropdownOpen={setIsEmptyStateDropdownOpen}
              onEditDevice={handleEditDevice}
            />
          </TabsContent>

          <TabsContent value="refurbished" className="mt-6">
            <RefurbishedDevicesTable
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filteredDevices={filteredRefurbishedDevices}
              devices={refurbishedDevices}
              isLoading={isLoading}
              error={error}
              filters={refurbishedFilters}
              onFiltersChange={setRefurbishedFilters}
              onClearFilters={clearRefurbishedFilters}
              onAddRentalDevice={handleAddRentalDevice}
              onAddNormalDevice={handleAddNormalDevice}
              onAddRefurbishedDevice={handleAddRefurbishedDevice}
              isDropdownOpen={isEmptyStateDropdownOpen}
              setIsDropdownOpen={setIsEmptyStateDropdownOpen}
              onEditDevice={handleEditDevice}
            />
          </TabsContent>
        </Tabs>
      )}

      <AddDeviceDialog
        open={isAddDialogOpen}
        onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) setEditDevice(null);
        }}
        deviceType={deviceType}
        editDevice={editDevice}
      />
      <BulkUploadDialog
        open={isBulkUploadDialogOpen}
        onOpenChange={setIsBulkUploadDialogOpen}
      />
    </section>
  );
}
