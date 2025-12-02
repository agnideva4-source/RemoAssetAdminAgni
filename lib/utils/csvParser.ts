export const ALLOWED_COUNTRIES = ["IN", "ES", "SG", "AE", "US", "CA"] as const;
export type AllowedCountry = (typeof ALLOWED_COUNTRIES)[number];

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
  price?: string;
  country?: string;
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
}

export function parseCSV(csvText: string): CSVDeviceRow[] {
  const normalizedText = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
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

  const headerLine = parseCSVLine(lines[0]);
  const headers = headerLine.map((h) => h.trim().toLowerCase());

  const nameIndex = headers.indexOf("name");
  const brandIndex = headers.indexOf("brand");
  const hardwareTypeIndex = headers.indexOf("hardwaretype");
  const platformIndex = headers.indexOf("platform");
  const companyNameIndex = headers.indexOf("companyname");
  const countryIndex = headers.indexOf("country");
  const deliveryCountriesIndex = headers.indexOf("deliverycountries");

  const displaySizeIndex = headers.indexOf("displaysize");
  const ramIndex = headers.indexOf("ram");
  const diskSpaceIndex = headers.indexOf("diskspace");
  const processorIndex = headers.indexOf("processor");
  const priceIndex = headers.indexOf("price");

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

  const devices: CSVDeviceRow[] = [];
  const skippedRows: Array<{ row: number; reason: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.trim()) {
      skippedRows.push({ row: i + 1, reason: "Empty line" });
      continue;
    }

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

    while (values.length < headers.length) {
      values.push("");
    }

    const trimmedValues = values.map((v) => v.trim());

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

    if (country && !ALLOWED_COUNTRIES.includes(country as AllowedCountry)) {
      skippedRows.push({
        row: i + 1,
        reason: `Invalid country code: ${country}. Allowed countries: ${ALLOWED_COUNTRIES.join(
          ", "
        )}`,
      });
      continue;
    }

    let deliveryCountries:
      | Array<{ country: string; estimatedDays: string }>
      | undefined;

    if (country) {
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
      const countriesStr = trimmedValues[deliveryCountriesIndex];
      if (countriesStr) {
        deliveryCountries = parseDeliveryCountries(countriesStr);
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
        deliveryCountries = deliveryCountries.map((dc) => ({
          country: dc.country.toUpperCase(),
          estimatedDays: DEFAULT_DELIVERY_TIME,
        }));
      }
    } else {
      deliveryCountries = [
        {
          country: ALLOWED_COUNTRIES[0],
          estimatedDays: DEFAULT_DELIVERY_TIME,
        },
      ];
    }

    // Extract unique country codes for devicesAvailableIn
    const devicesAvailableIn: string[] = [];
    if (country) {
      devicesAvailableIn.push(country);
    } else if (deliveryCountries && deliveryCountries.length > 0) {
      deliveryCountries.forEach((dc) => {
        if (!devicesAvailableIn.includes(dc.country.toUpperCase())) {
          devicesAvailableIn.push(dc.country.toUpperCase());
        }
      });
    }

    const device: CSVDeviceRow = {
      name,
      brand,
      hardwareType,
      platform,
      companyName,
      country: country || deliveryCountries?.[0]?.country,
      devicesAvailableIn: devicesAvailableIn.length > 0 ? devicesAvailableIn : undefined,
      deliveryCountries,
    };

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
    if (
      priceIndex >= 0 &&
      priceIndex < trimmedValues.length &&
      trimmedValues[priceIndex]
    ) {
      device.price = trimmedValues[priceIndex];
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
        if (nextChar === '"') {
          current += '"';
          i += 2;
        } else if (
          nextChar === "," ||
          nextChar === null ||
          nextChar === "\n" ||
          nextChar === "\r"
        ) {
          inQuotes = false;
          i++;
        } else {
          inQuotes = false;
          i++;
        }
      } else {
        if (prevChar === null || prevChar === ",") {
          inQuotes = true;
          i++;
        } else {
          current += char;
          i++;
        }
      }
    } else if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
      i++;
    } else {
      current += char;
      i++;
    }
  }

  values.push(current);

  return values;
}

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
