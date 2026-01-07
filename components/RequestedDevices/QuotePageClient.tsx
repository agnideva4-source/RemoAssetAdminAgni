"use client";

import { Button } from "@/components/ui/button";
import { useDevices } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import { useSendQuote } from "@/lib/hooks/useDeviceRequests";
import type { DeviceRequestWithUser, CountryQuote } from "@/lib/interface/device-requests";
import { ArrowLeft, DollarSign, CheckCircle, Loader2, Calendar, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState, useMemo, useCallback, useEffect, useRef, type FormEvent } from "react";
import { RequestOverview } from "./RequestOverview";
import { CountryGroupedDevices } from "./CountryGroupedDevices";
import type {
  CountryQuoteData,
  CountryQuoteErrors,
  VendorAddressData,
} from "./CountryQuoteForm";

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

export default function QuotePageClient({ request }: QuotePageClientProps) {
  const router = useRouter();
  const { data: allDevices } = useDevices();
  const { data: countries = [] } = useCountries();
  const sendQuote = useSendQuote();

  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  // Create country map for name lookup
  const countryMap = useMemo(() => {
    const map = new Map<string, string>();
    countries.forEach((country) => {
      map.set(country.code.toUpperCase(), country.name);
    });
    return map;
  }, [countries]);

  // Get country groups from request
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

    // Process custom device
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

    // Process selected devices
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

  // State for per-country quotes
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

  // Single quote validity date for the entire quote
  const [quoteValidUntil, setQuoteValidUntil] = useState("");
  const [quoteValidUntilError, setQuoteValidUntilError] = useState<string | undefined>();
  const dateInputRef = { current: null as HTMLInputElement | null };

  // Track previous countryGroups keys to avoid unnecessary updates
  const prevCountryGroupKeysRef = useRef<string>("");

  // Update quotes when country groups change (e.g., after countries load)
  useEffect(() => {
    // Create a stable key based on countryGroups content
    const currentKeys = countryGroups.map(([key]) => key).sort().join(",");
    
    // Skip if keys haven't changed
    if (prevCountryGroupKeysRef.current === currentKeys) {
      return;
    }
    prevCountryGroupKeysRef.current = currentKeys;

    setCountryQuotes((prev) => {
      const updated: Record<string, CountryQuoteData> = {};
      countryGroups.forEach(([key, group]) => {
        if (prev[key]) {
          // Preserve existing data but update country name if changed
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
  }, [countryGroups]);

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

  // Build full address string from address data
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

  // Check if vendor address is complete
  const isVendorAddressComplete = useCallback((addressData: VendorAddressData): boolean => {
    return (
      addressData.country.trim() !== "" &&
      addressData.pincodeZip.trim() !== "" &&
      addressData.street.trim() !== "" &&
      addressData.stateProvince.trim() !== "" &&
      addressData.addressLine1.trim() !== ""
    );
  }, []);

  // Validate all country quotes
  const validateAllQuotes = (): boolean => {
    let isValid = true;
    const newErrors: Record<string, CountryQuoteErrors> = {};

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

    Object.entries(countryQuotes).forEach(([key, quote]) => {
      const errors: CountryQuoteErrors = {};

      const price = parseFloat(quote.quotedPrice);
      if (!quote.quotedPrice.trim()) {
        errors.price = "Price is required";
        isValid = false;
      } else if (Number.isNaN(price) || price <= 0) {
        errors.price = "Please enter a valid price greater than 0";
        isValid = false;
      } else if (price > 1000000) {
        errors.price = "Price seems too high. Please verify.";
        isValid = false;
      }

      if (quote.quoteNotes.length > 1000) {
        errors.notes = "Notes must be less than 1000 characters";
        isValid = false;
      }

      if (quote.vatPercentage.trim()) {
        const vat = parseFloat(quote.vatPercentage);
        if (Number.isNaN(vat) || vat < 0 || vat > 100) {
          errors.vat = "VAT must be between 0 and 100";
          isValid = false;
        }
      }

      if (quote.shippingRequired && !quote.vendorName.trim()) {
        errors.vendorName = "Vendor name is required";
        isValid = false;
      }

      if (quote.shippingRequired && !isVendorAddressComplete(quote.vendorAddressData)) {
        errors.vendorAddress = "Please fill all required address fields";
        isValid = false;
      }

      newErrors[key] = errors;
    });

    setCountryErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateAllQuotes()) {
      return;
    }

    // Convert country quotes to the format expected by the API
    const quoteValidUntilISO = quoteValidUntil ? new Date(quoteValidUntil).toISOString() : undefined;
    
    const countryQuotesArray: CountryQuote[] = Object.entries(countryQuotes).map(
      ([_key, quote]) => {
        const price = parseFloat(quote.quotedPrice);
        const vat = quote.vatPercentage.trim() ? parseFloat(quote.vatPercentage) : 0;
        const fullAddress = quote.shippingRequired
          ? buildFullAddress(quote.vendorAddressData, quote.vendorName)
          : "free shipping";

        return {
          country: quote.country,
          countryName: quote.countryName,
          deliveryDate: quote.deliveryDate,
          quotedPrice: price,
          vatPercentage: vat,
          quoteValidUntil: quoteValidUntilISO, // Use single validity date for all
          quoteNotes: quote.quoteNotes.trim() || undefined,
          shippingRequired: quote.shippingRequired,
          shippingAddress: fullAddress,
          vendorName:
            quote.shippingRequired && quote.vendorName.trim()
              ? quote.vendorName.trim()
              : undefined,
        };
      }
    );

    // Calculate total price (sum of all country quotes)
    const totalPrice = countryQuotesArray.reduce((sum, q) => sum + q.quotedPrice, 0);

    try {
      await sendQuote.mutateAsync({
        requestId: request.id,
        quotedPrice: totalPrice,
        quoteValidUntil: quoteValidUntilISO,
        quoteNotes:
          countryQuotesArray.length > 1
            ? `Multi-country quote with ${countryQuotesArray.length} locations`
            : countryQuotesArray[0]?.quoteNotes,
        vatPercentage: 0, // Individual VAT is stored per country
        country: request.country || request.employeeCountry || undefined,
        shippingAddress:
          countryQuotesArray.length > 1
            ? "Multiple shipping addresses - see country details"
            : countryQuotesArray[0]?.shippingAddress,
        vendorName:
          countryQuotesArray.length > 1
            ? "Multiple vendors - see country details"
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

  // Check if all required fields are filled
  const isFormComplete = useMemo(() => {
    if (!quoteValidUntil.trim()) {
      return false;
    }
    return Object.values(countryQuotes).every((quote) => {
      if (!quote.quotedPrice.trim()) {
        return false;
      }
      if (quote.shippingRequired) {
        if (!quote.vendorName.trim() || !isVendorAddressComplete(quote.vendorAddressData)) {
          return false;
        }
      }
      return true;
    });
  }, [countryQuotes, quoteValidUntil, isVendorAddressComplete]);

  // Calculate total quoted price
  const totalQuotedPrice = useMemo(() => {
    return Object.values(countryQuotes).reduce((sum, quote) => {
      const price = parseFloat(quote.quotedPrice) || 0;
      return sum + price;
    }, 0);
  }, [countryQuotes]);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header with Back Button */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="mb-6 hover:bg-gray-100 transition-colors"
            disabled={isLoading}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Requests
          </Button>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-linear-to-br from-primary/20 to-primary/10 border border-primary/30 shadow-sm">
              <DollarSign className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">
                Create Quote
              </h1>
              <p className="text-base text-muted-foreground">
                Provide pricing for each delivery location
              </p>
            </div>
          </div>
        </div>

        {/* Request Overview - only shows summary info, not device list */}
        <RequestOverview request={request} devicesById={devicesById} hideDeviceList={true} />

        {/* Quote Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* Quote Validity Card - At the top */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Quote Validity</h3>
                <p className="text-sm text-muted-foreground">
                  Set the expiration date for this quote
                </p>
              </div>
            </div>

            <div className="max-w-sm">
              <Label
                htmlFor="quoteValidUntil"
                className="text-sm font-semibold text-gray-700"
              >
                Quote Valid Until <span className="text-red-500">*</span>
              </Label>
              <div className="relative mt-1.5">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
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
                  className={`pl-10 h-11 border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${
                    quoteValidUntilError
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-gray-200"
                  }`}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              {quoteValidUntilError && (
                <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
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
          />

          {/* Total and Submit Section */}
          <div className="mt-8 bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Quote Summary</h3>
                <p className="text-sm text-muted-foreground">
                  Total for {Object.keys(countryQuotes).length} delivery location(s)
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Total Quote Price</p>
                <p className="text-3xl font-bold text-primary">
                  ${totalQuotedPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-12 text-base font-semibold hover:bg-gray-50 transition-all duration-200 border-2"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !isFormComplete}
                className="flex-1 h-12 text-base font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Sending Quote...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    <span>Send Quote</span>
                  </div>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
