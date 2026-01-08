import { Document, Page } from "@react-pdf/renderer";
import type { FC } from "react";
import FinalPage from "./FinalPage";
import type { QuoteFormValues } from "./quoteFormSchema";
import QuoteIntroduction from "./QuoteIntroduction";
import QuotePDFHeader from "./QuotePDFHeader";
import { globalStyles } from "./QuotePDFstyles";
import QuoteTable from "./QuoteTable";

interface QuotePDFDocumentProps {
  data: QuoteFormValues;
  quoteId?: string;
}

// Helper function to sanitize numbers (convert Infinity/NaN to 0)
const sanitizeNumber = (value: unknown): number => {
  // Handle null/undefined
  if (value == null) return 0;
  
  // Handle non-number types - try to convert
  if (typeof value !== "number") {
    if (typeof value === "string") {
      const parsed = Number.parseFloat(value);
      if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
        return 0;
      }
      return parsed;
    }
    return 0;
  }
  
  // Handle Infinity and NaN
  if (!Number.isFinite(value) || Number.isNaN(value)) {
    console.warn("Found non-finite number, sanitizing to 0:", value);
    return 0;
  }
  
  return value;
};

// Check if a string looks like a date (ISO format, date strings, etc.)
const isDateString = (str: string): boolean => {
  // ISO date format: 2024-01-15, 2024-01-15T10:30:00Z, etc.
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return true;
  // Common date formats with slashes or other separators
  if (/^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(str)) return true;
  // Date strings like "15 Jan 2024"
  if (/^\d{1,2}\s+[A-Za-z]{3,}\s+\d{4}/.test(str)) return true;
  return false;
};

// Recursively sanitize all numeric values in an object
const sanitizeObject = (obj: unknown): unknown => {
  if (obj === null || obj === undefined) return obj;

  if (typeof obj === "number") {
    return sanitizeNumber(obj);
  }

  if (typeof obj === "string") {
    // Don't convert date strings to numbers
    if (isDateString(obj)) {
      return obj;
    }
    // Only convert pure numeric strings (not dates or mixed content)
    const trimmed = obj.trim();
    // Check if it's a pure number string (optionally with decimal point)
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      const parsed = Number.parseFloat(trimmed);
      if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
        return parsed;
      }
    }
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }

  if (typeof obj === "object") {
    // Handle Date objects
    if (obj instanceof Date) {
      return obj;
    }

    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      // Skip style objects to avoid modifying react-pdf styles
      if (key === "style" || key === "styles") {
        sanitized[key] = value;
      } else {
        sanitized[key] = sanitizeObject(value);
      }
    }
    return sanitized;
  }

  return obj;
};

// Sanitize the entire data object to prevent Infinity values
const sanitizeData = (data: QuoteFormValues): QuoteFormValues => {
  // Explicitly construct a clean object with only known properties
  // This prevents unknown properties with Infinity values from being included
  const explicitlySanitized: QuoteFormValues = {
    clientName: data.clientName || "",
    emailAddress: data.emailAddress || "",
    address: data.address || "",
    cityState: data.cityState || "",
    organizationName: data.organizationName || "",
    contactNumber: data.contactNumber || "",
    country: data.country || "",
    quoteDate: data.quoteDate || "",
    quoteValidity: data.quoteValidity || "",
    tax: sanitizeNumber(data.tax),
    lineItems: (data.lineItems || []).map((item) => ({
      // Explicitly pick only known properties - don't spread unknown fields
      type: item.type || "",
      description: item.description || "",
      country: item.country || "",
      qty: sanitizeNumber(item.qty),
      pricePerUnit: sanitizeNumber(item.pricePerUnit),
    })),
    description: data.description || "",
    termsAndConditions:
      data.termsAndConditions ||
      "1. All devices must be in good working and cosmetic condition.\n2. Quote is valid for 15 days from the date of issue.\n3. Payment will be processed after successful device verification.",
    leaseTenure: data.leaseTenure || "",
    monthlyRental: sanitizeNumber(data.monthlyRental),
    oneTimeSetup: sanitizeNumber(data.oneTimeSetup),
    securityMDM: sanitizeNumber(data.securityMDM),
    totalProposalValue: sanitizeNumber(data.totalProposalValue),
  };

  // Then recursively sanitize everything as a safety net
  return sanitizeObject(explicitlySanitized) as QuoteFormValues;
};

export const QuotePDFDocument: FC<QuotePDFDocumentProps> = ({
  data,
  quoteId = "(Draft)",
}) => {
  const sanitizedData = sanitizeData(data);
  const lineItems = sanitizedData.lineItems || [];

  // Split line items into pages: first 10, then 15 per page
  const FIRST_PAGE_ROWS = 10;
  const SUBSEQUENT_PAGE_ROWS = 15;

  const pages: Array<{ startIndex: number; endIndex: number }> = [];

  if (lineItems.length > 0) {
    // First page: up to 10 rows
    if (lineItems.length <= FIRST_PAGE_ROWS) {
      pages.push({ startIndex: 0, endIndex: lineItems.length });
    } else {
      pages.push({ startIndex: 0, endIndex: FIRST_PAGE_ROWS });

      // Subsequent pages: 15 rows each
      let currentIndex = FIRST_PAGE_ROWS;
      while (currentIndex < lineItems.length) {
        const endIndex = Math.min(
          currentIndex + SUBSEQUENT_PAGE_ROWS,
          lineItems.length
        );
        pages.push({ startIndex: currentIndex, endIndex });
        currentIndex = endIndex;
      }
    }
  } else {
    // No items, still show one page
    pages.push({ startIndex: 0, endIndex: 0 });
  }

  return (
    <Document>
      {pages.map((page, pageIndex) => {
        const isFirstPage = pageIndex === 0;
        const isLastPage = pageIndex === pages.length - 1;
        // Use startIndex and endIndex as key since pages are stable and won't reorder
        const pageKey = `page-${page.startIndex}-${page.endIndex}`;

        return (
          <Page key={pageKey} size="A4" style={globalStyles.page}>
            {isFirstPage && <QuotePDFHeader data={sanitizedData} />}
            {isFirstPage && <QuoteIntroduction />}
            <QuoteTable
              data={sanitizedData}
              quoteId={quoteId}
              startIndex={page.startIndex}
              endIndex={page.endIndex}
              showSummary={isLastPage}
            />
            {isLastPage && <FinalPage data={sanitizedData} />}
          </Page>
        );
      })}
    </Document>
  );
};
