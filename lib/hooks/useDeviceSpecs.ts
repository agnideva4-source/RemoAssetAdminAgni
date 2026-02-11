import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useMemo } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface DeviceModel {
  name: string;
  brand: string;
  displaySizes: string[];
  processors: string[];
  ramOptions: string[];
  storageOptions: string[];
}

/** Legacy API shape: per-device array with full model objects */
interface CatalogEntryLegacy {
  devices: DeviceModel[];
}

/** Flattened API shape: deviceNames array + shared spec options at hardware-type level */
interface CatalogEntryFlat {
  deviceNames: string[];
  displaySizes?: string[];
  ramOptions?: string[];
  diskSpaceOptions?: string[];
  processorOptions?: string[];
}

type CatalogEntry = CatalogEntryLegacy | CatalogEntryFlat;

function isLegacyEntry(entry: CatalogEntry): entry is CatalogEntryLegacy {
  return "devices" in entry && Array.isArray((entry as CatalogEntryLegacy).devices);
}

type DeviceCatalog = Record<string, Record<string, CatalogEntry>>;

interface CatalogResponse {
  success?: boolean;
  data?: DeviceCatalog;
}

function inferBrandFromPlatform(platform: string): string {
  if (platform === "apple") return "Apple";
  if (platform === "windows") return "Windows";
  return platform.charAt(0).toUpperCase() + platform.slice(1);
}

// ─── Query Keys ─────────────────────────────────────────────────────────────

export const deviceSpecKeys = {
  all: ["device-specs"] as const,
  catalog: () => [...deviceSpecKeys.all, "catalog"] as const,
};

// ─── Hook: fetch full catalog ───────────────────────────────────────────────

/**
 * Fetches the full device catalog from the API.
 * Cached 24 hours — specs rarely change.
 */
export function useDeviceCatalog() {
  return useQuery({
    queryKey: deviceSpecKeys.catalog(),
    queryFn: async (): Promise<DeviceCatalog> => {
      const response = await apiClient.get<CatalogResponse>("/devices/specs");
      if (response.data.success !== false && response.data.data) {
        return response.data.data;
      }
      return {};
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    retry: (failureCount, error) => {
      const apiError = error as { response?: { status?: number } };
      if (apiError?.response?.status === 401 || apiError?.response?.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// ─── Hook: devices for a hardware type ──────────────────────────────────────

/**
 * Returns all device models for a given platform + hardware type.
 * Supports both API shapes: legacy (devices[]) and flattened (deviceNames[] + shared options).
 */
export function useDevicesForHardwareType(
  platform: string,
  hardwareTypeId: string,
): DeviceModel[] {
  const { data: catalog } = useDeviceCatalog();
  return useMemo(() => {
    const entry = catalog?.[platform]?.[hardwareTypeId];
    if (!entry) return [];

    if (isLegacyEntry(entry)) {
      return entry.devices;
    }

    // Flattened shape: build synthetic DeviceModel per device name with shared options
    const flat = entry as CatalogEntryFlat;
    const deviceNames = flat.deviceNames ?? [];
    const brand = inferBrandFromPlatform(platform);
    return deviceNames.map((name) => ({
      name,
      brand,
      displaySizes: flat.displaySizes ?? [],
      processors: flat.processorOptions ?? [],
      ramOptions: flat.ramOptions ?? [],
      storageOptions: flat.diskSpaceOptions ?? [],
    }));
  }, [catalog, platform, hardwareTypeId]);
}

// ─── Hook: device names grouped by brand ────────────────────────────────────

/**
 * Returns device names for a given platform + hardware type.
 * Also returns catalog loading state so the UI can show dropdown affordance while loading.
 */
export function useDeviceNames(
  platform: string,
  hardwareTypeId: string,
): string[] {
  const devices = useDevicesForHardwareType(platform, hardwareTypeId);
  return useMemo(() => devices.map((d) => d.name), [devices]);
}

/**
 * Returns catalog loading state. Use with useDeviceNames so the Device Name
 * dropdown can show a loading state and affordance while the catalog is fetching.
 */
export function useDeviceCatalogLoading(): boolean {
  const { isLoading } = useDeviceCatalog();
  return isLoading;
}

// ─── Hook: selected device model ────────────────────────────────────────────

/**
 * Looks up a specific device model by name within a platform + hardware type.
 * Returns null if no match is found.
 */
export function useSelectedDeviceModel(
  platform: string,
  hardwareTypeId: string,
  deviceName: string,
): DeviceModel | null {
  const devices = useDevicesForHardwareType(platform, hardwareTypeId);
  return useMemo(
    () => devices.find((d) => d.name === deviceName) ?? null,
    [devices, deviceName]
  );
}
