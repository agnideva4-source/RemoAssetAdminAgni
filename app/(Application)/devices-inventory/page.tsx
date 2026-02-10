"use client";

import AddDeviceDialog from "@/components/Devices/AddDeviceDialog";
import AddDeviceDropdown from "@/components/Devices/AddDeviceDropdown";
import BulkUploadDialog from "@/components/Devices/BulkUploadDialog";
import BulkUploadRefurbishedDialog from "@/components/Devices/BulkUploadRefurbishedDialog";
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

// Extended Device type to support availableQuantity and legacy quantity field
type DeviceWithQuantity = Device & {
  availableQuantity?: number;
  quantity?: number;
};
import { MdDevicesFold } from "react-icons/md";
import { getHardwareTypeName } from "@/lib/utils/device-utils";

type DeviceType = "rental" | "normal" | "refurbished";

export default function DevicesInventoryPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBulkUploadDialogOpen, setIsBulkUploadDialogOpen] = useState(false);
  const [isBulkUploadRefurbishedDialogOpen, setIsBulkUploadRefurbishedDialogOpen] = useState(false);
  const [isHeaderDropdownOpen, setIsHeaderDropdownOpen] = useState(false);
  const [isEmptyStateDropdownOpen, setIsEmptyStateDropdownOpen] =
    useState(false);
  const [editDevice, setEditDevice] = useState<Device | null>(null);

  const [deviceType, setDeviceType] = useState<DeviceType>("normal");
  const [activeTab, setActiveTab] = useState<
    "rental" | "purchase" | "refurbished"
  >("rental");
  const { data: devices, isLoading, error } = useDevices();

  const rentalDevices = useMemo(
    () =>
      devices?.filter((device) => {
        // Include active rental devices
        if (device.status === "rental") {
          return true;
        }
        // Include disabled/deleted devices that were originally rental devices
        if (
          (device.status === "disabled" || device.status === "deleted") &&
          device.originalStatus === "rental"
        ) {
          return true;
        }
        // Fallback: Include disabled/deleted devices that have rentalPlanPrices or rentalPlans (indicating they were rental devices)
        if (
          (device.status === "disabled" || device.status === "deleted") &&
          !device.originalStatus
        ) {
          const hasRentalPlanPrices =
            device.rentalPlanPrices &&
            Object.keys(device.rentalPlanPrices).length > 0;
          const hasRentalPlans =
            device.rentalPlans && device.rentalPlans.length > 0;
          if (hasRentalPlanPrices || hasRentalPlans) {
            return true;
          }
        }
        return false;
      }) || [],
    [devices]
  );

  const purchaseDevices = useMemo(
    () =>
      devices?.filter((device) => {
        // Include active purchase devices
        if (device.status === "purchase") {
          return true;
        }
        // Include disabled/deleted devices that were originally purchase devices
        if (
          (device.status === "disabled" || device.status === "deleted") &&
          device.originalStatus === "purchase"
        ) {
          return true;
        }
        // Fallback for legacy disabled devices without originalStatus:
        // Include if no rentalPlanPrices/rentalPlans (not rental) and no devicesAvailableIn (not refurbished)
        if (
          (device.status === "disabled" || device.status === "deleted") &&
          !device.originalStatus
        ) {
          const hasRentalPlanPrices =
            device.rentalPlanPrices &&
            Object.keys(device.rentalPlanPrices).length > 0;
          const hasRentalPlans =
            device.rentalPlans && device.rentalPlans.length > 0;
          if (
            !hasRentalPlanPrices &&
            !hasRentalPlans &&
            (!device.devicesAvailableIn ||
              device.devicesAvailableIn.length === 0)
          ) {
            return true;
          }
        }
        return false;
      }) || [],
    [devices]
  );

  const refurbishedDevices = useMemo(
    () =>
      devices?.filter((device) => {
        // Include active refurbished devices
        if (device.status === "refurbished") {
          return true;
        }
        // Include disabled/deleted devices that were originally refurbished devices
        if (
          (device.status === "disabled" || device.status === "deleted") &&
          device.originalStatus === "refurbished"
        ) {
          return true;
        }
        // Fallback for legacy disabled devices without originalStatus:
        // Include if has devicesAvailableIn (refurbished identifier) but no rentalPlanPrices/rentalPlans (not rental)
        if (
          (device.status === "disabled" || device.status === "deleted") &&
          !device.originalStatus
        ) {
          const hasRentalPlanPrices =
            device.rentalPlanPrices &&
            Object.keys(device.rentalPlanPrices).length > 0;
          const hasRentalPlans =
            device.rentalPlans && device.rentalPlans.length > 0;
          if (
            device.devicesAvailableIn &&
            device.devicesAvailableIn.length > 0 &&
            !hasRentalPlanPrices &&
            !hasRentalPlans
          ) {
            return true;
          }
        }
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

  const handleBulkUploadRefurbished = () => {
    setIsHeaderDropdownOpen(false);
    setIsEmptyStateDropdownOpen(false);
    setIsBulkUploadRefurbishedDialogOpen(true);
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
      // Check if device has rentalPlanPrices or rentalPlans - if yes, it was originally a rental device
      // If no rental data, check if it was refurbished (we can't reliably determine this)
      // For now, default to purchase if no rental data
      const hasRentalPlanPrices =
        device.rentalPlanPrices &&
        Object.keys(device.rentalPlanPrices).length > 0;
      const hasRentalPlans =
        device.rentalPlans && device.rentalPlans.length > 0;
      if (hasRentalPlanPrices || hasRentalPlans) {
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
      if (
        rentalFilters.hardwareType &&
        hardwareTypeName !== rentalFilters.hardwareType
      ) {
        return false;
      }
      if (rentalFilters.ram && device.ram !== rentalFilters.ram) {
        return false;
      }
      if (
        rentalFilters.diskSpace &&
        device.diskSpace !== rentalFilters.diskSpace
      ) {
        return false;
      }
      if (rentalFilters.status && device.status !== rentalFilters.status) {
        return false;
      }
      if (
        rentalFilters.processor &&
        device.processor !== rentalFilters.processor
      ) {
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
      if (
        purchaseFilters.hardwareType &&
        hardwareTypeName !== purchaseFilters.hardwareType
      ) {
        return false;
      }
      if (purchaseFilters.ram && device.ram !== purchaseFilters.ram) {
        return false;
      }
      if (
        purchaseFilters.diskSpace &&
        device.diskSpace !== purchaseFilters.diskSpace
      ) {
        return false;
      }
      if (purchaseFilters.status && device.status !== purchaseFilters.status) {
        return false;
      }
      if (
        purchaseFilters.processor &&
        device.processor !== purchaseFilters.processor
      ) {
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

      // Filter out refurbished devices with no available quantity
      if (device.status === "refurbished") {
        // Use availableQuantity if calculated, otherwise use totalQuantity or legacy quantity
        const deviceWithQuantity = device as DeviceWithQuantity;
        const availableQuantity =
          deviceWithQuantity.availableQuantity ??
          device.totalQuantity ??
          deviceWithQuantity.quantity ??
          1;
        if (availableQuantity <= 0) {
          return false;
        }
      }

      // Apply filters
      if (
        refurbishedFilters.brand &&
        device.brand !== refurbishedFilters.brand
      ) {
        return false;
      }
      if (
        refurbishedFilters.hardwareType &&
        hardwareTypeName !== refurbishedFilters.hardwareType
      ) {
        return false;
      }
      if (refurbishedFilters.ram && device.ram !== refurbishedFilters.ram) {
        return false;
      }
      if (
        refurbishedFilters.diskSpace &&
        device.diskSpace !== refurbishedFilters.diskSpace
      ) {
        return false;
      }
      if (
        refurbishedFilters.status &&
        device.status !== refurbishedFilters.status
      ) {
        return false;
      }
      if (
        refurbishedFilters.processor &&
        device.processor !== refurbishedFilters.processor
      ) {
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
        onBulkUploadRefurbished={handleBulkUploadRefurbished}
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
                onBulkUploadRefurbished={handleBulkUploadRefurbished}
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
      <BulkUploadRefurbishedDialog
        open={isBulkUploadRefurbishedDialogOpen}
        onOpenChange={setIsBulkUploadRefurbishedDialogOpen}
      />
    </section>
  );
}
