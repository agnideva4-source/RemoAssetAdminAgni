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
  if (typeof value !== "number") return 0;
  if (value == null) return 0;
  if (!Number.isFinite(value)) {
    console.warn("Found non-finite number, sanitizing to 0:", value);
    return 0;
  }
  return value;
};

// Recursively sanitize all numeric values in an object
const sanitizeObject = (obj: unknown): unknown => {
  if (obj === null || obj === undefined) return obj;

  if (typeof obj === "number") {
    return sanitizeNumber(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }

  if (typeof obj === "object") {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value);
    }
    return sanitized;
  }

  return obj;
};

// Sanitize the entire data object to prevent Infinity values
const sanitizeData = (data: QuoteFormValues): QuoteFormValues => {
  // First, explicitly sanitize known numeric fields
  const explicitlySanitized: QuoteFormValues = {
    ...data,
    tax: sanitizeNumber(data.tax),
    lineItems: (data.lineItems || []).map((item) => ({
      ...item,
      qty: sanitizeNumber(item.qty),
      pricePerUnit: sanitizeNumber(item.pricePerUnit),
    })),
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
