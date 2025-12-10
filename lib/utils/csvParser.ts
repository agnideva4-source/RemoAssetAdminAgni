export const ALLOWED_COUNTRIES = ["IN", "ES", "SG", "AE", "US", "CA"] as const;
export type AllowedCountry = (typeof ALLOWED_COUNTRIES)[number];

export const DEFAULT_DELIVERY_TIME = "10-14 days";

// Country name to code mapping
const COUNTRY_NAME_TO_CODE: Record<string, string> = {
  india: "IN",
  spain: "ES",
  singapore: "SG",
  uae: "AE",
  dubai: "AE",
  "united arab emirates": "AE",
  usa: "US",
  "united states": "US",
  "united states of america": "US",
  canada: "CA",
};

// Function to normalize country input (name or code) to country code
function normalizeCountry(countryInput: string): string | null {
  if (!countryInput) return null;
  
  const normalized = countryInput.trim().toLowerCase();
  
  // Check if it's already a valid country code
  const upperCode = normalized.toUpperCase();
  if (ALLOWED_COUNTRIES.includes(upperCode as AllowedCountry)) {
    return upperCode;
  }
  
  // Check if it's a country name
  const code = COUNTRY_NAME_TO_CODE[normalized];
  if (code) {
    return code;
  }
  
  return null;
}

export interface CSVDeviceRow {
  name: string;
  brand: string;
  displaySize: string;
  ram: string;
  diskSpace: string;
  processor: string;
  hardwareType: string;
  price: string;
  country: string;
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
}

// Parse CSV handling quoted cells that may contain newlines
function parseCSVRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;
  let i = 0;

  while (i < csvText.length) {
    const char = csvText[i];
    const nextChar = i + 1 < csvText.length ? csvText[i + 1] : null;

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        currentCell += '"';
        i += 2;
      } else if (inQuotes && (nextChar === "," || nextChar === "\n" || nextChar === "\r" || nextChar === null)) {
        // End of quoted cell
        inQuotes = false;
        i++;
      } else if (!inQuotes && (i === 0 || csvText[i - 1] === "," || csvText[i - 1] === "\n" || csvText[i - 1] === "\r")) {
        // Start of quoted cell
        inQuotes = true;
        i++;
      } else {
        currentCell += char;
        i++;
      }
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentCell);
      currentCell = "";
      i++;
    } else if ((char === "\n" || (char === "\r" && nextChar !== "\n")) && !inQuotes) {
      currentRow.push(currentCell);
      if (currentRow.some(cell => cell.trim().length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
      i++;
      if (char === "\r" && nextChar === "\n") {
        i++; // Skip \n after \r
      }
    } else {
      currentCell += char;
      i++;
    }
  }

  // Add the last cell and row
  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    if (currentRow.some(cell => cell.trim().length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function parseCSV(csvText: string): CSVDeviceRow[] {
  const normalizedText = csvText.trim();

  if (!normalizedText) {
    throw new Error("CSV file is empty");
  }

  const rows = parseCSVRows(normalizedText);

  if (rows.length < 2) {
    throw new Error(
      "CSV file must contain at least a header row and one data row"
    );
  }

  // Check if first row is a comment row (first cell has content, rest are mostly empty)
  const firstRow = rows[0];
  const isCommentRow = firstRow.length > 0 && 
    firstRow[0].trim().length > 0 && 
    firstRow.slice(1).every(cell => cell.trim().length === 0) &&
    (firstRow[0].toLowerCase().includes("instruction") || 
     firstRow[0].toLowerCase().includes("template") ||
     firstRow[0].toLowerCase().includes("comment"));

  // Skip comment row if present
  const headerRowIndex = isCommentRow ? 1 : 0;
  const dataStartIndex = headerRowIndex + 1;

  if (rows.length <= headerRowIndex) {
    throw new Error("CSV file must contain at least a header row");
  }

  // Normalize headers: remove asterisks, convert to lowercase, handle spaces
  const normalizeHeader = (header: string): string => {
    return header
      .trim()
      .replace(/\*/g, "") // Remove asterisks
      .toLowerCase()
      .replace(/\s+/g, ""); // Remove spaces
  };

  const headers = rows[headerRowIndex].map((h) => normalizeHeader(h));

  // Required fields - check for both old and new header names
  const brandIndex = headers.indexOf("brand");
  const nameIndex = headers.findIndex(h => h === "name" || h === "devicename");
  const hardwareTypeIndex = headers.findIndex(h => h === "hardwaretype" || h === "hardware");
  const displaySizeIndex = headers.findIndex(h => h === "displaysize" || h === "displaysize");
  const ramIndex = headers.indexOf("ram");
  const diskSpaceIndex = headers.findIndex(h => h === "diskspace" || h === "disk" || h === "storage");
  const processorIndex = headers.indexOf("processor");
  const priceIndex = headers.findIndex(h => h === "price" || h === "monthlyprice" || h === "monthly");
  const countryIndex = headers.indexOf("country");

  // Validate all required columns are present
  if (
    nameIndex === -1 ||
    brandIndex === -1 ||
    hardwareTypeIndex === -1 ||
    displaySizeIndex === -1 ||
    ramIndex === -1 ||
    diskSpaceIndex === -1 ||
    processorIndex === -1 ||
    priceIndex === -1 ||
    countryIndex === -1
  ) {
    throw new Error(
      "CSV is missing required columns. Required: Brand*, Device Name*, Hardware Type*, Display Size*, Ram*, Disk Space*, Processor*, Monthly Price*, Country*"
    );
  }

  const devices: CSVDeviceRow[] = [];
  const skippedRows: Array<{ row: number; reason: string }> = [];

  for (let i = dataStartIndex; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) {
      skippedRows.push({ row: i + 1, reason: "Empty row" });
      continue;
    }

    // Pad row to match header length
    const values = [...row];
    while (values.length < headers.length) {
      values.push("");
    }

    const trimmedValues = values.map((v) => v.trim());

    // Extract required fields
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
    const displaySize =
      displaySizeIndex >= 0 && displaySizeIndex < trimmedValues.length
        ? trimmedValues[displaySizeIndex]
        : "";
    const ram =
      ramIndex >= 0 && ramIndex < trimmedValues.length
        ? trimmedValues[ramIndex]
        : "";
    const diskSpace =
      diskSpaceIndex >= 0 && diskSpaceIndex < trimmedValues.length
        ? trimmedValues[diskSpaceIndex]
        : "";
    const processor =
      processorIndex >= 0 && processorIndex < trimmedValues.length
        ? trimmedValues[processorIndex]
        : "";
    const price =
      priceIndex >= 0 && priceIndex < trimmedValues.length
        ? trimmedValues[priceIndex]
        : "";
    const countryInput =
      countryIndex >= 0 && countryIndex < trimmedValues.length
        ? trimmedValues[countryIndex]
        : "";

    // Validate all required fields are present
    if (!name || !brand || !hardwareType || !displaySize || !ram || !diskSpace || !processor || !price || !countryInput) {
      const missingFields = [];
      if (!name) missingFields.push("name");
      if (!brand) missingFields.push("brand");
      if (!hardwareType) missingFields.push("hardwareType");
      if (!displaySize) missingFields.push("displaySize");
      if (!ram) missingFields.push("ram");
      if (!diskSpace) missingFields.push("diskSpace");
      if (!processor) missingFields.push("processor");
      if (!price) missingFields.push("price");
      if (!countryInput) missingFields.push("country");
      skippedRows.push({
        row: i + 1,
        reason: `Missing required fields: ${missingFields.join(", ")}`,
      });
      continue;
    }

    // Handle multiple countries in a single cell (comma-separated)
    // Split by comma and trim each country
    const countryInputs = countryInput
      .split(",")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    if (countryInputs.length === 0) {
      skippedRows.push({
        row: i + 1,
        reason: `Invalid country: "${countryInput}". Please enter at least one country code or name.`,
      });
      continue;
    }

    // Normalize each country (accepts both country codes and country names)
    const normalizedCountries: string[] = [];
    const invalidCountries: string[] = [];

    for (const countryInputItem of countryInputs) {
      const countryCode = normalizeCountry(countryInputItem);
      if (countryCode) {
        // Avoid duplicates
        if (!normalizedCountries.includes(countryCode)) {
          normalizedCountries.push(countryCode);
        }
      } else {
        invalidCountries.push(countryInputItem);
      }
    }

    // If any country is invalid, skip the row
    if (invalidCountries.length > 0) {
      skippedRows.push({
        row: i + 1,
        reason: `Invalid country(ies): "${invalidCountries.join(", ")}". Allowed countries: ${ALLOWED_COUNTRIES.join(", ")} or country names like India, USA, etc.`,
      });
      continue;
    }

    if (normalizedCountries.length === 0) {
      skippedRows.push({
        row: i + 1,
        reason: `No valid countries found. Allowed countries: ${ALLOWED_COUNTRIES.join(", ")} or country names like India, USA, etc.`,
      });
      continue;
    }

    // Create delivery countries array for all countries
    const deliveryCountries: Array<{ country: string; estimatedDays: string }> =
      normalizedCountries.map((countryCode) => ({
        country: countryCode,
        estimatedDays: DEFAULT_DELIVERY_TIME,
      }));

    // Extract unique country codes for devicesAvailableIn
    const devicesAvailableIn: string[] = normalizedCountries;

    // Use first country as primary country for backward compatibility
    const primaryCountry = normalizedCountries[0];

    const device: CSVDeviceRow = {
      name,
      brand,
      hardwareType,
      displaySize,
      ram,
      diskSpace,
      processor,
      price,
      country: primaryCountry,
      devicesAvailableIn,
      deliveryCountries,
    };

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

function _parseCSVLine(line: string): string[] {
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

function _parseDeliveryCountries(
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
