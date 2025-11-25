// Allowed countries for rental devices
export const ALLOWED_COUNTRIES = ["IN", "ES", "SG", "AE", "US", "CA"] as const;
export type AllowedCountry = (typeof ALLOWED_COUNTRIES)[number];

// Default delivery time for all allowed countries
export const DEFAULT_DELIVERY_TIME = "10-14 days";

export interface CSVDeviceRow {
  name: string;
  brand: string;
  displaySize?: string;
  ram?: string;
  diskSpace?: string;
  processor?: string;
  hardwareType: string;
  platform: string;
  companyName: string;
  country?: string; // Country code (IN, ES, SG, AE, US, CA)
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
}

/**
 * Parses a CSV string and converts it to an array of device objects
 * @param csvText - The CSV file content as a string
 * @returns Array of device objects
 */
export function parseCSV(csvText: string): CSVDeviceRow[] {
  // Normalize line endings and trim
  const normalizedText = csvText
    .replace(/\r\n/g, "\n") // Convert CRLF to LF
    .replace(/\r/g, "\n") // Convert CR to LF
    .trim();

  if (!normalizedText) {
    throw new Error("CSV file is empty");
  }

  const lines = normalizedText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error(
      "CSV file must contain at least a header row and one data row"
    );
  }

  // Parse header with proper CSV parsing
  const headerLine = parseCSVLine(lines[0]);
  const headers = headerLine.map((h) => h.trim().toLowerCase());

  // Find required column indices
  const nameIndex = headers.indexOf("name");
  const brandIndex = headers.indexOf("brand");
  const hardwareTypeIndex = headers.indexOf("hardwaretype");
  const platformIndex = headers.indexOf("platform");
  const companyNameIndex = headers.indexOf("companyname");
  const countryIndex = headers.indexOf("country");
  const deliveryCountriesIndex = headers.indexOf("deliverycountries"); // Legacy support

  // Optional columns
  const displaySizeIndex = headers.indexOf("displaysize");
  const ramIndex = headers.indexOf("ram");
  const diskSpaceIndex = headers.indexOf("diskspace");
  const processorIndex = headers.indexOf("processor");

  // Validate required columns
  if (
    nameIndex === -1 ||
    brandIndex === -1 ||
    hardwareTypeIndex === -1 ||
    platformIndex === -1 ||
    companyNameIndex === -1
  ) {
    throw new Error(
      "CSV is missing required columns. Required: name, brand, hardwareType, platform, companyName"
    );
  }

  // Parse data rows
  const devices: CSVDeviceRow[] = [];
  const skippedRows: Array<{ row: number; reason: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.trim()) {
      skippedRows.push({ row: i + 1, reason: "Empty line" });
      continue;
    }

    // Handle CSV parsing with quoted fields
    let values: string[];
    try {
      values = parseCSVLine(line);
    } catch (error) {
      skippedRows.push({
        row: i + 1,
        reason: `Parse error: ${
          error instanceof Error ? error.message : "Unknown"
        }`,
      });
      continue;
    }

    // Normalize values length - pad with empty strings if needed
    while (values.length < headers.length) {
      values.push("");
    }

    // Trim all values but preserve empty strings for validation
    const trimmedValues = values.map((v) => v.trim());

    // Get values safely with fallback
    const name =
      nameIndex >= 0 && nameIndex < trimmedValues.length
        ? trimmedValues[nameIndex]
        : "";
    const brand =
      brandIndex >= 0 && brandIndex < trimmedValues.length
        ? trimmedValues[brandIndex]
        : "";
    const hardwareType =
      hardwareTypeIndex >= 0 && hardwareTypeIndex < trimmedValues.length
        ? trimmedValues[hardwareTypeIndex]
        : "";
    const platform =
      platformIndex >= 0 && platformIndex < trimmedValues.length
        ? trimmedValues[platformIndex]
        : "";
    const companyName =
      companyNameIndex >= 0 && companyNameIndex < trimmedValues.length
        ? trimmedValues[companyNameIndex]
        : "";
    const country =
      countryIndex >= 0 && countryIndex < trimmedValues.length
        ? trimmedValues[countryIndex].toUpperCase().trim()
        : "";

    // Skip rows with missing required fields
    if (!name || !brand || !hardwareType || !platform || !companyName) {
      const missingFields = [];
      if (!name) missingFields.push("name");
      if (!brand) missingFields.push("brand");
      if (!hardwareType) missingFields.push("hardwareType");
      if (!platform) missingFields.push("platform");
      if (!companyName) missingFields.push("companyName");
      skippedRows.push({
        row: i + 1,
        reason: `Missing required fields: ${missingFields.join(", ")}`,
      });
      continue;
    }

    // Validate country if provided
    if (country && !ALLOWED_COUNTRIES.includes(country as AllowedCountry)) {
      skippedRows.push({
        row: i + 1,
        reason: `Invalid country code: ${country}. Allowed countries: ${ALLOWED_COUNTRIES.join(
          ", "
        )}`,
      });
      continue;
    }

    // Parse delivery countries from country field (new format) or legacy deliveryCountries field
    let deliveryCountries:
      | Array<{ country: string; estimatedDays: string }>
      | undefined;

    if (country) {
      // New format: single country field, set default delivery time
      deliveryCountries = [
        {
          country,
          estimatedDays: DEFAULT_DELIVERY_TIME,
        },
      ];
    } else if (
      deliveryCountriesIndex !== -1 &&
      deliveryCountriesIndex < trimmedValues.length &&
      trimmedValues[deliveryCountriesIndex]
    ) {
      // Legacy format: parse deliveryCountries string
      const countriesStr = trimmedValues[deliveryCountriesIndex];
      if (countriesStr) {
        deliveryCountries = parseDeliveryCountries(countriesStr);
        // Validate all countries in legacy format are allowed
        const invalidCountries = deliveryCountries.filter(
          (dc) =>
            !ALLOWED_COUNTRIES.includes(
              dc.country.toUpperCase() as AllowedCountry
            )
        );
        if (invalidCountries.length > 0) {
          skippedRows.push({
            row: i + 1,
            reason: `Invalid country codes: ${invalidCountries
              .map((c) => c.country)
              .join(", ")}. Allowed countries: ${ALLOWED_COUNTRIES.join(", ")}`,
          });
          continue;
        }
        // Set default delivery time for all countries
        deliveryCountries = deliveryCountries.map((dc) => ({
          country: dc.country.toUpperCase(),
          estimatedDays: DEFAULT_DELIVERY_TIME,
        }));
      }
    } else {
      // No country specified - set default to first allowed country (India)
      deliveryCountries = [
        {
          country: ALLOWED_COUNTRIES[0], // Default to IN (India)
          estimatedDays: DEFAULT_DELIVERY_TIME,
        },
      ];
    }

    const device: CSVDeviceRow = {
      name,
      brand,
      hardwareType,
      platform,
      companyName,
      country: country || deliveryCountries?.[0]?.country,
      deliveryCountries,
    };

    // Add optional fields if present
    if (
      displaySizeIndex >= 0 &&
      displaySizeIndex < trimmedValues.length &&
      trimmedValues[displaySizeIndex]
    ) {
      device.displaySize = trimmedValues[displaySizeIndex];
    }
    if (
      ramIndex >= 0 &&
      ramIndex < trimmedValues.length &&
      trimmedValues[ramIndex]
    ) {
      device.ram = trimmedValues[ramIndex];
    }
    if (
      diskSpaceIndex >= 0 &&
      diskSpaceIndex < trimmedValues.length &&
      trimmedValues[diskSpaceIndex]
    ) {
      device.diskSpace = trimmedValues[diskSpaceIndex];
    }
    if (
      processorIndex >= 0 &&
      processorIndex < trimmedValues.length &&
      trimmedValues[processorIndex]
    ) {
      device.processor = trimmedValues[processorIndex];
    }

    devices.push(device);
  }

  if (devices.length === 0) {
    const skippedReasons = skippedRows
      .map((s) => `Row ${s.row}: ${s.reason}`)
      .join("; ");
    throw new Error(
      `No valid device rows found in CSV. ${
        skippedRows.length > 0
          ? `Skipped rows: ${skippedReasons}`
          : "Please check that all required fields are filled."
      }`
    );
  }

  return devices;
}

/**
 * Parses a CSV line handling quoted fields
 * Handles:
 * - Quoted fields: "value,with,commas"
 * - Escaped quotes: "value""with""quotes"
 * - Unquoted fields with quotes: MacBook Pro 16"
 */
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;
  let i = 0;

  while (i < line.length) {
    const char = line[i];
    const nextChar = i + 1 < line.length ? line[i + 1] : null;
    const prevChar = i > 0 ? line[i - 1] : null;

    if (char === '"') {
      if (inQuotes) {
        // We're inside quotes
        if (nextChar === '"') {
          // Escaped quote (double quote) - add one quote to value
          current += '"';
          i += 2; // Skip both quotes
        } else if (
          nextChar === "," ||
          nextChar === null ||
          nextChar === "\n" ||
          nextChar === "\r"
        ) {
          // End of quoted field
          inQuotes = false;
          i++; // Skip the closing quote
        } else {
          // Quote followed by non-comma - might be end of field or error, treat as end
          inQuotes = false;
          i++; // Skip the quote
        }
      } else {
        // We're not inside quotes
        if (prevChar === null || prevChar === ",") {
          // Start of quoted field
          inQuotes = true;
          i++; // Skip the opening quote
        } else {
          // Quote in middle of unquoted field (like " in device name)
          current += char;
          i++;
        }
      }
    } else if (char === "," && !inQuotes) {
      // End of field (comma outside quotes)
      values.push(current);
      current = "";
      i++;
    } else {
      // Regular character
      current += char;
      i++;
    }
  }

  // Add the last field
  values.push(current);

  return values;
}

/**
 * Parses delivery countries string format: "IN:2-3 days,US:2-3 days"
 */
function parseDeliveryCountries(
  countriesStr: string
): Array<{ country: string; estimatedDays: string }> {
  const countries: Array<{ country: string; estimatedDays: string }> = [];
  const pairs = countriesStr.split(",");

  for (const pair of pairs) {
    const trimmed = pair.trim();
    if (!trimmed) continue;

    const colonIndex = trimmed.indexOf(":");
    if (colonIndex === -1) continue;

    const country = trimmed.substring(0, colonIndex).trim();
    const estimatedDays = trimmed.substring(colonIndex + 1).trim();

    if (country && estimatedDays) {
      countries.push({ country, estimatedDays });
    }
  }

  return countries;
}
