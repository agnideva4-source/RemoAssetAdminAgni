"use client";

import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import type { Device } from "@/lib/interface/devices";
import { Package } from "lucide-react";

interface DeviceSelectionGridProps {
  selectedDevices: DeviceRequestWithUser["selectedDevices"];
  devicesById: Map<string, Device>;
}

export function DeviceSelectionGrid({
  selectedDevices,
  devicesById,
}: DeviceSelectionGridProps) {
  if (!selectedDevices || selectedDevices.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <SectionHeader
        icon={Package}
        title={`Quoted Devices (${selectedDevices.length})`}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {selectedDevices.map((selectedDevice, index) => {
          const device = devicesById.get(selectedDevice.deviceId);
          return device ? (
            <div
              key={`${selectedDevice.deviceId}-${index}`}
              className="flex flex-col items-center gap-3 p-5 bg-white border border-gray-200 rounded-xl hover:border-primary/40 hover:shadow-md transition-all duration-200 group text-center"
            >
              <div className="relative shrink-0 w-full">
                <div className="relative overflow-hidden rounded-xl ring-2 ring-gray-100 group-hover:ring-primary/20 transition-all aspect-square">
                  <Image
                    src={device.image}
                    alt={device.name}
                    width={120}
                    height={120}
                    className="object-cover w-full h-full"
                  />
                </div>
              </div>
              <div className="w-full">
                <div className="font-bold text-gray-900 text-sm mb-1 line-clamp-2">
                  {device.name}
                </div>
                <div className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {device.brand} • {device.processor}
                </div>
                <div className="text-xs text-muted-foreground mb-3">
                  {device.ram} • {device.diskSpace}
                </div>
                <Badge
                  variant="outline"
                  className="text-sm font-semibold px-3 py-1 bg-primary/5 border-primary/20 text-primary w-full justify-center"
                >
                  Qty: {selectedDevice.quantity}
                </Badge>
              </div>
            </div>
          ) : (
            <div
              key={`${selectedDevice.deviceId}-${index}`}
              className="flex flex-col items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-xl text-center"
            >
              <span className="font-medium text-sm mb-2">
                Device ID: {selectedDevice.deviceId.slice(0, 8)}...
              </span>
              <Badge variant="outline" className="text-sm font-semibold">
                Qty: {selectedDevice.quantity}
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}
