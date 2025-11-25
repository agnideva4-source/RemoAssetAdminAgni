import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export interface Country {
  code: string;
  name: string;
}

interface CountriesResponse {
  success?: boolean;
  data?: Country[];
  message?: string;
}

// Query keys for consistent caching
export const countryKeys = {
  all: ["countries"] as const,
  lists: () => [...countryKeys.all, "list"] as const,
};

// Hook to fetch countries from API
export function useCountries() {
  return useQuery({
    queryKey: countryKeys.lists(),
    queryFn: async (): Promise<Country[]> => {
      try {
        // First try to fetch from backend API
        const response = await apiClient.get<CountriesResponse>("/settings/countries");
        
        if (response.data.success !== false) {
          // API returns array directly or wrapped in data property
          const countries = Array.isArray(response.data)
            ? response.data
            : response.data.data || [];
          
          if (countries.length > 0) {
            return countries;
          }
        }
      } catch (error) {
        // If backend endpoint doesn't exist, fall back to public API
        console.warn("Backend countries endpoint not available, using public API");
      }

      // Fallback to REST Countries API
      const publicApiResponse = await fetch(
        "https://restcountries.com/v3.1/all?fields=name,cca2"
      );

      if (!publicApiResponse.ok) {
        throw new Error("Failed to fetch countries");
      }

      const publicApiData = await publicApiResponse.json();
      
      // Transform REST Countries API response to our format
      const countries: Country[] = publicApiData
        .map((country: { name: { common: string }; cca2: string }) => ({
          code: country.cca2,
          name: country.name.common,
        }))
        .sort((a: Country, b: Country) => a.name.localeCompare(b.name));

      return countries;
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours - countries don't change often
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

