"use client";

import { Plus } from "lucide-react";
import { MdDevicesFold } from "react-icons/md";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Device } from "@/lib/interface/devices";

interface DevicesInventoryHeaderProps {
  devices?: Device[];
  onAddDevice: () => void;
}

export default function DevicesInventoryHeader({
  devices = [],
  onAddDevice,
}: DevicesInventoryHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12" />

      <div className="relative flex justify-between items-start">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
            <MdDevicesFold className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Devices Inventory
            </h1>

            <p className="text-muted-foreground text-lg">
              Manage and track all devices in your inventory
            </p>
          </div>
        </div>

        <Button onClick={onAddDevice}>
          <Plus className="h-4 w-4 mr-2" />
          Add Device
        </Button>
      </div>

      <div className="flex gap-4 font-medium text-[14px] text-[#0A0A0A] mt-6">
        <Badge variant={"outline2"}>
          <MdDevicesFold className="text-lg text-primary-orange" />{" "}
          {devices.length} Total devices
        </Badge>
        <Badge variant={"outline2"}>
          <MdDevicesFold className="text-lg text-primary-orange" />{" "}
          {devices.filter((d) => d.visible).length} Visible
        </Badge>
        <Badge variant={"outline2"}>
          <MdDevicesFold className="text-lg text-primary-orange" />{" "}
          {devices.filter((d) => d.recommended).length} Recommended
        </Badge>
      </div>
    </div>
  );
}

