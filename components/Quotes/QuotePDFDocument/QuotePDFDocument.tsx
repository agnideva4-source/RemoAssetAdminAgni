import { Document, Page } from "@react-pdf/renderer";
import type React from "react";
import { type QuoteFormValues } from "./quoteFormSchema";
import QuoteIntroduction from "./QuoteIntroduction";
import QuotePDFHeader from "./QuotePDFHeader";
import QuoteTable from "./QuoteTable";
import FinalPage from "./FinalPage";
import { globalStyles } from "./QuotePDFstyles";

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
        <FinalPage />
      </Page>
    </Document>
  );
};
