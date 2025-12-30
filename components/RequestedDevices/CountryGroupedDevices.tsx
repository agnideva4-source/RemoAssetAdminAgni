"use client";

import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Card } from "@/components/ui/card";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import type { Device } from "@/lib/interface/devices";
import { MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { useCountries } from "@/lib/hooks/useCountries";

interface CountryGroupedDevicesProps {
  request: DeviceRequestWithUser;
  devicesById: Map<string, Device>;
  devicesLoading?: boolean;
}

export function CountryGroupedDevices({
  request,
  devicesById,
  devicesLoading = false,
}: CountryGroupedDevicesProps) {
  const { data: countries = [] } = useCountries();
  const [expandedCountries, setExpandedCountries] = useState<Set<string>>(
    new Set()
  );
  const hasInitialized = useRef(false);

  const countryMap = useMemo(() => {
    const map = new Map<string, string>();
    countries.forEach((country) => {
      map.set(country.code.toUpperCase(), country.name);
    });
    return map;
  }, [countries]);

  // Format delivery date
  const formatDeliveryDate = (dateStr?: string) => {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  // Group devices by country and delivery date
  const countryGroups = useMemo(() => {
    type DeviceGroup = {
      country: string;
      countryName: string;
      deliveryDate: string | null;
      devices: Array<{
        deviceId: string;
        quantity: number;
        country?: string;
        deliveryDate?: string;
        deviceDetails?: {
          id: string;
          name: string;
          brand: string;
          image: string;
          displaySize: string;
          ram: string;
          diskSpace: string;
          processor: string;
        };
      }>;
      customDevice?: {
        deviceType: string;
        specifications?: Record<string, unknown>;
        quantity: number;
      };
    };

    const groups = new Map<string, DeviceGroup>();

    // Helper to get country and delivery date for a device
    const getDeviceCountryAndDate = (device: {
      deviceId: string;
      quantity: number;
      country?: string;
      deliveryDate?: string;
    }) => {
      // Use device-level country/deliveryDate first, then fall back to request-level
      const country =
        device.country ||
        request.country ||
        request.employeeCountry ||
        "Unknown";
      const deliveryDate = device.deliveryDate || request.deliveryDate || null;
      return { country, deliveryDate };
    };

    // Helper to get country name
    const getCountryNameForGroup = (countryCode?: string) => {
      if (!countryCode) return null;
      const upperCode = countryCode.trim().toUpperCase();
      return countryMap.get(upperCode) || countryCode;
    };

    // Process custom device
    if (request.custom && request.deviceType) {
      const { country, deliveryDate } = getDeviceCountryAndDate({
        deviceId: "",
        quantity: 1,
      });
      const countryName = getCountryNameForGroup(country) || country;
      const groupKey = `${countryName}-${deliveryDate || "no-date"}`;

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          country,
          countryName,
          deliveryDate,
          devices: [],
          customDevice: {
            deviceType: request.deviceType,
            specifications: request.specifications,
            quantity: 1,
          },
        });
      }
    }

    // Process selected devices - group by their individual country/deliveryDate
    if (request.selectedDevices) {
      request.selectedDevices.forEach((selectedDevice) => {
        const { country, deliveryDate } = getDeviceCountryAndDate(selectedDevice);
        const countryName = getCountryNameForGroup(country) || country;
        const groupKey = `${countryName}-${deliveryDate || "no-date"}`;

        if (!groups.has(groupKey)) {
          groups.set(groupKey, {
            country,
            countryName,
            deliveryDate,
            devices: [],
          });
        }

        groups.get(groupKey)?.devices.push(selectedDevice);
      });
    }

    // Convert to array and sort by country name
    return Array.from(groups.values()).sort((a, b) =>
      a.countryName.localeCompare(b.countryName)
    );
  }, [request, countryMap]);

  // Expand first country by default only once on initial mount
  const firstCountryGroup = countryGroups[0];
  useEffect(() => {
    if (!hasInitialized.current && countryGroups.length > 0 && firstCountryGroup) {
      hasInitialized.current = true;
      const firstGroupKey = `${firstCountryGroup.countryName}-${
        firstCountryGroup.deliveryDate || "no-date"
      }`;
      setExpandedCountries(new Set([firstGroupKey]));
    }
  }, [countryGroups.length, firstCountryGroup]);

  if (
    (!request.selectedDevices || request.selectedDevices.length === 0) &&
    !request.custom
  ) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h4 className="text-lg font-semibold text-gray-900">
        Delivery Locations and Devices
      </h4>

      <div className="space-y-4">
        {countryGroups.map((group) => {
          const groupKey = `${group.countryName}-${
            group.deliveryDate || "no-date"
          }`;
          const isExpanded = expandedCountries.has(groupKey);

          return (
            <Collapsible
              key={groupKey}
              open={isExpanded}
              onOpenChange={(open) => {
                const newSet = new Set(expandedCountries);
                if (open) {
                  newSet.add(groupKey);
                } else {
                  newSet.delete(groupKey);
                }
                setExpandedCountries(newSet);
              }}
            >
              <Card className="overflow-hidden !p-0 !gap-0">
                {/* Country Header - Clickable */}
                <CollapsibleTrigger asChild>
                  <button type="button" className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-gray-600" />
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">
                          {group.countryName}
                        </p>
                        {group.deliveryDate && (
                          <p className="text-sm text-gray-600">
                            Delivery:{" "}
                            {formatDeliveryDate(group.deliveryDate) ||
                              new Date(group.deliveryDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-gray-600" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-gray-600" />
                    )}
                  </button>
                </CollapsibleTrigger>

                {/* Expanded Content */}
                <CollapsibleContent>
                  <div className="border-t bg-gray-50 p-6">
                  {/* Custom Device */}
                  {group.customDevice && (
                    <div className="bg-white rounded-xl border p-6 mb-4">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="size-[64px] bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                          <span className="text-xs text-gray-500">Custom</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-lg font-bold text-gray-900">
                              {group.customDevice.deviceType}
                            </p>
                            <Badge
                              variant="outline"
                              className="text-xs font-semibold bg-orange-50 text-orange-600 border-2 border-orange-200 px-2.5 py-1"
                            >
                              Custom
                            </Badge>
                          </div>
                          {group.customDevice.specifications &&
                            Object.keys(group.customDevice.specifications)
                              .length > 0 && (
                              <div className="text-sm text-gray-500">
                                {Object.entries(
                                  group.customDevice.specifications
                                )
                                  .map(([key, value]) => `${key}: ${value}`)
                                  .join(" • ")}
                              </div>
                            )}
                        </div>
                      </div>
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          Total Quantity: {group.customDevice.quantity}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Selected Devices */}
                  {group.devices.map((selectedDevice, index) => {
                    // Prefer deviceDetails from API, fallback to devicesById lookup
                    const device = selectedDevice.deviceDetails
                      ? {
                          id: selectedDevice.deviceDetails.id,
                          name: selectedDevice.deviceDetails.name,
                          brand: selectedDevice.deviceDetails.brand,
                          image: selectedDevice.deviceDetails.image,
                          displaySize: selectedDevice.deviceDetails.displaySize,
                          ram: selectedDevice.deviceDetails.ram,
                          diskSpace: selectedDevice.deviceDetails.diskSpace,
                          processor: selectedDevice.deviceDetails.processor,
                        }
                      : devicesById.get(selectedDevice.deviceId);

                    // Show loading state
                    if (devicesLoading && !selectedDevice.deviceDetails) {
                      return (
                        <div
                          key={`${selectedDevice.deviceId}-${index}`}
                          className="bg-white rounded-xl border p-6 mb-4"
                        >
                          <div className="flex items-start gap-4 mb-4">
                            <div className="size-[64px] bg-gray-100 rounded-lg flex items-center justify-center shrink-0 animate-pulse">
                              <span className="text-xs text-gray-400">
                                Loading...
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="h-5 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
                              <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Device not found
                    if (!device) {
                      return (
                        <div
                          key={`${selectedDevice.deviceId}-${index}`}
                          className="bg-white rounded-xl border p-6 mb-4"
                        >
                          <div className="flex items-start gap-4 mb-4">
                            <div className="size-[64px] bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                              <span className="text-xs text-gray-500">N/A</span>
                            </div>
                            <div className="flex-1">
                              <p className="text-lg font-bold text-gray-900 mb-1">
                                Device ID: {selectedDevice.deviceId}
                              </p>
                              <p className="text-sm text-gray-500 mb-1">
                                Device details not available
                              </p>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              Total Quantity: {selectedDevice.quantity}
                            </p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={`${selectedDevice.deviceId}-${index}`}
                        className="bg-white rounded-xl border p-6 mb-4 last:mb-0"
                      >
                        <div className="flex items-start gap-4 mb-4">
                          <Image
                            src={device.image}
                            alt={device.name || "Device"}
                            width={64}
                            height={64}
                            className="size-[64px] object-contain shrink-0"
                          />
                          <div className="flex-1">
                            <p className="text-lg font-bold text-gray-900 mb-1">
                              {device.name || "Unknown Device"}
                            </p>
                            {device.brand && (
                              <p className="text-sm text-gray-500 mb-1">
                                {device.brand}
                              </p>
                            )}
                            {device.processor && device.ram && device.diskSpace && (
                              <p className="text-xs text-gray-400 mb-1">
                                {device.processor} • {device.ram} • {device.diskSpace}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mb-4">
                          <Badge
                            variant="outline"
                            className="text-sm font-semibold px-3 py-1 bg-primary/5 border-primary/20 text-primary"
                          >
                            Qty: {selectedDevice.quantity}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                  </div>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          );
        })}
      </div>
    </div>
  );
}

