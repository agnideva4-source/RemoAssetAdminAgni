"use client";

import { pdf } from "@react-pdf/renderer";
import { ArrowLeft, Download, Edit } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { QuotePDFDocument } from "@/components/Quotes/QuotePDFDocument/QuotePDFDocument";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Quote } from "@/lib/api/quotes";

interface QuotePreviewProps {
  quote: Quote;
}

const statusColors = {
  draft: "bg-gray-100 text-black border-gray-300",
  saved: "bg-green-100 text-green-800 border-green-300",
  sent: "bg-blue-100 text-blue-800 border-blue-300",
  accepted: "bg-green-100 text-green-800 border-green-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  saved: "Saved",
  sent: "Sent",
  accepted: "Accepted",
  rejected: "Rejected",
};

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

export default function QuotePreview({ quote }: QuotePreviewProps) {
  const router = useRouter();

  // Convert Quote to QuoteFormValues format for PDF generation
  // Sanitize all numeric values to prevent Infinity/NaN errors in PDF generation
  // Explicitly pick only known properties to avoid spreading unknown fields with Infinity
  const quoteFormValues = {
    clientName: quote.clientName || "",
    emailAddress: quote.emailAddress || "",
    address: quote.address || "",
    cityState: quote.cityState || "",
    organizationName: quote.organizationName || "",
    contactNumber: quote.contactNumber || "",
    country: quote.country || "",
    quoteDate: quote.quoteDate || "",
    quoteValidity: quote.quoteValidity || "",
    tax: sanitizeNumber(quote.tax),
    lineItems: (quote.lineItems || []).map((item) => ({
      // Explicitly pick only known properties - don't spread unknown fields
      type: item.type || "",
      description: item.description || "",
      country: item.country || "",
      qty: sanitizeNumber(item.qty),
      pricePerUnit: sanitizeNumber(item.pricePerUnit),
    })),
    description: quote.description || "",
    termsAndConditions:
      quote.termsAndConditions ||
      "1. All devices must be in good working and cosmetic condition.\n2. Quote is valid for 15 days from the date of issue.\n3. Payment will be processed after successful device verification.",
    leaseTenure: quote.leaseTenure || "",
    monthlyRental: sanitizeNumber(quote.monthlyRental),
    oneTimeSetup: sanitizeNumber(quote.oneTimeSetup),
    securityMDM: sanitizeNumber(quote.securityMDM),
    totalProposalValue: sanitizeNumber(quote.totalProposalValue),
  };

  const handleDownloadPDF = async () => {
    try {
      const quoteId = quote.quoteId || quote.id || "Draft";
      const doc = <QuotePDFDocument data={quoteFormValues} quoteId={quoteId} />;
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Quote-${quoteId}-${
        new Date().toISOString().split("T")[0]
      }.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Calculate totals
  const lineItems = quote.lineItems || [];
  const subtotal =
    quote.subtotal ??
    lineItems.reduce((sum, item) => {
      const qty = item.qty ?? 0;
      const price = item.pricePerUnit ?? 0;
      return sum + qty * price;
    }, 0);
  const tax = quote.tax ?? 0;
  const taxAmount = quote.taxAmount ?? (subtotal * tax) / 100;
  const grandTotal = quote.grandTotal;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header with Back Button */}
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2 rounded-full"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>

          <div className="flex items-center gap-2">
            {quote.status === "draft" && (
              <Button asChild variant="default" className="rounded-full">
                <Link href={`/quotes/${quote.id}/edit`} className="px-4">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              </Button>
            )}
            <Button
              onClick={handleDownloadPDF}
              variant="outline"
              className="rounded-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>

            {quote.status && (
              <Badge
                variant="outline"
                className={`h-10 rounded-full w-32 text-xs px-3 py-1 uppercase ${
                  statusColors[quote.status as keyof typeof statusColors] ||
                  statusColors.draft
                }`}
              >
                Status:
                {statusLabels[quote.status as keyof typeof statusLabels] ||
                  quote.status}
              </Badge>
            )}
          </div>
        </div>

        {/* Quote Preview Card */}
        <div className="bg-white border rounded-lg p-8 space-y-8 shadow-sm">
          {/* Header */}
          <div className="border-b pb-6">
            <div className="flex justify-between items-start mb-4">
              <h1 className="text-3xl font-bold">Quote</h1>
              <div className="text-right space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">QUOTE ID:</p>
                  <p className="text-sm font-semibold">
                    #{quote.quoteId?.replace(/^#/, "") || quote.id || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quote For Section */}
          <div className="space-y-2">
            <h2 className="font-semibold text-lg">Quote For:</h2>
            <div className="space-y-1 text-sm">
              <p className="font-medium">{quote.clientName}</p>
              <p className="text-muted-foreground">{quote.organizationName}</p>
              <p className="text-muted-foreground">{quote.emailAddress}</p>
              {quote.contactNumber && (
                <p className="text-muted-foreground">{quote.contactNumber}</p>
              )}
              {(quote.address || quote.cityState || quote.country) && (
                <div className="text-muted-foreground mt-2">
                  {quote.address && <p>{quote.address}</p>}
                  {(quote.cityState || quote.country) && (
                    <p>
                      {[quote.cityState, quote.country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Date and Validity */}
          <div className="flex gap-6 text-sm">
            <div>
              <span className="font-medium">Date: </span>
              <span>{formatDate(quote.quoteDate || quote.createdAt)}</span>
            </div>
            <div>
              <span className="font-medium">Valid Until: </span>
              <span>
                {quote.quoteValidity
                  ? new Date(quote.quoteValidity).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "Not set"}
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="py-4">
            <table className="w-full">
              <thead>
                <tr className="border-b text-sm font-semibold">
                  <th className="text-left py-2 w-12">S.No</th>
                  <th className="text-left py-2">Item Description</th>
                  <th className="text-center py-2">Country</th>
                  <th className="text-right py-2">Qty</th>
                  <th className="text-right py-2">Unit Price</th>
                  <th className="text-right py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {lineItems.length > 0 ? (
                  lineItems.map((item, index) => {
                    const qty = item.qty ?? 0;
                    const price = item.pricePerUnit ?? 0;
                    const itemTotal = qty * price;
                    const itemKey = `${item.type}-${index}-${qty}-${price}-${
                      item.country || ""
                    }`;
                    return (
                      <tr key={itemKey} className="border-b text-sm">
                        <td className="py-3 text-muted-foreground">
                          {index + 1}
                        </td>
                        <td className="py-3">
                          <div>
                            <p className="font-medium">{item.type || "Item"}</p>
                            {item.description && (
                              <p className="text-muted-foreground text-xs">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="text-center py-3">
                          {item.country || "-"}
                        </td>
                        <td className="text-right py-3">{qty}</td>
                        <td className="text-right py-3">
                          {formatCurrency(price)}
                        </td>
                        <td className="text-right py-3 font-medium">
                          {formatCurrency(itemTotal)}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No items added.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Summary Section */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax ({tax}%)</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between font-bold text-lg">
                <span>Grand Total</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Terms & Conditions */}
          {quote.termsAndConditions && (
            <div className="space-y-2 pt-4 border-t">
              <h3 className="font-semibold">Terms & Conditions</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {quote.termsAndConditions}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
