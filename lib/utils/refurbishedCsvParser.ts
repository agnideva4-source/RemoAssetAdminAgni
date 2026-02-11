export const DEFAULT_DELIVERY_TIME = "10-14 days";

export interface Country {
  code: string;
  name: string;
}

/**
 * Build country name/code mapping from countries API (useCountries /settings/countries or REST Countries).
 * Adds common aliases so CSV can use "USA", "UK", "India", etc.
 */
function buildCountryNameMapping(countries: Country[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const country of countries) {
    const name = country.name.toLowerCase();
    const code = country.code.toUpperCase();
    mapping[name] = code;
    // Common aliases based on official name
    if (name.includes("united states")) {
      mapping.usa = code;
      mapping.us = code;
      mapping.america = code;
    }
    if (name.includes("united kingdom")) {
      mapping.uk = code;
      mapping["great britain"] = code;
      mapping.britain = code;
      mapping.england = code;
    }
    if (name.includes("united arab emirates")) {
      mapping.uae = code;
      mapping.emirates = code;
      mapping.dubai = code;
    }
    if (name.includes("south korea")) mapping.korea = code;
    if (name.includes("south africa")) mapping.southafrica = code;
    if (name.includes("new zealand")) mapping.nz = code;
    if (name.includes("netherlands")) {
      mapping.holland = code;
      mapping["the netherlands"] = code;
    }
  }
  return mapping;
}

/**
 * Normalize country input (name or code) to country code using API-derived mapping.
 */
function normalizeCountry(
  countryInput: string,
  countryNameMapping: Record<string, string>
): string | null {
  if (!countryInput) return null;
  const trimmed = countryInput.trim();
  if (trimmed.length === 0) return null;
  const normalized = trimmed.toLowerCase();
  const codeFromName = countryNameMapping[normalized];
  if (codeFromName) return codeFromName;
  const upperCode = trimmed.toUpperCase();
  if (upperCode.length === 2 && /^[A-Z]{2}$/.test(upperCode)) return upperCode;
  if (normalized.length === 2 && /^[a-z]{2}$/.test(normalized)) return normalized.toUpperCase();
  if (trimmed.length >= 2 && trimmed.length <= 3 && /^[A-Z]+$/.test(trimmed)) return trimmed;
  return null;
}

export interface CSVRefurbishedDeviceRow {
  name: string;
  brand: string;
  hardwareType: string;
  serialNumber: string;
  displaySize: string;
  ram: string;
  diskSpace: string;
  processor: string;
  country: string;
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
  price: string;
  totalQuantity: number;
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
        currentCell += '"';
        i += 2;
      } else if (inQuotes && (nextChar === "," || nextChar === "\n" || nextChar === "\r" || nextChar === null)) {
        inQuotes = false;
        i++;
      } else if (!inQuotes && (i === 0 || csvText[i - 1] === "," || csvText[i - 1] === "\n" || csvText[i - 1] === "\r")) {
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
        i++;
      }
    } else {
      currentCell += char;
      i++;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    if (currentRow.some(cell => cell.trim().length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function parseRefurbishedCSV(csvText: string, countries: Country[] = []): CSVRefurbishedDeviceRow[] {
  const normalizedText = csvText.trim();

  if (!normalizedText) {
    throw new Error("CSV file is empty");
  }

  const countryNameMapping = buildCountryNameMapping(countries);

  const rows = parseCSVRows(normalizedText);

  if (rows.length < 2) {
    throw new Error(
      "CSV file must contain at least a header row and one data row"
    );
  }

  // Check if first row is a comment row
  const firstRow = rows[0];
  const isCommentRow = firstRow.length > 0 && 
    firstRow[0].trim().length > 0 && 
    firstRow.slice(1).every(cell => cell.trim().length === 0) &&
    (firstRow[0].toLowerCase().includes("instruction") || 
     firstRow[0].toLowerCase().includes("template") ||
     firstRow[0].toLowerCase().includes("comment"));

  const headerRowIndex = isCommentRow ? 1 : 0;
  const dataStartIndex = headerRowIndex + 1;

  if (rows.length <= headerRowIndex) {
    throw new Error("CSV file must contain at least a header row");
  }

  const normalizeHeader = (header: string): string => {
    return header
      .trim()
      .replace(/\*/g, "")
      .toLowerCase()
      .replace(/\s+/g, "");
  };

  const headers = rows[headerRowIndex].map((h) => normalizeHeader(h));

  // Required fields
  const brandIndex = headers.indexOf("brand");
  const nameIndex = headers.findIndex(h => h === "name" || h === "devicename");
  const hardwareTypeIndex = headers.findIndex(h => h === "hardwaretype" || h === "hardware");
  const serialNumberIndex = headers.findIndex(h => h === "serialnumber" || h === "serial");
  const displaySizeIndex = headers.indexOf("displaysize");
  const ramIndex = headers.indexOf("ram");
  const diskSpaceIndex = headers.findIndex(h => h === "diskspace" || h === "disk" || h === "storage");
  const processorIndex = headers.indexOf("processor");
  const countryIndex = headers.indexOf("country");
  const priceIndex = headers.indexOf("price");
  const totalQuantityIndex = headers.findIndex(h => h === "totalquantity" || h === "quantity");

  // Validate all required columns are present
  const missingColumns: string[] = [];
  if (nameIndex === -1) missingColumns.push("Device Name*");
  if (brandIndex === -1) missingColumns.push("Brand*");
  if (hardwareTypeIndex === -1) missingColumns.push("Hardware Type*");
  if (displaySizeIndex === -1) missingColumns.push("Display Size*");
  if (ramIndex === -1) missingColumns.push("Ram*");
  if (diskSpaceIndex === -1) missingColumns.push("Disk Space*");
  if (processorIndex === -1) missingColumns.push("Processor*");
  if (countryIndex === -1) missingColumns.push("Country*");
  if (priceIndex === -1) missingColumns.push("Price*");
  if (totalQuantityIndex === -1) missingColumns.push("Total Quantity*");

  if (missingColumns.length > 0) {
    throw new Error(
      `CSV is missing required columns: ${missingColumns.join(", ")}. Required: Brand*, Device Name*, Hardware Type*, Serial Number (optional), Display Size*, Ram*, Disk Space*, Processor*, Country*, Price*, Total Quantity*`
    );
  }

  const devices: CSVRefurbishedDeviceRow[] = [];
  const skippedRows: Array<{ row: number; reason: string }> = [];

  for (let i = dataStartIndex; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) {
      skippedRows.push({ row: i + 1, reason: "Empty row" });
      continue;
    }

    const values = [...row];
    while (values.length < headers.length) {
      values.push("");
    }

    const trimmedValues = values.map((v) => v.trim());

    const name = nameIndex >= 0 && nameIndex < trimmedValues.length ? trimmedValues[nameIndex] : "";
    const brand = brandIndex >= 0 && brandIndex < trimmedValues.length ? trimmedValues[brandIndex] : "";
    const hardwareType = hardwareTypeIndex >= 0 && hardwareTypeIndex < trimmedValues.length ? trimmedValues[hardwareTypeIndex] : "";
    const serialNumber = serialNumberIndex >= 0 && serialNumberIndex < trimmedValues.length ? trimmedValues[serialNumberIndex] : "";
    const displaySize = displaySizeIndex >= 0 && displaySizeIndex < trimmedValues.length ? trimmedValues[displaySizeIndex] : "";
    const ram = ramIndex >= 0 && ramIndex < trimmedValues.length ? trimmedValues[ramIndex] : "";
    const diskSpace = diskSpaceIndex >= 0 && diskSpaceIndex < trimmedValues.length ? trimmedValues[diskSpaceIndex] : "";
    const processor = processorIndex >= 0 && processorIndex < trimmedValues.length ? trimmedValues[processorIndex] : "";
    const countryInput = countryIndex >= 0 && countryIndex < trimmedValues.length ? trimmedValues[countryIndex] : "";
    const priceInput = priceIndex >= 0 && priceIndex < trimmedValues.length ? trimmedValues[priceIndex] : "";
    const totalQuantityInput = totalQuantityIndex >= 0 && totalQuantityIndex < trimmedValues.length ? trimmedValues[totalQuantityIndex] : "";

    // Validate required fields
    if (!name || !brand || !hardwareType || !displaySize || !ram || !diskSpace || !processor || !countryInput || !priceInput || !totalQuantityInput) {
      const missing = [];
      if (!name) missing.push("Device Name");
      if (!brand) missing.push("Brand");
      if (!hardwareType) missing.push("Hardware Type");
      if (!displaySize) missing.push("Display Size");
      if (!ram) missing.push("Ram");
      if (!diskSpace) missing.push("Disk Space");
      if (!processor) missing.push("Processor");
      if (!countryInput) missing.push("Country");
      if (!priceInput) missing.push("Price");
      if (!totalQuantityInput) missing.push("Total Quantity");
      skippedRows.push({
        row: i + 1,
        reason: `Missing required fields: ${missing.join(", ")}`,
      });
      continue;
    }

    // Validate price
    const priceValue = priceInput.replace(/[$,]/g, "");
    if (Number.isNaN(Number(priceValue)) || Number(priceValue) <= 0) {
      skippedRows.push({
        row: i + 1,
        reason: `Invalid price: "${priceInput}". Must be a positive number.`,
      });
      continue;
    }

    // Validate total quantity
    const totalQuantityValue = parseInt(totalQuantityInput, 10);
    if (Number.isNaN(totalQuantityValue) || totalQuantityValue <= 0) {
      skippedRows.push({
        row: i + 1,
        reason: `Invalid total quantity: "${totalQuantityInput}". Must be a positive integer.`,
      });
      continue;
    }

    // Handle countries
    const countryInputs = countryInput
      .split(",")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    if (countryInputs.length === 0) {
      skippedRows.push({
        row: i + 1,
        reason: `Invalid country: "${countryInput}". Please enter a valid country code or name.`,
      });
      continue;
    }

    const normalizedCountries: string[] = [];
    const invalidCountries: string[] = [];

    for (const countryInputItem of countryInputs) {
      const countryCode = normalizeCountry(countryInputItem, countryNameMapping);
      if (countryCode) {
        if (!normalizedCountries.includes(countryCode)) {
          normalizedCountries.push(countryCode);
        }
      } else {
        invalidCountries.push(countryInputItem);
      }
    }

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
        reason: `No valid countries found. Please use valid 2-letter country codes or country names.`,
      });
      continue;
    }

    const deliveryCountries: Array<{ country: string; estimatedDays: string }> =
      normalizedCountries.map((countryCode) => ({
        country: countryCode,
        estimatedDays: DEFAULT_DELIVERY_TIME,
      }));

    const devicesAvailableIn: string[] = normalizedCountries;
    const primaryCountry = normalizedCountries[0];

    const device: CSVRefurbishedDeviceRow = {
      name,
      brand,
      hardwareType,
      serialNumber,
      displaySize,
      ram,
      diskSpace,
      processor,
      country: primaryCountry,
      devicesAvailableIn,
      deliveryCountries,
      price: priceValue,
      totalQuantity: totalQuantityValue,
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
