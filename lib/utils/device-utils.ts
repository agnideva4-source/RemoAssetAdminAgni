import { HARDWARE_TYPES } from "@/components/Devices/deviceConstants";
import type { Device } from "@/lib/interface/devices";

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





