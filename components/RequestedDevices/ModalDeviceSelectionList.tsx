"use client";

import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import type { Device } from "@/lib/interface/devices";
import { Package } from "lucide-react";

interface ModalDeviceSelectionListProps {
  selectedDevices: DeviceRequestWithUser["selectedDevices"];
  devicesById: Map<string, Device>;
}

export function ModalDeviceSelectionList({
  selectedDevices,
  devicesById,
}: ModalDeviceSelectionListProps) {
  if (!selectedDevices || selectedDevices.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <SectionHeader
        icon={Package}
        title={`Quoted Devices (${selectedDevices.length})`}
      />
      <div className="grid gap-3 w-full">
        {selectedDevices.map((selectedDevice, index) => {
          const device = devicesById.get(selectedDevice.deviceId);
          return device ? (
            <div
              key={`${selectedDevice.deviceId}-${index}`}
              className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-primary/30 transition-all duration-200 hover:shadow-sm"
            >
              <div className="relative">
                <Image
                  src={device.image}
                  alt={device.name}
                  width={48}
                  height={48}
                  className="rounded-lg object-cover"
                />
              </div>
              <div>
                <div className="font-bold text-gray-900">{device.name}</div>
                <div className="text-sm text-muted-foreground">
                  {device.brand} • {device.processor} • {device.ram} •{" "}
                  {device.diskSpace}
                </div>
              </div>
              <div className="text-right">
                <Badge variant="outline" className="text-sm font-semibold">
                  Qty: {selectedDevice.quantity}
                </Badge>
              </div>
            </div>
          ) : (
            <div
              key={`${selectedDevice.deviceId}-${index}`}
              className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-xl"
            >
              <span className="font-medium">
                Device ID: {selectedDevice.deviceId}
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
