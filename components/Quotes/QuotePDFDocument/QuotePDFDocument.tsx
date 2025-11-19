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

  return (
    <Document>
      <Page size="A4" style={globalStyles.page}>
        <QuotePDFHeader data={sanitizedData} />
        <QuoteIntroduction />
        <QuoteTable data={sanitizedData} quoteId={quoteId} />
        <FinalPage />
      </Page>
    </Document>
  );
};
