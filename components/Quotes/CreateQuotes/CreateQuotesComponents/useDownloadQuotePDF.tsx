import { pdf } from "@react-pdf/renderer";
import { QuotePDFDocument } from "../../QuotePDFDocument/QuotePDFDocument";
import type { QuoteFormValues } from "../../QuotePDFDocument/quoteFormSchema";

export const useDownloadQuotePDF = () => {
  const downloadPDF = async (data: QuoteFormValues, quoteId?: string) => {
    try {
      // Create the PDF document
      const doc = <QuotePDFDocument data={data} quoteId={quoteId} />;

      // Generate PDF blob
      const blob = await pdf(doc).toBlob();

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Quote-${quoteId || "Draft"}-${
        new Date().toISOString().split("T")[0]
      }.pdf`;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating PDF:", error);
      throw error;
    }
  };

  return { downloadPDF };
};
