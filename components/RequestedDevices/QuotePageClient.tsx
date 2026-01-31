"use client";

import { Button } from "@/components/ui/button";
import { useDevices } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import { useSendQuote } from "@/lib/hooks/useDeviceRequests";
import type { DeviceRequestWithUser, CountryQuote } from "@/lib/interface/device-requests";
import { ArrowLeft, DollarSign, CheckCircle, Loader2, Calendar, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { useState, useMemo, useCallback, useEffect, useRef, type FormEvent } from "react";
import { RequestOverview } from "./RequestOverview";
import { CountryGroupedDevices } from "./CountryGroupedDevices";
import type {
  CountryQuoteData,
  CountryQuoteErrors,
} from "./CountryQuoteForm";
import type {
  DeviceQuoteData,
  DeviceQuoteErrors,
  VendorAddressData,
} from "./DeviceQuoteForm";

interface QuotePageClientProps {
  request: DeviceRequestWithUser;
}

// Helper function to create initial quote data for a country
const createInitialQuoteData = (
  countryCode: string,
  countryName: string,
  deliveryDate?: string | null
): CountryQuoteData => ({
  country: countryCode,
  countryName: countryName,
  deliveryDate: deliveryDate || undefined,
  quotedPrice: "",
  vatPercentage: "0",
  quoteNotes: "",
  shippingRequired: false,
  vendorName: "",
  vendorAddressData: {
    country: "",
    pincodeZip: "",
    street: "",
    stateProvince: "",
    addressLine1: "",
    landmark: "",
  },
});

// Helper function to create initial device quote data
const createInitialDeviceQuoteData = (
  deviceId: string,
  deviceName: string,
  quantity: number
): DeviceQuoteData => ({
  deviceId,
  deviceName,
  quantity,
  pricePerUnit: "",
  vatPercentage: "0",
  shippingRequired: false,
  vendorName: "",
  vendorAddressData: {
    country: "",
    pincodeZip: "",
    street: "",
    stateProvince: "",
    addressLine1: "",
    landmark: "",
  },
});

export default function QuotePageClient({ request }: QuotePageClientProps) {
  const router = useRouter();
  const { data: allDevices } = useDevices();
  const { data: countries = [] } = useCountries();
  const sendQuote = useSendQuote();

  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  const countryMap = useMemo(() => {
    const map = new Map<string, string>();
    countries.forEach((country) => {
      map.set(country.code.toUpperCase(), country.name);
    });
    return map;
  }, [countries]);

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
      }>;
    };

    const groups = new Map<string, DeviceGroup>();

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
      if (!countryCode) return "Unknown";
      const upperCode = countryCode.trim().toUpperCase();
      return countryMap.get(upperCode) || countryCode;
    };

    if (request.custom && request.deviceType) {
      const { country, deliveryDate } = getDeviceCountryAndDate({
        deviceId: "",
        quantity: 1,
      });
      const countryName = getCountryNameForGroup(country);
      const groupKey = `${countryName}-${deliveryDate || "no-date"}`;

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          country,
          countryName,
          deliveryDate,
          devices: [],
        });
      }
    }

    if (request.selectedDevices) {
      request.selectedDevices.forEach((selectedDevice) => {
        const { country, deliveryDate } = getDeviceCountryAndDate(selectedDevice);
        const countryName = getCountryNameForGroup(country);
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

    return Array.from(groups.entries()).sort((a, b) =>
      a[1].countryName.localeCompare(b[1].countryName)
    );
  }, [request, countryMap]);

  // State for per-country quotes (kept for data structure, but not shown in UI)
  const [countryQuotes, setCountryQuotes] = useState<Record<string, CountryQuoteData>>(() => {
    const initialQuotes: Record<string, CountryQuoteData> = {};
    countryGroups.forEach(([key, group]) => {
      initialQuotes[key] = createInitialQuoteData(
        group.country,
        group.countryName,
        group.deliveryDate
      );
    });
    return initialQuotes;
  });

  const [countryErrors, setCountryErrors] = useState<Record<string, CountryQuoteErrors>>(() => {
    const initialErrors: Record<string, CountryQuoteErrors> = {};
    countryGroups.forEach(([key]) => {
      initialErrors[key] = {};
    });
    return initialErrors;
  });

  // State for per-device quotes
  const [deviceQuotes, setDeviceQuotes] = useState<Record<string, DeviceQuoteData>>(() => {
    const initialDeviceQuotes: Record<string, DeviceQuoteData> = {};
    countryGroups.forEach(([groupKey, group]) => {
      group.devices.forEach((device, index) => {
        const deviceKey = `${groupKey}-${device.deviceId}-${index}`;
        const deviceInfo = devicesById.get(device.deviceId);
        initialDeviceQuotes[deviceKey] = createInitialDeviceQuoteData(
          device.deviceId,
          deviceInfo?.name || "Unknown Device",
          device.quantity
        );
      });
    });
    return initialDeviceQuotes;
  });

  const [deviceErrors, setDeviceErrors] = useState<Record<string, DeviceQuoteErrors>>(() => {
    const initialDeviceErrors: Record<string, DeviceQuoteErrors> = {};
    countryGroups.forEach(([groupKey, group]) => {
      group.devices.forEach((device, index) => {
        const deviceKey = `${groupKey}-${device.deviceId}-${index}`;
        initialDeviceErrors[deviceKey] = {};
      });
    });
    return initialDeviceErrors;
  });

  // Single quote validity date and notes for the entire quote
  const [quoteValidUntil, setQuoteValidUntil] = useState("");
  const [quoteValidUntilError, setQuoteValidUntilError] = useState<string | undefined>();
  const [quoteNotes, setQuoteNotes] = useState("");
  const [quoteNotesError, setQuoteNotesError] = useState<string | undefined>();
  const dateInputRef = { current: null as HTMLInputElement | null };

  const prevCountryGroupKeysRef = useRef<string>("");

  useEffect(() => {
    const currentKeys = countryGroups.map(([key]) => key).sort().join(",");
    
    if (prevCountryGroupKeysRef.current === currentKeys) {
      return;
    }
    prevCountryGroupKeysRef.current = currentKeys;

    setCountryQuotes((prev) => {
      const updated: Record<string, CountryQuoteData> = {};
      countryGroups.forEach(([key, group]) => {
        if (prev[key]) {
          updated[key] = {
            ...prev[key],
            countryName: group.countryName,
          };
        } else {
          updated[key] = createInitialQuoteData(
            group.country,
            group.countryName,
            group.deliveryDate
          );
        }
      });
      return updated;
    });

    setCountryErrors((prev) => {
      const updated: Record<string, CountryQuoteErrors> = {};
      countryGroups.forEach(([key]) => {
        updated[key] = prev[key] || {};
      });
      return updated;
    });

    setDeviceQuotes((prev) => {
      const updated: Record<string, DeviceQuoteData> = {};
      countryGroups.forEach(([groupKey, group]) => {
        group.devices.forEach((device, index) => {
          const deviceKey = `${groupKey}-${device.deviceId}-${index}`;
          const deviceInfo = devicesById.get(device.deviceId);
          if (prev[deviceKey]) {
            updated[deviceKey] = {
              ...prev[deviceKey],
              deviceName: deviceInfo?.name || prev[deviceKey].deviceName,
            };
          } else {
            updated[deviceKey] = createInitialDeviceQuoteData(
              device.deviceId,
              deviceInfo?.name || "Unknown Device",
              device.quantity
            );
          }
        });
      });
      return updated;
    });

    setDeviceErrors((prev) => {
      const updated: Record<string, DeviceQuoteErrors> = {};
      countryGroups.forEach(([groupKey, group]) => {
        group.devices.forEach((device, index) => {
          const deviceKey = `${groupKey}-${device.deviceId}-${index}`;
          updated[deviceKey] = prev[deviceKey] || {};
        });
      });
      return updated;
    });
  }, [countryGroups, devicesById]);

  const handleCountryQuoteChange = useCallback(
    (countryKey: string, data: Partial<CountryQuoteData>) => {
      setCountryQuotes((prev) => ({
        ...prev,
        [countryKey]: { ...prev[countryKey], ...data },
      }));
    },
    []
  );

  const handleCountryErrorsChange = useCallback(
    (countryKey: string, errors: CountryQuoteErrors) => {
      setCountryErrors((prev) => ({
        ...prev,
        [countryKey]: errors,
      }));
    },
    []
  );

  const handleDeviceQuoteChange = useCallback(
    (deviceKey: string, data: Partial<DeviceQuoteData>) => {
      setDeviceQuotes((prev) => ({
        ...prev,
        [deviceKey]: { ...prev[deviceKey], ...data },
      }));
    },
    []
  );

  const handleDeviceErrorsChange = useCallback(
    (deviceKey: string, errors: DeviceQuoteErrors) => {
      setDeviceErrors((prev) => ({
        ...prev,
        [deviceKey]: errors,
      }));
    },
    []
  );

  const buildFullAddress = (addressData: VendorAddressData, vendorName: string): string => {
    const countryName =
      countries.find((c) => c.code === addressData.country)?.name ||
      addressData.country;

    const parts = [
      vendorName.trim() ? `Vendor: ${vendorName.trim()}` : null,
      addressData.addressLine1,
      addressData.street,
      addressData.stateProvince,
      addressData.pincodeZip,
      countryName,
    ].filter((part) => part && part.trim() !== "");

    if (addressData.landmark?.trim()) {
      parts.push(`Landmark: ${addressData.landmark}`);
    }

    return parts.join(", ");
  };

  const isVendorAddressComplete = useCallback((addressData: VendorAddressData): boolean => {
    return (
      addressData.country.trim() !== "" &&
      addressData.pincodeZip.trim() !== "" &&
      addressData.street.trim() !== "" &&
      addressData.stateProvince.trim() !== "" &&
      addressData.addressLine1.trim() !== ""
    );
  }, []);

  const validateAllQuotes = (): boolean => {
    let isValid = true;
    const newDeviceErrors: Record<string, DeviceQuoteErrors> = {};

    // Validate single quote validity date
    if (!quoteValidUntil.trim()) {
      setQuoteValidUntilError("Quote validity date is required");
      isValid = false;
    } else {
      const validUntilDate = new Date(quoteValidUntil);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (validUntilDate < today) {
        setQuoteValidUntilError("Validity date must be in the future");
        isValid = false;
      } else {
        setQuoteValidUntilError(undefined);
      }
    }

    // Validate notes length
    if (quoteNotes.length > 1000) {
      setQuoteNotesError("Notes must be less than 1000 characters");
      isValid = false;
    } else {
      setQuoteNotesError(undefined);
    }

    // Validate device quotes
    Object.entries(deviceQuotes).forEach(([key, quote]) => {
      const errors: DeviceQuoteErrors = {};

      const price = parseFloat(quote.pricePerUnit);
      if (!quote.pricePerUnit.trim()) {
        errors.pricePerUnit = "Price per unit is required";
        isValid = false;
      } else if (Number.isNaN(price) || price <= 0) {
        errors.pricePerUnit = "Please enter a valid price greater than 0";
        isValid = false;
      } else if (price > 1000000) {
        errors.pricePerUnit = "Price seems too high. Please verify.";
        isValid = false;
      }

      if (quote.vatPercentage.trim()) {
        const vat = parseFloat(quote.vatPercentage);
        if (Number.isNaN(vat) || vat < 0 || vat > 100) {
          errors.vat = "VAT must be between 0 and 100";
          isValid = false;
        }
      }

      if (quote.shippingRequired) {
        if (!quote.vendorName.trim()) {
          errors.vendorName = "Vendor name is required";
          isValid = false;
        }
        if (!isVendorAddressComplete(quote.vendorAddressData)) {
          errors.vendorAddress = "Please fill all required address fields";
          isValid = false;
        }
      }

      newDeviceErrors[key] = errors;
    });

    setDeviceErrors(newDeviceErrors);
    return isValid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateAllQuotes()) {
      return;
    }

    const quoteValidUntilISO = quoteValidUntil ? new Date(quoteValidUntil).toISOString() : undefined;
    
    const countryQuotesArray: CountryQuote[] = Object.entries(countryQuotes).map(
      ([groupKey, quote]) => {
        const countryDeviceQuotes = Object.entries(deviceQuotes)
          .filter(([key]) => key.startsWith(groupKey))
          .map(([_key, deviceQuote]) => {
            const pricePerUnit = parseFloat(deviceQuote.pricePerUnit) || 0;
            const vat = deviceQuote.vatPercentage.trim() ? parseFloat(deviceQuote.vatPercentage) : 0;
            const shippingAddress = deviceQuote.shippingRequired
              ? buildFullAddress(deviceQuote.vendorAddressData, deviceQuote.vendorName)
              : "free shipping";

            // Calculate total price with VAT included
            const basePrice = pricePerUnit * deviceQuote.quantity;
            const vatAmount = vat > 0 ? (basePrice * vat) / 100 : 0;
            const totalPriceWithVat = basePrice + vatAmount;

            return {
              deviceId: deviceQuote.deviceId,
              deviceName: deviceQuote.deviceName,
              quantity: deviceQuote.quantity,
              pricePerUnit: pricePerUnit,
              totalPrice: totalPriceWithVat, // Total price with VAT included
              vatPercentage: vat,
              shippingRequired: deviceQuote.shippingRequired,
              shippingAddress: shippingAddress,
              vendorName: deviceQuote.shippingRequired ? deviceQuote.vendorName : undefined,
            };
          });

        // Calculate country total with VAT included
        const countryTotal = countryDeviceQuotes.reduce((sum, dq) => sum + dq.totalPrice, 0);
        
        const avgVat = countryDeviceQuotes.length > 0 
          ? countryDeviceQuotes.reduce((sum, dq) => sum + (dq.vatPercentage || 0), 0) / countryDeviceQuotes.length
          : 0;

        const hasShipping = countryDeviceQuotes.some(dq => dq.shippingRequired);

        return {
          country: quote.country,
          countryName: quote.countryName,
          deliveryDate: quote.deliveryDate,
          quotedPrice: countryTotal,
          vatPercentage: avgVat,
          quoteValidUntil: quoteValidUntilISO,
          quoteNotes: quoteNotes.trim() || undefined, // Use single notes for all
          shippingRequired: hasShipping,
          shippingAddress: hasShipping ? "See individual device shipping details" : "free shipping",
          vendorName: hasShipping ? "Multiple vendors - see device details" : undefined,
          deviceQuotes: countryDeviceQuotes,
        };
      }
    );

    const totalPrice = countryQuotesArray.reduce((sum, q) => sum + q.quotedPrice, 0);

    try {
      await sendQuote.mutateAsync({
        requestId: request.id,
        quotedPrice: totalPrice,
        quoteValidUntil: quoteValidUntilISO,
        quoteNotes: quoteNotes.trim() || undefined,
        vatPercentage: 0,
        country: request.country || request.employeeCountry || undefined,
        shippingAddress:
          countryQuotesArray.length > 1
            ? "Multiple shipping addresses - see device details"
            : countryQuotesArray[0]?.shippingAddress,
        vendorName:
          countryQuotesArray.length > 1
            ? "Multiple vendors - see device details"
            : countryQuotesArray[0]?.vendorName,
        quotedBy: "Admin",
        request: request,
        countryQuotes: countryQuotesArray,
      });

      router.push("/requested-devices");
    } catch (error) {
      console.error("Failed to send quote:", error);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const isLoading = sendQuote.isPending;

  const isFormComplete = useMemo(() => {
    if (!quoteValidUntil.trim()) {
      return false;
    }
    const allDeviceQuotesFilled = Object.values(deviceQuotes).every((quote) => {
      if (!quote.pricePerUnit.trim()) return false;
      if (quote.shippingRequired) {
        if (!quote.vendorName.trim() || !isVendorAddressComplete(quote.vendorAddressData)) {
          return false;
        }
      }
      return true;
    });
    return allDeviceQuotesFilled;
  }, [deviceQuotes, quoteValidUntil, isVendorAddressComplete]);

  const totalQuotedPrice = useMemo(() => {
    return Object.values(deviceQuotes).reduce((sum, quote) => {
      const pricePerUnit = parseFloat(quote.pricePerUnit) || 0;
      const vatPercentage = quote.vatPercentage.trim() ? parseFloat(quote.vatPercentage) : 0;
      const basePrice = pricePerUnit * quote.quantity;
      const vatAmount = vatPercentage > 0 ? (basePrice * vatPercentage) / 100 : 0;
      return sum + basePrice + vatAmount; // Include VAT in total
    }, 0);
  }, [deviceQuotes]);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50">
      <div className="w-full px-2 sm:px-4 lg:px-6 py-4 sm:py-6">
        {/* Page Header */}
        <div className="mb-4 sm:mb-5">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="mb-2 sm:mb-3 hover:bg-gray-100 -ml-1 sm:-ml-2"
            disabled={isLoading}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
              <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Create Quote</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Set pricing for each device
              </p>
            </div>
          </div>
        </div>

        {/* Request Overview */}
        <RequestOverview request={request} devicesById={devicesById} hideDeviceList={true} />

        {/* Quote Form */}
        <form onSubmit={handleSubmit} className="mt-4 sm:mt-5 space-y-3 sm:space-y-4">
          {/* Quote Settings Row */}
          <div className="bg-white rounded-lg border shadow-sm p-3 sm:p-4">
            {/* Quote Validity */}
            <div>
              <Label htmlFor="quoteValidUntil" className="text-[11px] sm:text-xs font-medium text-gray-600">
                Quote Valid Until <span className="text-red-500">*</span>
              </Label>
              <div 
                className="relative mt-1 max-w-xs cursor-pointer"
                onClick={() => {
                  dateInputRef.current?.showPicker?.() || dateInputRef.current?.focus();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    dateInputRef.current?.showPicker?.() || dateInputRef.current?.focus();
                  }
                }}
              >
                <Calendar className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-400 z-10 pointer-events-none" />
                <Input
                  ref={(el) => { dateInputRef.current = el; }}
                  id="quoteValidUntil"
                  type="date"
                  value={quoteValidUntil}
                  onChange={(e) => {
                    setQuoteValidUntil(e.target.value);
                    if (quoteValidUntilError) {
                      setQuoteValidUntilError(undefined);
                    }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    // Try to open native date picker
                    if (dateInputRef.current && 'showPicker' in dateInputRef.current) {
                      (dateInputRef.current as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
                    }
                  }}
                  className={`pl-8 h-8 sm:h-9 text-xs sm:text-sm border focus:border-primary focus:ring-1 focus:ring-primary/20 cursor-pointer ${
                    quoteValidUntilError ? "border-red-500" : "border-gray-200"
                  }`}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              {quoteValidUntilError && (
                <p className="text-[10px] sm:text-xs text-red-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {quoteValidUntilError}
                </p>
              )}
            </div>
          </div>

          {/* Country Grouped Devices with Quote Forms */}
          <CountryGroupedDevices
            request={request}
            devicesById={devicesById}
            showQuoteForm={true}
            countryQuotes={countryQuotes}
            countryErrors={countryErrors}
            onCountryQuoteChange={handleCountryQuoteChange}
            onCountryErrorsChange={handleCountryErrorsChange}
            deviceQuotes={deviceQuotes}
            deviceErrors={deviceErrors}
            onDeviceQuoteChange={handleDeviceQuoteChange}
            onDeviceErrorsChange={handleDeviceErrorsChange}
          />

          {/* Quote Notes - Full Width Above Total */}
          <div className="bg-white rounded-lg border shadow-sm p-3 sm:p-4">
            <Label htmlFor="quoteNotes" className="text-[11px] sm:text-xs font-medium text-gray-600">
              Quote Notes <span className="text-gray-400">(Optional)</span>
            </Label>
            <Textarea
              id="quoteNotes"
              value={quoteNotes}
              onChange={(e) => {
                setQuoteNotes(e.target.value);
                if (quoteNotesError) {
                  setQuoteNotesError(undefined);
                }
              }}
              placeholder="Add notes for this quote..."
              rows={3}
              className={`mt-1 w-full text-xs sm:text-sm resize-none border focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                quoteNotesError ? "border-red-500" : "border-gray-200"
              }`}
            />
            <div className="flex justify-between mt-1">
              {quoteNotesError && (
                <p className="text-[10px] sm:text-xs text-red-500">{quoteNotesError}</p>
              )}
              <span className="text-[9px] sm:text-[10px] text-gray-400 ml-auto">{quoteNotes.length}/1000</span>
            </div>
          </div>

          {/* Summary and Submit */}
          <div className="bg-white rounded-lg border shadow-sm p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-900">Total Quote</p>
                <p className="text-[10px] sm:text-xs text-gray-500">
                  {Object.keys(deviceQuotes).length} device(s)
                </p>
              </div>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-primary">
                ${totalQuotedPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-4 pt-3 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-8 sm:h-9 text-xs sm:text-sm"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !isFormComplete}
                className="flex-1 h-8 sm:h-9 text-xs sm:text-sm bg-primary hover:bg-primary/90 disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                    Sending...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Send Quote
                  </span>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
