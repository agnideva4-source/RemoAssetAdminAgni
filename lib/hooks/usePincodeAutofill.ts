import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { getAddressByPincodeAndCountry } from "@/lib/api/pincode";

export function usePincodeCountryAutofill() {
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("");
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(
    null
  );

  const {
    data: addressData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["pincode-country", pincode, country],
    queryFn: () => getAddressByPincodeAndCountry(pincode, country),
    enabled: pincode.length >= 3 && country.length > 0,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: 1,
  });

  const handlePincodeChange = useCallback(
    (value: string) => {
      setPincode(value);

      // Clear previous timer
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      // Set new timer to refetch after 500ms of no typing
      const timer = setTimeout(() => {
        if (value.length >= 3 && country.length > 0) {
          refetch();
        }
      }, 500);

      setDebounceTimer(timer);
    },
    [debounceTimer, refetch, country]
  );

  const handleCountryChange = useCallback(
    (value: string) => {
      setCountry(value);

      // If we have both country and pincode, refetch immediately
      if (value && pincode.length >= 3) {
        // Clear previous timer
        if (debounceTimer) {
          clearTimeout(debounceTimer);
        }
        refetch();
      }
    },
    [pincode, debounceTimer, refetch]
  );

  const autofillAddress = useCallback(
    (setValue: (field: string, value: string) => void) => {
      if (addressData) {
        // Autofill Street if available
        if (addressData.street) {
          setValue("street", addressData.street);
        }

        // Autofill State/Province
        if (addressData.state) {
          setValue("stateProvince", addressData.state);
        }

        // Clear the debounce timer after autofill
        if (debounceTimer) {
          clearTimeout(debounceTimer);
          setDebounceTimer(null);
        }
      }
    },
    [addressData, debounceTimer]
  );

  return {
    pincode,
    country,
    addressData,
    isLoading,
    error,
    handlePincodeChange,
    handleCountryChange,
    autofillAddress,
  };
}

