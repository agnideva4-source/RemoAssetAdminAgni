import { pdf } from "@react-pdf/renderer";
import { QuotePDFDocument } from "../../QuotePDFDocument/QuotePDFDocument";
import type { QuoteFormValues } from "../../QuotePDFDocument/quoteFormSchema";

// Helper function to sanitize numbers (convert Infinity/NaN to 0)
const sanitizeNumber = (value: unknown): number => {
  if (value == null) return 0;
  if (typeof value !== "number") {
    if (typeof value === "string") {
      const parsed = Number.parseFloat(value);
      if (Number.isNaN(parsed) || !Number.isFinite(parsed)) return 0;
      return parsed;
    }
    return 0;
  }
  if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
  return value;
};

// Sanitize data before PDF generation
// Explicitly construct a clean object with only known properties
const sanitizeData = (data: QuoteFormValues): QuoteFormValues => ({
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
});

export const useDownloadQuotePDF = () => {
  const downloadPDF = async (data: QuoteFormValues, quoteId?: string) => {
    try {
      // Sanitize data to prevent Infinity/NaN errors
      const sanitizedData = sanitizeData(data);
      
      // Create the PDF document
      const doc = <QuotePDFDocument data={sanitizedData} quoteId={quoteId} />;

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
