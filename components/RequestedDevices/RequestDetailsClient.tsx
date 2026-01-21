"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { useDevices } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import { useEmployees } from "@/lib/hooks/useEmployees";
import type { DeviceRequestWithUser, DeviceQuote, CountryQuote } from "@/lib/interface/device-requests";
import {
  ArrowLeft,
  DollarSign,
  MapPin,
  Building2,
  Package,
  User,
  ChevronDown,
  ChevronUp,
  Truck,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useRouter } from "next/navigation";
import { useState, useMemo, useEffect, useRef } from "react";
import type { Checkout } from "@/lib/api/checkout.server";
import type { OwnedDevicesCollection } from "@/lib/api/owned-devices.server";

interface RequestDetailsClientProps {
  request: DeviceRequestWithUser;
  checkout?: Checkout | null;
  ownedDevices?: OwnedDevicesCollection | null;
}

export default function RequestDetailsClient({
  request,
  checkout,
  ownedDevices,
}: RequestDetailsClientProps) {
  const router = useRouter();
  const { data: allDevices, isLoading: devicesLoading } = useDevices();
  const { data: countries = [] } = useCountries();
  const { data: employees = [] } = useEmployees();
  const [expandedCountries, setExpandedCountries] = useState<Set<string>>(
    new Set()
  );
  const hasInitialized = useRef(false);
  
  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  // Create a map of employee IDs to employee details for quick lookup
  const employeesById = useMemo(() => {
    const map = new Map<string, { name: string; email: string; country?: string }>();
    employees.forEach((emp) => {
      map.set(emp.id, { name: emp.name, email: emp.email, country: emp.country });
    });
    return map;
  }, [employees]);

  // Create a map of device IDs to their actual assignments from owned devices
  // This is the SOURCE OF TRUTH for device assignments after purchase
  const ownedDevicesAssignmentMap = useMemo(() => {
    const map = new Map<string, { employeeId?: string; officeLocationId?: string; currentLocation?: string }>();
    
    if (ownedDevices?.devices) {
      ownedDevices.devices.forEach((device) => {
        // Map by originalDeviceId (catalog device ID)
        if (device.originalDeviceId) {
          map.set(device.originalDeviceId, {
            employeeId: device.employeeId,
            officeLocationId: device.officeLocationId,
            currentLocation: device.currentLocation,
          });
        }
        // Also map by device ID in case the format is different
        if (device.deviceId && device.deviceId !== device.originalDeviceId) {
          map.set(device.deviceId, {
            employeeId: device.employeeId,
            officeLocationId: device.officeLocationId,
            currentLocation: device.currentLocation,
          });
        }
      });
    }
    
    return map;
  }, [ownedDevices]);

  const countryMap = useMemo(() => {
    const map = new Map<string, string>();
    countries.forEach((country) => {
      map.set(country.code.toUpperCase(), country.name);
    });
    return map;
  }, [countries]);

  const getCountryName = (countryCode?: string) => {
    if (!countryCode) return null;
    const upperCode = countryCode.trim().toUpperCase();
    return countryMap.get(upperCode) || countryCode;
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
    const getDeviceCountryAndDate = (device: { deviceId: string; quantity: number; country?: string; deliveryDate?: string }) => {
      // Use device-level country/deliveryDate first, then fall back to request-level
      const country = device.country || request.country || request.employeeCountry || "Unknown";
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
      const { country, deliveryDate } = getDeviceCountryAndDate({ deviceId: "", quantity: 1 });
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
      const firstGroupKey = `${firstCountryGroup.countryName}-${firstCountryGroup.deliveryDate || "no-date"}`;
      setExpandedCountries(new Set([firstGroupKey]));
    }
  }, [countryGroups.length, firstCountryGroup]);

  const handleBack = () => {
    router.back();
  };

  const [isQuoteLoading, setIsQuoteLoading] = useState(false);

  const handleQuote = () => {
    setIsQuoteLoading(true);
    router.push(`/requested-devices/${request.id}/quote`);
  };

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

  // Helper to get country quote for a country group
  const getCountryQuote = (countryName: string, deliveryDate: string | null) => {
    if (!request.countryQuotes) return null;
    return request.countryQuotes.find(
      (cq) =>
        cq.countryName === countryName &&
        (cq.deliveryDate === deliveryDate || (!cq.deliveryDate && !deliveryDate))
    );
  };

  // Helper to get device quote from country quote
  const getDeviceQuote = (countryQuote: CountryQuote | null | undefined, deviceId: string): DeviceQuote | undefined => {
    if (!countryQuote?.deviceQuotes) return undefined;
    return countryQuote.deviceQuotes.find((dq) => dq.deviceId === deviceId);
  };

  // Get status badge text
  const getStatusText = () => {
    switch (request.status) {
      case "quoted":
        return "Quoted";
      case "rejected":
        return "Rejected";
      case "pending":
        return "Pending";
      case "completed":
        return "Completed";
      default:
        return request.status;
    }
  };

  // Get device assignments from checkout for a specific device
  const getDeviceAssignmentsFromCheckout = (deviceId: string) => {
    if (!checkout?.deviceAssignments) {
      return [];
    }
    
    // Filter assignments for this device
    // Handle both regular deviceIds and custom deviceIds (custom-{requestId})
    return checkout.deviceAssignments.filter((assignment) => {
      // Exact match (most common case)
      if (assignment.deviceId === deviceId) {
        return true;
      }
      
      // Custom device match
      if (deviceId.startsWith("custom-") && assignment.deviceId.startsWith("custom-")) {
        // Extract requestId from both and compare
        const deviceRequestId = deviceId.replace("custom-", "");
        const assignmentRequestId = assignment.deviceId.replace("custom-", "");
        return deviceRequestId === assignmentRequestId || assignmentRequestId === request.id;
      }
      
      // Handle UUID matching - sometimes deviceIds might be stored differently
      // But be careful not to match too broadly
      // Only match if one is a substring of the other AND they're both valid UUIDs
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(deviceId) && uuidRegex.test(assignment.deviceId)) {
        // For UUIDs, only exact match
        return assignment.deviceId === deviceId;
      }
      
      return false;
    });
  };

  // Helper to get employee display info from ID
  const getEmployeeDisplayInfo = (employeeId?: string) => {
    if (!employeeId) return { name: null, country: null };
    const employee = employeesById.get(employeeId);
    if (employee) {
      return { 
        name: employee.name, 
        country: employee.country ? getCountryName(employee.country) || employee.country : null 
      };
    }
    return { name: null, country: null };
  };

  // Render assignment card
  const renderAssignment = (
    assignmentType: "inventory" | "employee" | "office_location" | "custom",
    employeeId?: string,
    officeLocationId?: string,
    officeAddress?: string,
    quantity: number = 1,
    index?: number,
    groupCountry?: string // The country from the device group (for inventory location)
  ) => {
    switch (assignmentType) {
      case "inventory": {
        // Use group country first, then fall back to request-level country
        const inventoryLocation = groupCountry
          ? getCountryName(groupCountry) || groupCountry
          : request.country 
          ? getCountryName(request.country) || request.country 
          : request.employeeCountry 
          ? getCountryName(request.employeeCountry) || request.employeeCountry
          : "Default";
        
        return (
          <div
            key={`inventory-${index ?? 0}`}
            className="bg-white rounded-lg border p-2 sm:p-2.5 md:p-3 flex items-center gap-2 sm:gap-3"
          >
            <Package className="h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-900">Inventory</p>
              <p className="text-[10px] sm:text-xs text-gray-500 truncate">{inventoryLocation}</p>
            </div>
            <span className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-700 bg-gray-100 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded shrink-0">
              Qty: {quantity}
            </span>
          </div>
        );
      }

      case "employee": {
        const employeeInfo = getEmployeeDisplayInfo(employeeId);
        const employeeDisplayName = employeeInfo.name || (employeeId ? `ID: ${employeeId.slice(0, 8)}...` : "Not assigned");
        const employeeLocation = employeeInfo.country;
        
        return (
          <div
            key={`employee-${employeeId}-${index ?? 0}`}
            className="bg-white rounded-lg border p-2 sm:p-2.5 md:p-3 flex items-center gap-2 sm:gap-3"
          >
            <User className="h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{employeeDisplayName}</p>
              <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                {employeeLocation ? `Employee • ${employeeLocation}` : "Employee"}
              </p>
            </div>
            <span className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-700 bg-gray-100 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded shrink-0">
              Qty: {quantity}
            </span>
          </div>
        );
      }

      case "office_location":
        return (
          <div
            key={`office-${officeLocationId}-${index ?? 0}`}
            className="bg-white rounded-lg border p-2 sm:p-2.5 md:p-3 flex items-center gap-2 sm:gap-3"
          >
            <Building2 className="h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-900">Office Location</p>
              <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                {officeAddress || officeLocationId || "Office Location"}
              </p>
            </div>
            <span className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-700 bg-gray-100 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded shrink-0">
              Qty: {quantity}
            </span>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-full mx-auto px-2 sm:px-4 md:px-6 lg:px-8 py-3 sm:py-4 md:py-6 lg:py-8">
        {/* Back Button */}
        <div className="mb-3 sm:mb-4 md:mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="h-7 sm:h-8 md:h-9 px-2 sm:px-3 md:px-4 text-[10px] sm:text-xs md:text-sm hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 mr-1 sm:mr-1.5 md:mr-2" />
            <span className="hidden sm:inline">Back to Requests</span>
            <span className="sm:hidden">Back</span>
          </Button>
        </div>

        {/* Main Content Section - Full Width */}
        <div className="bg-white p-3 sm:p-4 md:p-6 lg:p-8 rounded-xl sm:rounded-2xl lg:rounded-3xl border w-full">
            {/* Header Section with Dark Background */}
            <div className="bg-dark-text-inverse rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-5 lg:p-6 mb-3 sm:mb-4 md:mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-primary-orange text-lg sm:text-xl md:text-2xl lg:text-[30px] leading-tight sm:leading-[28px] md:leading-[32px] lg:leading-[36px] font-bold">
                    Device Request
                  </h1>
                  <p className="text-xs sm:text-sm md:text-base lg:text-[18px] leading-relaxed text-white font-normal mt-1 sm:mt-2">
                    View complete information about this device request
                  </p>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <Badge
                    variant={request.status === "quoted" ? "default" : "secondary"}
                    className={`capitalize font-semibold px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 text-[10px] sm:text-xs md:text-sm ${
                      request.status === "quoted"
                        ? "bg-primary-orange text-white"
                        : request.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : request.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {getStatusText()}
                  </Badge>
                  {request.status === "pending" && (
                    <Button
                      onClick={handleQuote}
                      disabled={isQuoteLoading}
                      className="bg-primary-orange hover:bg-primary-orange/90 text-white h-7 sm:h-8 md:h-9 px-2 sm:px-3 md:px-4 text-[10px] sm:text-xs md:text-sm cursor-pointer"
                    >
                      {isQuoteLoading ? (
                        <>
                          <div className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 mr-1 sm:mr-1.5 md:mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span className="hidden sm:inline">Processing...</span>
                          <span className="sm:hidden">Processing...</span>
                        </>
                      ) : (
                        <>
                          <DollarSign className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 mr-1 sm:mr-1.5 md:mr-2" />
                          <span className="hidden sm:inline">Create Quote</span>
                          <span className="sm:hidden">Quote</span>
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Order Info Header Section */}
            <div className="border rounded-lg sm:rounded-xl mb-3 sm:mb-4 md:mb-6 px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-6 text-[10px] sm:text-xs md:text-[13px] leading-relaxed">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-3 md:gap-4">
                <div>
                  <p>Request ID: </p>
                  <p className="font-bold">{request.id.slice(0, 8)}...</p>
                </div>
                {request.quotedPrice && (
                  <div>
                    <p>Quoted Price: </p>
                    <p className="font-bold capitalize text-primary-orange">
                      USD {(() => {
                        // Calculate total with VAT from deviceQuotes
                        if (request.countryQuotes && request.countryQuotes.length > 0) {
                          let totalWithVat = 0;
                          request.countryQuotes.forEach((countryQuote) => {
                            if (countryQuote.deviceQuotes) {
                              countryQuote.deviceQuotes.forEach((deviceQuote) => {
                                // Use totalPrice directly - it already includes VAT
                                totalWithVat += deviceQuote.totalPrice;
                              });
                            }
                          });
                          return totalWithVat > 0 
                            ? totalWithVat.toLocaleString("en-US", { minimumFractionDigits: 2 })
                            : request.quotedPrice.toLocaleString();
                        }
                        return request.quotedPrice.toLocaleString();
                      })()}
                    </p>
                  </div>
                )}
                {request.organizationName && (
                  <div>
                    <p>Organization: </p>
                    <p className="font-bold capitalize">
                      {request.organizationName}
                    </p>
                  </div>
                )}
                {request.requestedByName &&
                  request.requestedByName !== "Employee Not Yet Assigned" && (
                    <div>
                      <p>Requested By: </p>
                      <p className="font-bold capitalize">
                        {request.requestedByName}
                      </p>
                    </div>
                  )}
                {request.deliveryDate && (
                  <div>
                    <p>Expected Delivery Date: </p>
                    <p className="font-bold capitalize text-right">
                      {formatDeliveryDate(request.deliveryDate) ||
                        new Date(request.deliveryDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {request.quoteValidUntil && (
                  <div>
                    <p>Quote Valid Until: </p>
                    <p className="font-bold capitalize">
                      {formatDeliveryDate(request.quoteValidUntil) ||
                        new Date(request.quoteValidUntil).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
              {request.quoteNotes && (
                <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t">
                  <p className="text-[10px] sm:text-xs md:text-[13px]">Quote Notes: </p>
                  <p className="font-medium text-gray-700 mt-1 text-[10px] sm:text-xs md:text-[13px] leading-relaxed">{request.quoteNotes}</p>
                </div>
              )}
            </div>

            {/* Device Details Section - Grouped by Country */}
            {(request.selectedDevices && request.selectedDevices.length > 0) ||
            (request.custom && request.deviceType) ? (
              <div className="mb-3 sm:mb-4 md:mb-6">
                <h4 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 mb-2 sm:mb-3 md:mb-4">
                  Delivery Locations and Assignments
                </h4>

                {/* Group devices by country and delivery date */}
                <div className="space-y-4">
                  {countryGroups.map((group) => {
                        const groupKey = `${group.countryName}-${group.deliveryDate || "no-date"}`;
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
                            <div className="overflow-hidden border rounded-xl bg-white flex flex-col">
                              {/* Country Header - Clickable */}
                              <CollapsibleTrigger asChild>
                                <button type="button" className="w-full flex items-center justify-between p-2 sm:p-3 md:p-4 hover:bg-gray-50 transition-colors">
                                  <div className="flex items-center gap-2 sm:gap-3">
                                    <MapPin className="h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-600 shrink-0" />
                                    <div className="text-left min-w-0">
                                      <p className="font-semibold text-gray-900 text-xs sm:text-sm md:text-base truncate">
                                        {group.countryName}
                                      </p>
                                      {group.deliveryDate && (
                                        <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 truncate">
                                          Delivery: {formatDeliveryDate(group.deliveryDate) ||
                                            new Date(group.deliveryDate).toLocaleDateString()}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  {isExpanded ? (
                                    <ChevronUp className="h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-600 shrink-0" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 text-gray-600 shrink-0" />
                                  )}
                                </button>
                              </CollapsibleTrigger>

                              {/* Expanded Content */}
                              <CollapsibleContent>
                                <div className="border-t bg-gray-50 p-3 sm:p-4 md:p-5 lg:p-6">
                                {/* Country Quote Summary - Show only quote validity and notes */}
                                {(request.status === "quoted" || request.status === "completed") && (() => {
                                  const countryQuote = getCountryQuote(group.countryName, group.deliveryDate);
                                  if (!countryQuote) return null;
                                  
                                  return (
                                    <div className="bg-white rounded-lg sm:rounded-xl border-2 border-primary/30 p-3 sm:p-4 mb-3 sm:mb-4">
                                      <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                                        <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary shrink-0" />
                                        <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate">Quote Details for {group.countryName}</h4>
                                      </div>
                                      
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                                        <div>
                                          <p className="text-[10px] sm:text-xs text-gray-500">Quote Price for this Country</p>
                                          <p className="text-base sm:text-lg md:text-xl font-bold text-primary">
                                            ${(() => {
                                              // Use totalPrice directly from deviceQuotes (already includes VAT)
                                              if (countryQuote.deviceQuotes && countryQuote.deviceQuotes.length > 0) {
                                                let totalWithVat = 0;
                                                countryQuote.deviceQuotes.forEach((deviceQuote) => {
                                                  // Use totalPrice directly - it already includes VAT
                                                  totalWithVat += deviceQuote.totalPrice;
                                                });
                                                return totalWithVat > 0
                                                  ? totalWithVat.toLocaleString("en-US", { minimumFractionDigits: 2 })
                                                  : countryQuote.quotedPrice.toLocaleString("en-US", { minimumFractionDigits: 2 });
                                              }
                                              return countryQuote.quotedPrice.toLocaleString("en-US", { minimumFractionDigits: 2 });
                                            })()}
                                          </p>
                                        </div>
                                        {countryQuote.quoteValidUntil && (
                                          <div>
                                            <p className="text-[10px] sm:text-xs text-gray-500">Valid Until</p>
                                            <p className="text-xs sm:text-sm font-semibold text-gray-900">
                                              {formatDeliveryDate(countryQuote.quoteValidUntil)}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })()}
                                
                                {/* Custom Device */}
                                {group.customDevice && (
                                  <div className="bg-white rounded-lg sm:rounded-xl border p-3 sm:p-4 md:p-5 lg:p-6 mb-3 sm:mb-4">
                                    <div className="flex items-start gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4">
                                      <div className="size-[48px] sm:size-[56px] md:size-[64px] bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                                        <span className="text-[9px] sm:text-[10px] md:text-xs text-gray-500">Custom</span>
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
                                          <p className="text-sm sm:text-base md:text-lg font-bold text-gray-900 truncate">
                                            {group.customDevice.deviceType}
                                          </p>
                                          <Badge
                                            variant="outline"
                                            className="text-[9px] sm:text-[10px] md:text-xs font-semibold bg-orange-50 text-orange-600 border-2 border-orange-200 px-1.5 sm:px-2 md:px-2.5 py-0.5 sm:py-1 shrink-0"
                                          >
                                            Custom
                                          </Badge>
                                        </div>
                                        {group.customDevice.specifications &&
                                          Object.keys(group.customDevice.specifications).length > 0 && (
                                            <div className="text-[10px] sm:text-xs md:text-sm text-gray-500 leading-relaxed">
                                              {Object.entries(group.customDevice.specifications)
                                                .map(([key, value]) => `${key}: ${value}`)
                                                .join(" • ")}
                                            </div>
                                          )}
                                      </div>
                                    </div>
                                    <div className="mb-3 sm:mb-4">
                                      <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                        Total Quantity: {group.customDevice.quantity}
                                      </p>
                                      {/* Assignments for custom device */}
                                      {(() => {
                                        const customDeviceId = `custom-${request.id}`;
                                        
                                        // PRIORITY 1: Check owned devices data
                                        const ownedDeviceAssignment = ownedDevicesAssignmentMap.get(customDeviceId);
                                        
                                        if (ownedDeviceAssignment?.employeeId) {
                                          return (
                                            <div className="mt-3">
                                              <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                                Assignments:
                                              </p>
                                              <div className="space-y-1.5 sm:space-y-2">
                                                {renderAssignment(
                                                  "employee",
                                                  ownedDeviceAssignment.employeeId,
                                                  undefined,
                                                  undefined,
                                                  1,
                                                  0,
                                                  group.country
                                                )}
                                              </div>
                                            </div>
                                          );
                                        }
                                        
                                        if (ownedDeviceAssignment?.officeLocationId) {
                                          return (
                                            <div className="mt-3">
                                              <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                                Assignments:
                                              </p>
                                              <div className="space-y-1.5 sm:space-y-2">
                                                {renderAssignment(
                                                  "office_location",
                                                  undefined,
                                                  ownedDeviceAssignment.officeLocationId,
                                                  undefined,
                                                  1,
                                                  0,
                                                  group.country
                                                )}
                                              </div>
                                            </div>
                                          );
                                        }
                                        
                                        // PRIORITY 2: Use request-level assignment if specified
                                        if (request.assignmentType === "employee" && request.employeeId) {
                                          return (
                                            <div className="mt-3">
                                              <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                                Assignments:
                                              </p>
                                              <div className="space-y-1.5 sm:space-y-2">
                                                {renderAssignment(
                                                  "employee",
                                                  request.employeeId,
                                                  undefined,
                                                  undefined,
                                                  1,
                                                  0,
                                                  group.country
                                                )}
                                              </div>
                                            </div>
                                          );
                                        }
                                        
                                        if (request.assignmentType === "office_location" && request.selectedOfficeLocationId) {
                                          return (
                                            <div className="mt-3">
                                              <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                                Assignments:
                                              </p>
                                              <div className="space-y-1.5 sm:space-y-2">
                                                {renderAssignment(
                                                  "office_location",
                                                  undefined,
                                                  request.selectedOfficeLocationId,
                                                  request.officeAddress,
                                                  1,
                                                  0,
                                                  group.country
                                                )}
                                              </div>
                                            </div>
                                          );
                                        }
                                        
                                        // PRIORITY 3: Check checkout data
                                        const checkoutAssignments = getDeviceAssignmentsFromCheckout(customDeviceId);
                                        
                                        // Group checkout assignments by type
                                        const employeeAssignments: Array<{ employeeId: string; count: number }> = [];
                                        const officeAssignments: Array<{ officeLocationId: string; count: number }> = [];
                                        let inventoryCount = 0;

                                        if (checkoutAssignments.length > 0) {
                                          checkoutAssignments.forEach((assignment) => {
                                            if (assignment.employeeId) {
                                              const existing = employeeAssignments.find(
                                                (e) => e.employeeId === assignment.employeeId
                                              );
                                              if (existing) {
                                                existing.count++;
                                              } else {
                                                employeeAssignments.push({
                                                  employeeId: assignment.employeeId,
                                                  count: 1,
                                                });
                                              }
                                            } else if (assignment.officeLocationId) {
                                              const existing = officeAssignments.find(
                                                (o) => o.officeLocationId === assignment.officeLocationId
                                              );
                                              if (existing) {
                                                existing.count++;
                                              } else {
                                                officeAssignments.push({
                                                  officeLocationId: assignment.officeLocationId,
                                                  count: 1,
                                                });
                                              }
                                            } else {
                                              inventoryCount++;
                                            }
                                          });
                                        }
                                        
                                        // Check if checkout has specific employee/office assignments
                                        const hasSpecificAssignments = employeeAssignments.length > 0 || officeAssignments.length > 0;
                                        
                                        // PRIORITY 3: Use request-level assignment
                                        const shouldUseRequestLevel = !hasSpecificAssignments && 
                                          request.assignmentType && 
                                          request.assignmentType !== "inventory" &&
                                          (request.employeeId || request.selectedOfficeLocationId);
                                        
                                        if (shouldUseRequestLevel || (checkoutAssignments.length === 0 && request.assignmentType)) {
                                          return (
                                            <div className="mt-3">
                                              <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                                Assignments:
                                              </p>
                                              <div className="space-y-1.5 sm:space-y-2">
                                                {request.assignmentType && renderAssignment(
                                                  request.assignmentType,
                                                  request.employeeId,
                                                  request.selectedOfficeLocationId,
                                                  request.officeAddress,
                                                  1,
                                                  0,
                                                  group.country
                                                )}
                                              </div>
                                            </div>
                                          );
                                        }
                                        
                                        // Use checkout assignments if they have specific employee/office data
                                        if (hasSpecificAssignments || inventoryCount > 0) {
                                          return (
                                            <div className="mt-3">
                                              <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                                Assignments:
                                              </p>
                                              <div className="space-y-1.5 sm:space-y-2">
                                                {/* Render employee assignments */}
                                                {employeeAssignments.map((emp, idx) =>
                                                  renderAssignment(
                                                    "employee",
                                                    emp.employeeId,
                                                    undefined,
                                                    undefined,
                                                    emp.count,
                                                    idx,
                                                    group.country
                                                  )
                                                )}
                                                {/* Render office location assignments */}
                                                {officeAssignments.map((office, idx) =>
                                                  renderAssignment(
                                                    "office_location",
                                                    undefined,
                                                    office.officeLocationId,
                                                    undefined,
                                                    office.count,
                                                    idx,
                                                    group.country
                                                  )
                                                )}
                                                {/* Render inventory assignments */}
                                                {inventoryCount > 0 &&
                                                  renderAssignment(
                                                    "inventory",
                                                    undefined,
                                                    undefined,
                                                    undefined,
                                                    inventoryCount,
                                                    0,
                                                    group.country
                                                  )}
                                              </div>
                                            </div>
                                          );
                                        }
                                        
                                        return null;
                                      })()}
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
                                            <span className="text-xs text-gray-400">Loading...</span>
                                          </div>
                                          <div className="flex-1">
                                            <div className="h-5 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
                                            <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  }
                                  
                                  // Device not found - show device ID and try to show any available info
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
                                          <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                                            Total Quantity: {selectedDevice.quantity}
                                          </p>
                                        </div>
                                      </div>
                                    );
                                  }

                                  // Get device quote for this device
                                  const countryQuote = getCountryQuote(group.countryName, group.deliveryDate);
                                  const deviceQuote = countryQuote ? getDeviceQuote(countryQuote, selectedDevice.deviceId) : undefined;

                                  return (
                                    <div
                                      key={`${selectedDevice.deviceId}-${index}`}
                                      className={`bg-white rounded-lg sm:rounded-xl border p-3 sm:p-4 md:p-5 lg:p-6 mb-3 sm:mb-4 last:mb-0 ${deviceQuote ? 'border-primary/30' : ''}`}
                                    >
                                      <div className="flex items-start gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4">
                                        <Image
                                          src={device.image}
                                          alt={device.name || "Device"}
                                          width={64}
                                          height={64}
                                          className="size-[48px] sm:size-[56px] md:size-[64px] object-contain shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0 flex-1">
                                              <p className="text-sm sm:text-base md:text-lg font-bold text-gray-900 mb-0.5 sm:mb-1 truncate">
                                                {device.name || "Unknown Device"}
                                              </p>
                                              {device.brand && (
                                                <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 mb-1 truncate">
                                                  {device.brand}
                                                </p>
                                              )}
                                            </div>
                                            <Badge
                                              variant="outline"
                                              className="text-[9px] sm:text-[10px] md:text-xs font-semibold px-1.5 sm:px-2 py-0.5 bg-gray-100 border-gray-300 text-gray-700 shrink-0"
                                            >
                                              Qty: {selectedDevice.quantity}
                                            </Badge>
                                          </div>
                                        </div>
                                      </div>
                                      
                                      {/* Device Quote Details - Compact format */}
                                      {deviceQuote && (request.status === "quoted" || request.status === "completed") && (
                                        <div className="mb-3 sm:mb-4 pt-2 sm:pt-3 border-t border-gray-100">
                                          <p className="text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-wide mb-1.5 sm:mb-2">
                                            Quote Details
                                          </p>
                                          
                                          {/* Price, Tax/VAT, and Total - Stack on mobile, row on larger screens */}
                                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 md:gap-4 mb-1.5">
                                            {/* Price per unit */}
                                            <div className="flex-1">
                                              <p className="text-[10px] sm:text-xs text-gray-500 mb-0.5">Price per Unit</p>
                                              <p className="text-sm sm:text-base font-bold text-gray-900">
                                                ${deviceQuote.pricePerUnit.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                              </p>
                                            </div>
                                            
                                            {/* Tax/VAT */}
                                            {deviceQuote.vatPercentage !== undefined && deviceQuote.vatPercentage > 0 && (
                                              <div className="flex-1 sm:text-center">
                                                <p className="text-[10px] sm:text-xs text-gray-500 mb-0.5">Tax/VAT ({deviceQuote.vatPercentage}%)</p>
                                                <p className="text-xs sm:text-sm text-gray-700 font-medium">
                                                  + ${((deviceQuote.pricePerUnit * deviceQuote.vatPercentage) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                                </p>
                                              </div>
                                            )}
                                            
                                            {/* Total */}
                                            {(() => {
                                              const vatAmount = deviceQuote.vatPercentage 
                                                ? (deviceQuote.pricePerUnit * deviceQuote.vatPercentage) / 100 
                                                : 0;
                                              const totalWithVat = deviceQuote.pricePerUnit + vatAmount;
                                              const totalForQuantity = totalWithVat * selectedDevice.quantity;
                                              return (
                                                <div className="flex-1 sm:text-right">
                                                  <p className="text-[10px] sm:text-xs text-gray-500 mb-0.5">
                                                    {deviceQuote.vatPercentage && deviceQuote.vatPercentage > 0 
                                                      ? `Total (${selectedDevice.quantity > 1 ? `${selectedDevice.quantity} units` : 'Price + VAT'})`
                                                      : selectedDevice.quantity > 1 
                                                        ? `Total (${selectedDevice.quantity} units)`
                                                        : 'Total'}
                                                  </p>
                                                  <p className="text-base sm:text-lg font-bold text-primary">
                                                    ${totalForQuantity.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                                  </p>
                                                </div>
                                              );
                                            })()}
                                          </div>
                                          
                                          {/* Shipping - Compact inline */}
                                          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs md:text-sm pt-1 border-t border-gray-100">
                                            <span className="text-[10px] sm:text-xs text-gray-500">Shipping:</span>
                                            <span className="text-gray-900 font-medium flex items-center gap-1">
                                              {deviceQuote.shippingRequired ? (
                                                <>
                                                  <Truck className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                                                  <span className="truncate">{deviceQuote.vendorName || deviceQuote.shippingAddress || "Required"}</span>
                                                </>
                                              ) : (
                                                "Free Shipping"
                                              )}
                                            </span>
                                          </div>
                                        </div>
                                      )}
                                      
                                      <div className="mb-3 sm:mb-4">
                                        
                                        {/* Assignments Section */}
                                        {(() => {
                                          // PRIORITY 1: Check owned devices data (SOURCE OF TRUTH for completed orders)
                                          const ownedDeviceAssignment = ownedDevicesAssignmentMap.get(selectedDevice.deviceId);
                                          
                                          // Check owned devices first for employee assignment
                                          if (ownedDeviceAssignment?.employeeId) {
                                            return (
                                              <div>
                                                <p className="text-sm font-medium text-gray-700 mb-3">
                                                  Assignments:
                                                </p>
                                                <div className="space-y-2">
                                                  {renderAssignment(
                                                    "employee",
                                                    ownedDeviceAssignment.employeeId,
                                                    undefined,
                                                    undefined,
                                                    selectedDevice.quantity,
                                                    0,
                                                    group.country
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          }
                                          
                                          // Check owned devices for office location assignment
                                          if (ownedDeviceAssignment?.officeLocationId) {
                                            return (
                                              <div>
                                                <p className="text-sm font-medium text-gray-700 mb-3">
                                                  Assignments:
                                                </p>
                                                <div className="space-y-2">
                                                  {renderAssignment(
                                                    "office_location",
                                                    undefined,
                                                    ownedDeviceAssignment.officeLocationId,
                                                    undefined,
                                                    selectedDevice.quantity,
                                                    0,
                                                    group.country
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          }
                                          
                                          // PRIORITY 2: Use request-level assignment if employee/office is specified
                                          // This handles cases where assignment was made before purchase
                                          if (request.assignmentType === "employee" && request.employeeId) {
                                            return (
                                              <div>
                                                <p className="text-sm font-medium text-gray-700 mb-3">
                                                  Assignments:
                                                </p>
                                                <div className="space-y-2">
                                                  {renderAssignment(
                                                    "employee",
                                                    request.employeeId,
                                                    undefined,
                                                    undefined,
                                                    selectedDevice.quantity,
                                                    0,
                                                    group.country
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          }
                                          
                                          if (request.assignmentType === "office_location" && request.selectedOfficeLocationId) {
                                            return (
                                              <div>
                                                <p className="text-sm font-medium text-gray-700 mb-3">
                                                  Assignments:
                                                </p>
                                                <div className="space-y-2">
                                                  {renderAssignment(
                                                    "office_location",
                                                    undefined,
                                                    request.selectedOfficeLocationId,
                                                    request.officeAddress,
                                                    selectedDevice.quantity,
                                                    0,
                                                    group.country
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          }
                                          
                                          // PRIORITY 3: Check checkout data
                                          const checkoutAssignments = getDeviceAssignmentsFromCheckout(selectedDevice.deviceId);
                                          
                                          // Group checkout assignments by type
                                          const employeeAssignments: Array<{ employeeId: string; count: number }> = [];
                                          const officeAssignments: Array<{ officeLocationId: string; count: number }> = [];
                                          let inventoryCount = 0;

                                          if (checkoutAssignments.length > 0) {
                                            checkoutAssignments.forEach((assignment) => {
                                              if (assignment.employeeId) {
                                                const existing = employeeAssignments.find(
                                                  (e) => e.employeeId === assignment.employeeId
                                                );
                                                if (existing) {
                                                  existing.count++;
                                                } else {
                                                  employeeAssignments.push({
                                                    employeeId: assignment.employeeId,
                                                    count: 1,
                                                  });
                                                }
                                              } else if (assignment.officeLocationId) {
                                                const existing = officeAssignments.find(
                                                  (o) => o.officeLocationId === assignment.officeLocationId
                                                );
                                                if (existing) {
                                                  existing.count++;
                                                } else {
                                                  officeAssignments.push({
                                                    officeLocationId: assignment.officeLocationId,
                                                    count: 1,
                                                  });
                                                }
                                              } else {
                                                inventoryCount++;
                                              }
                                            });
                                          }
                                          
                                          // Check if checkout has specific employee/office assignments
                                          const hasSpecificAssignments = employeeAssignments.length > 0 || officeAssignments.length > 0;
                                          
                                          // PRIORITY 3: Use request-level assignment if:
                                          // - No owned device data AND no specific checkout assignments
                                          // - Request has employee/office assignment data
                                          const shouldUseRequestLevel = !hasSpecificAssignments && 
                                            request.assignmentType && 
                                            request.assignmentType !== "inventory" &&
                                            (request.employeeId || request.selectedOfficeLocationId);
                                          
                                          const assignmentTypeForRequest = request.assignmentType;
                                          if ((shouldUseRequestLevel || (checkoutAssignments.length === 0 && assignmentTypeForRequest)) && assignmentTypeForRequest) {
                                            return (
                                              <div>
                                                <p className="text-sm font-medium text-gray-700 mb-3">
                                                  Assignments:
                                                </p>
                                                <div className="space-y-2">
                                                  {Array.from({ length: selectedDevice.quantity }).map(
                                                    (_, assignmentIndex) =>
                                                      renderAssignment(
                                                        assignmentTypeForRequest,
                                                        request.employeeId,
                                                        request.selectedOfficeLocationId,
                                                        request.officeAddress,
                                                        1,
                                                        assignmentIndex,
                                                        group.country
                                                      )
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          }
                                          
                                          // Use checkout assignments if they have specific employee/office data
                                          if (hasSpecificAssignments || inventoryCount > 0) {
                                            return (
                                              <div>
                                                <p className="text-sm font-medium text-gray-700 mb-3">
                                                  Assignments:
                                                </p>
                                                <div className="space-y-2">
                                                  {/* Render employee assignments */}
                                                  {employeeAssignments.map((emp, idx) =>
                                                    renderAssignment(
                                                      "employee",
                                                      emp.employeeId,
                                                      undefined,
                                                      undefined,
                                                      emp.count,
                                                      idx,
                                                      group.country
                                                    )
                                                  )}
                                                  {/* Render office location assignments */}
                                                  {officeAssignments.map((office, idx) =>
                                                    renderAssignment(
                                                      "office_location",
                                                      undefined,
                                                      office.officeLocationId,
                                                      undefined,
                                                      office.count,
                                                      idx,
                                                      group.country
                                                    )
                                                  )}
                                                  {/* Render inventory assignments */}
                                                  {inventoryCount > 0 &&
                                                    renderAssignment(
                                                      "inventory",
                                                      undefined,
                                                      undefined,
                                                      undefined,
                                                      inventoryCount,
                                                      0,
                                                      group.country
                                                    )}
                                                </div>
                                              </div>
                                            );
                                          }
                                          
                                          return null;
                                        })()}
                                      </div>
                                    </div>
                                  );
                                })}
                                </div>
                              </CollapsibleContent>
                            </div>
                          </Collapsible>
                        );
                      })}
                </div>
              </div>
            ) : null}


            {/* Additional Notes */}
            {request.additionalNotes && (
              <div className="mb-4 sm:mb-6 border rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6">
                <div className="text-xs sm:text-sm font-semibold text-gray-900 mb-1.5 sm:mb-2">
                  Client Additional Notes:
                </div>
                <p className="text-xs sm:text-sm lg:text-base text-gray-700 leading-relaxed">{request.additionalNotes}</p>
              </div>
            )}
          </div>
      </div>
    </div>
  );
}
