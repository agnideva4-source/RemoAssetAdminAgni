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

interface ApiError {
  response?: {
    status?: number;
  };
  status?: number;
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
        const response = await apiClient.get<CountriesResponse>(
          "/settings/countries"
        );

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
        // Handle 404 and other errors gracefully - fall back to public API
        const apiError = error as ApiError;
        const statusCode = apiError?.response?.status || apiError?.status;
        if (statusCode === 404) {
          console.log("Countries endpoint not found, using REST Countries API");
        } else {
          console.error("Error fetching countries from backend:", error);
        }
        // Continue to fallback API below
      }

      // Fallback to REST Countries API
      try {
        const publicApiResponse = await fetch(
          "https://restcountries.com/v3.1/all?fields=name,cca2"
        );

        if (!publicApiResponse.ok) {
          throw new Error(`REST Countries API returned ${publicApiResponse.status}`);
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
      } catch (fallbackError) {
        console.error("Error fetching countries from REST Countries API:", fallbackError);
        // Return empty array - component will handle dynamically with static mapping
        return [];
      }
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours - countries don't change often
    retry: (failureCount, error) => {
      // Don't retry on 404 errors (endpoint doesn't exist)
      const apiError = error as ApiError;
      const statusCode = apiError?.response?.status || apiError?.status;
      if (statusCode === 404) {
        return false;
      }
      // Don't retry on auth errors
      if (statusCode === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
