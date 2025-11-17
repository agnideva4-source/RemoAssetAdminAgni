import { Document, Page } from "@react-pdf/renderer";
import type React from "react";
import { globalStyles, type QuoteFormValues } from "./quoteFormSchema";
import QuotePDFHeader from "./QuotePDFHeader";
import QuoteTable from "./QuoteTable";

interface QuotePDFDocumentProps {
  data: QuoteFormValues;
  quoteId?: string;
}

export const QuotePDFDocument: React.FC<QuotePDFDocumentProps> = ({
  data,
  quoteId = "(Draft)",
}) => {
  // Format date

  return (
    <Document>
      <Page size="A4" style={globalStyles.page}>
        <QuotePDFHeader data={data} />
        <QuoteTable data={data} quoteId={quoteId} />
      </Page>
    </Document>
  );
};
