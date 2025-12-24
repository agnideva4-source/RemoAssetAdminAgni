interface PincodeResponse {
  Status: string;
  PostOffice: Array<{
    Name: string;
    Description: string | null;
    BranchType: string;
    DeliveryStatus: string;
    Circle: string;
    District: string;
    Division: string;
    Region: string;
    Block: string;
    State: string;
    Country: string;
    Pincode: string;
  }>;
}

export interface PincodeAddress {
  pincode: string;
  state: string;
  district: string;
  city: string;
  country: string;
  area?: string;
  street?: string;
}

export async function getAddressByPincode(
  pincode: string
): Promise<PincodeAddress | null> {
  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pincode}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PincodeResponse[] = await response.json();

    if (data[0]?.Status === "Success" && data[0]?.PostOffice?.length > 0) {
      const office = data[0].PostOffice[0];

      const blockValue = office.Block && office.Block !== "NA" ? office.Block : "";
      
      return {
        pincode: office.Pincode,
        state: office.State,
        district: office.District,
        city: office.District,
        country: office.Country,
        area: office.Name,
        street: blockValue || office.Name,
      };
    }

    return null;
  } catch (error) {
    console.error("Error fetching pincode data:", error);
    return null;
  }
}

function getCountryCode(countryName: string): string {
  const countryMap: Record<string, string> = {
    "United States": "us",
    "United Kingdom": "gb",
    Canada: "ca",
    Australia: "au",
    Germany: "de",
    France: "fr",
    India: "in",
    Japan: "jp",
    China: "cn",
    Brazil: "br",
    Mexico: "mx",
    Spain: "es",
    Italy: "it",
    Netherlands: "nl",
    Singapore: "sg",
    "South Korea": "kr",
    "New Zealand": "nz",
    Ireland: "ie",
    Switzerland: "ch",
    Belgium: "be",
    Sweden: "se",
    Norway: "no",
    Denmark: "dk",
    Finland: "fi",
    Austria: "at",
    Poland: "pl",
    Portugal: "pt",
    "South Africa": "za",
    "United Arab Emirates": "ae",
    "Saudi Arabia": "sa",
    Israel: "il",
    Russia: "ru",
    Indonesia: "id",
    Malaysia: "my",
    Thailand: "th",
    Philippines: "ph",
    Vietnam: "vn",
    Argentina: "ar",
    Chile: "cl",
    Colombia: "co",
    Peru: "pe",
    Turkey: "tr",
    Greece: "gr",
    "Czech Republic": "cz",
    Czechia: "cz",
    Romania: "ro",
    Hungary: "hu",
    Ukraine: "ua",
    Egypt: "eg",
    Nigeria: "ng",
    Kenya: "ke",
    Pakistan: "pk",
    Bangladesh: "bd",
    "Sri Lanka": "lk",
    Nepal: "np",
    Taiwan: "tw",
    "Hong Kong": "hk",
  };

  if (countryMap[countryName]) {
    return countryMap[countryName];
  }

  const lowerName = countryName.toLowerCase();
  for (const [key, value] of Object.entries(countryMap)) {
    if (key.toLowerCase() === lowerName) {
      return value;
    }
  }

  return countryName.substring(0, 2).toLowerCase();
}

export async function getAddressByPincodeAndCountry(
  pincode: string,
  country: string
): Promise<PincodeAddress | null> {
  try {
    // For India, use the specialized Indian pincode API
    if (country.toLowerCase() === "india") {
      return getAddressByPincode(pincode);
    }

    // For other countries, use OpenStreetMap Nominatim geocoding API
    getCountryCode(country);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(
        pincode
      )}&country=${encodeURIComponent(
        country
      )}&format=json&addressdetails=1&limit=1`,
      {
        headers: {
          "User-Agent": "RemoAsset/1.0 (contact@remoasset.com)",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.length > 0) {
      const result = data[0];
      const addressComponents = result.address || {};

      return {
        pincode: pincode,
        state: addressComponents.state || result.state || "",
        district:
          addressComponents.county ||
          addressComponents.state_district ||
          result.county ||
          "",
        city:
          addressComponents.city ||
          addressComponents.town ||
          addressComponents.village ||
          result.city ||
          result.town ||
          result.village ||
          "",
        country: addressComponents.country || result.country || country,
        area:
          addressComponents.suburb ||
          addressComponents.neighbourhood ||
          addressComponents.hamlet ||
          "",
        street: result.display_name || "",
      };
    }

    return null;
  } catch (error) {
    console.error("Error fetching address by pincode and country:", error);
    return null;
  }
}

