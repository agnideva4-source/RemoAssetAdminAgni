export const DEFAULT_DELIVERY_TIME = "10-14 days";

export interface Country {
  code: string;
  name: string;
}

// Build country name to code mapping from API countries
function buildCountryNameMapping(countries: Country[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  
  for (const country of countries) {
    const normalizedName = country.name.toLowerCase();
    const code = country.code.toUpperCase();
    
    // Map country name to code
    mapping[normalizedName] = code;
    
    // Map common aliases
    if (normalizedName.includes("united states")) {
      mapping.usa = code;
      mapping.us = code;
    }
    if (normalizedName.includes("united kingdom")) {
      mapping.uk = code;
      mapping["great britain"] = code;
      mapping.britain = code;
    }
    if (normalizedName.includes("united arab emirates")) {
      mapping.uae = code;
      mapping.dubai = code;
    }
    if (normalizedName.includes("south korea")) {
      mapping.korea = code;
    }
    if (normalizedName.includes("south africa")) {
      mapping.southafrica = code;
    }
  }
  
  return mapping;
}

// Function to normalize country input (name or code) to country code
// Accepts any valid 2-letter ISO country code or country names from API
function normalizeCountry(
  countryInput: string,
  countryNameMapping: Record<string, string>
): string | null {
  if (!countryInput) return null;
  
  const trimmed = countryInput.trim();
  if (trimmed.length === 0) return null;
  
  const normalized = trimmed.toLowerCase();
  
  // Check if it's a known country name from API
  const codeFromName = countryNameMapping[normalized];
  if (codeFromName) {
    return codeFromName;
  }
  
  // Check if it's already a valid 2-letter country code (ISO 3166-1 alpha-2)
  // Accept any 2 uppercase letters as a valid country code
  const upperCode = trimmed.toUpperCase();
  if (upperCode.length === 2 && /^[A-Z]{2}$/.test(upperCode)) {
    return upperCode;
  }
  
  // If it's 2 letters but lowercase, convert to uppercase
  if (normalized.length === 2 && /^[a-z]{2}$/.test(normalized)) {
    return normalized.toUpperCase();
  }
  
  // Return the input as-is if it looks like a valid code (uppercase, 2-3 chars)
  // This allows flexibility for any country code format
  if (trimmed.length >= 2 && trimmed.length <= 3 && /^[A-Z]+$/.test(trimmed)) {
    return trimmed;
  }
  
  return null;
}

export interface CSVDeviceRow {
  name: string;
  brand: string;
  serialNumber: string;
  displaySize: string;
  ram: string;
  diskSpace: string;
  processor: string;
  hardwareType: string;
  price: string;
  country: string;
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
  rentalPlans?: ("3" | "6" | "12" | "24" | "32")[];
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

export function parseCSV(csvText: string, countries: Country[] = []): CSVDeviceRow[] {
  const normalizedText = csvText.trim();

  if (!normalizedText) {
    throw new Error("CSV file is empty");
  }

  // Build country name mapping from API countries
  const countryNameMapping = buildCountryNameMapping(countries);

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
  const serialNumberIndex = headers.findIndex(h => h === "serialnumber" || h === "serial");
  const displaySizeIndex = headers.findIndex(h => h === "displaysize" || h === "displaysize");
  const ramIndex = headers.indexOf("ram");
  const diskSpaceIndex = headers.findIndex(h => h === "diskspace" || h === "disk" || h === "storage");
  const processorIndex = headers.indexOf("processor");
  const priceIndex = headers.findIndex(h => h === "price" || h === "monthlyprice" || h === "monthly");
  const countryIndex = headers.indexOf("country");
  const rentalPlansIndex = headers.findIndex(h => h === "rentalplans" || h === "plans" || h === "plan");

  // Validate all required columns are present
  if (
    nameIndex === -1 ||
    brandIndex === -1 ||
    hardwareTypeIndex === -1 ||
    serialNumberIndex === -1 ||
    displaySizeIndex === -1 ||
    ramIndex === -1 ||
    diskSpaceIndex === -1 ||
    processorIndex === -1 ||
    priceIndex === -1 ||
    countryIndex === -1
  ) {
    throw new Error(
      "CSV is missing required columns. Required: Brand*, Device Name*, Hardware Type*, Serial Number*, Display Size*, Ram*, Disk Space*, Processor*, Monthly Price*, Country*"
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
    const serialNumber =
      serialNumberIndex >= 0 && serialNumberIndex < trimmedValues.length
        ? trimmedValues[serialNumberIndex]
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
    const rentalPlansInput =
      rentalPlansIndex >= 0 && rentalPlansIndex < trimmedValues.length
        ? trimmedValues[rentalPlansIndex]
        : "";

    // Validate all required fields are present
    if (!name || !brand || !hardwareType || !serialNumber || !displaySize || !ram || !diskSpace || !processor || !price || !countryInput) {
      const missingFields = [];
      if (!name) missingFields.push("name");
      if (!brand) missingFields.push("brand");
      if (!hardwareType) missingFields.push("hardwareType");
      if (!serialNumber) missingFields.push("serialNumber");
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
      const countryCode = normalizeCountry(countryInputItem, countryNameMapping);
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
        reason: `Invalid country(ies): "${invalidCountries.join(", ")}". Please use valid 2-letter country codes (e.g., IN, US, AU, GB) or country names (e.g., India, USA, Australia).`,
      });
      continue;
    }

    if (normalizedCountries.length === 0) {
      skippedRows.push({
        row: i + 1,
        reason: `No valid countries found. Please use valid 2-letter country codes (e.g., IN, US, AU, GB) or country names (e.g., India, USA, Australia).`,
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

    // Parse rental plans (comma-separated values: 6,12,24,32)
    let rentalPlans: ("3" | "6" | "12" | "24" | "32")[] | undefined;
    if (rentalPlansInput?.trim()) {
      const planValues = rentalPlansInput
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
      const validPlans = planValues.filter((p) =>
        ["3", "6", "12", "24", "32"].includes(p)
      ) as ("3" | "6" | "12" | "24" | "32")[];
      if (validPlans.length > 0) {
        rentalPlans = validPlans;
      }
    }

    const device: CSVDeviceRow = {
      name,
      brand,
      hardwareType,
      serialNumber,
      displaySize,
      ram,
      diskSpace,
      processor,
      price,
      country: primaryCountry,
      devicesAvailableIn,
      deliveryCountries,
      rentalPlans,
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
