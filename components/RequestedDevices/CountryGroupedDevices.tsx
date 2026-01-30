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
import type {
  CountryQuoteData,
  CountryQuoteErrors,
} from "./CountryQuoteForm";
import {
  DeviceQuoteForm,
  type DeviceQuoteData,
  type DeviceQuoteErrors,
} from "./DeviceQuoteForm";

export interface CountryGroup {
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
}

interface CountryGroupedDevicesProps {
  request: DeviceRequestWithUser;
  devicesById: Map<string, Device>;
  devicesLoading?: boolean;
  showQuoteForm?: boolean;
  countryQuotes?: Record<string, CountryQuoteData>;
  countryErrors?: Record<string, CountryQuoteErrors>;
  onCountryQuoteChange?: (countryKey: string, data: Partial<CountryQuoteData>) => void;
  onCountryErrorsChange?: (countryKey: string, errors: CountryQuoteErrors) => void;
  // Device-level quote props
  deviceQuotes?: Record<string, DeviceQuoteData>;
  deviceErrors?: Record<string, DeviceQuoteErrors>;
  onDeviceQuoteChange?: (deviceKey: string, data: Partial<DeviceQuoteData>) => void;
  onDeviceErrorsChange?: (deviceKey: string, errors: DeviceQuoteErrors) => void;
}

export function CountryGroupedDevices({
  request,
  devicesById,
  devicesLoading = false,
  showQuoteForm = false,
  deviceQuotes,
  deviceErrors,
  onDeviceQuoteChange,
  onDeviceErrorsChange,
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

  const formatDeliveryDate = (dateStr?: string) => {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const countryGroups = useMemo(() => {
    const groups = new Map<string, CountryGroup>();

    const getDeviceCountryAndDate = (device: {
      deviceId: string;
      quantity: number;
      country?: string;
      deliveryDate?: string;
    }) => {
      const country =
        device.country ||
        request.country ||
        request.employeeCountry ||
        "Unknown";
      const deliveryDate = device.deliveryDate || request.deliveryDate || null;
      return { country, deliveryDate };
    };

    const getCountryNameForGroup = (countryCode?: string) => {
      if (!countryCode) return null;
      const upperCode = countryCode.trim().toUpperCase();
      return countryMap.get(upperCode) || countryCode;
    };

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

    return Array.from(groups.values()).sort((a, b) =>
      a.countryName.localeCompare(b.countryName)
    );
  }, [request, countryMap]);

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
    <div className="space-y-2">
      <h4 className="text-xs sm:text-sm font-semibold text-gray-900">
        Devices by Location
      </h4>

      <div className="space-y-2">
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
              <Card className="overflow-hidden p-0! gap-0!">
                <CollapsibleTrigger asChild>
                  <button type="button" className="w-full flex items-center justify-between px-2 sm:px-3 py-1.5 sm:py-2 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-500" />
                      <span className="font-medium text-gray-900 text-xs sm:text-sm">
                        {group.countryName}
                      </span>
                      {group.deliveryDate && (
                        <span className="text-[10px] sm:text-xs text-gray-500">
                          • {formatDeliveryDate(group.deliveryDate)}
                        </span>
                      )}
                      <Badge variant="secondary" className="text-[10px] sm:text-xs px-1 sm:px-1.5 py-0 h-4 sm:h-5">
                        {group.devices.length} device{group.devices.length > 1 ? "s" : ""}
                      </Badge>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-500" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-500" />
                    )}
                  </button>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="border-t bg-gray-50/50 p-2 space-y-1.5">
                    {/* Custom Device */}
                    {group.customDevice && (
                      <div className="bg-white rounded-lg border p-2">
                        <div className="flex items-center gap-2">
                          <div className="size-8 bg-gray-100 rounded flex items-center justify-center shrink-0">
                            <span className="text-[10px] text-gray-500">Custom</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {group.customDevice.deviceType}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 bg-primary/5 border-primary/20 text-primary"
                          >
                            ×{group.customDevice.quantity}
                          </Badge>
                        </div>
                      </div>
                    )}

                    {/* Selected Devices */}
                    {group.devices.map((selectedDevice, index) => {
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

                      if (devicesLoading && !selectedDevice.deviceDetails) {
                        return (
                          <div
                            key={`${selectedDevice.deviceId}-${index}`}
                            className="bg-white rounded-lg border p-2"
                          >
                            <div className="flex items-center gap-2">
                              <div className="size-8 bg-gray-100 rounded animate-pulse" />
                              <div className="flex-1">
                                <div className="h-3 bg-gray-200 rounded w-24 animate-pulse" />
                              </div>
                            </div>
                          </div>
                        );
                      }

                      if (!device) {
                        return (
                          <div
                            key={`${selectedDevice.deviceId}-${index}`}
                            className="bg-white rounded-lg border p-2"
                          >
                            <div className="flex items-center gap-2">
                              <div className="size-8 bg-gray-100 rounded flex items-center justify-center">
                                <span className="text-[10px] text-gray-400">N/A</span>
                              </div>
                              <p className="text-xs text-gray-500 truncate flex-1">
                                {selectedDevice.deviceId}
                              </p>
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0 bg-primary/5 border-primary/20 text-primary"
                              >
                                ×{selectedDevice.quantity}
                              </Badge>
                            </div>
                          </div>
                        );
                      }

                      const deviceKey = `${groupKey}-${selectedDevice.deviceId}-${index}`;
                      const deviceQuoteData = deviceQuotes?.[deviceKey];
                      const deviceErrorData = deviceErrors?.[deviceKey];

                      return (
                        <div
                          key={`${selectedDevice.deviceId}-${index}`}
                          className={`bg-white rounded-lg border p-2 ${showQuoteForm && deviceQuotes ? 'border-primary/20' : ''}`}
                        >
                          {/* Device Info Row */}
                          <div className="flex items-center gap-2 mb-2">
                            <Image
                              src={device.image}
                              alt={device.name || "Device"}
                              width={32}
                              height={32}
                              className="size-8 object-contain shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {device.name || "Unknown Device"}
                              </p>
                              <p className="text-[11px] text-gray-500 truncate">
                                {device.brand}
                                {device.processor && ` • ${device.processor}`}
                              </p>
                            </div>
                            <Badge
                              variant="outline"
                              className="text-[10px] px-1.5 py-0 bg-primary/5 border-primary/20 text-primary shrink-0"
                            >
                              ×{selectedDevice.quantity}
                            </Badge>
                          </div>
                          
                          {/* Quote Form Row */}
                          {showQuoteForm && deviceQuoteData && onDeviceQuoteChange && onDeviceErrorsChange && (
                            <div className="pt-2 border-t border-gray-100">
                              <DeviceQuoteForm
                                deviceId={selectedDevice.deviceId}
                                deviceName={device.name || "Unknown Device"}
                                quantity={selectedDevice.quantity}
                                quoteData={deviceQuoteData}
                                errors={deviceErrorData || {}}
                                onQuoteDataChange={(data) => onDeviceQuoteChange(deviceKey, data)}
                                onErrorsChange={(errors) => onDeviceErrorsChange(deviceKey, errors)}
                              />
                            </div>
                          )}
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
