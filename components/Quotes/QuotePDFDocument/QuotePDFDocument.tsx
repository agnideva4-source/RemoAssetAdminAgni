import { Document, Page } from "@react-pdf/renderer";
import type React from "react";
import { globalStyles, type QuoteFormValues } from "./quoteFormSchema";
import QuotePDFHeader from "./QuotePDFHeader";
import QuoteTable from "./QuoteTable";
import QuoteIntroduction from "./QuoteIntroduction";
import QuoteOurProcess from "./QuoteOurProcess";

interface QuotePDFDocumentProps {
  data: QuoteFormValues;
  quoteId?: string;
}

export const QuotePDFDocument: React.FC<QuotePDFDocumentProps> = ({
  data,
  quoteId = "(Draft)",
}) => {
  return (
    <Document>
      <Page size="A4" style={globalStyles.page}>
        <QuotePDFHeader data={data} />
        <QuoteIntroduction />
        <QuoteTable data={data} quoteId={quoteId} />
        <QuoteOurProcess />
      </Page>
    </Document>
  );
};
