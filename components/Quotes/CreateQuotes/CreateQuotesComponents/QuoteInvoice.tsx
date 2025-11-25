"use client";

import { PDFViewer } from "@react-pdf/renderer";
import { Download, Eye, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useSaveQuote, useUpdateQuote } from "@/lib/hooks/useQuotes";
import type { QuoteFormValues } from "../../QuotePDFDocument/quoteFormSchema";
import { QuotePDFDocument } from "../../QuotePDFDocument/QuotePDFDocument";
import { useDownloadQuotePDF } from "./useDownloadQuotePDF";
import { RiDraftLine } from "react-icons/ri";

interface QuoteInvoiceProps {
  form: UseFormReturn<QuoteFormValues>;
  quoteId?: string;
  quoteIdDisplay?: string;
}

export default function QuoteInvoice({
  form,
  quoteId,
  quoteIdDisplay,
}: QuoteInvoiceProps) {
  // Watch all form values for real-time updates
  const formValues = form.watch();
  const router = useRouter();
  const { downloadPDF } = useDownloadQuotePDF();
  const saveQuoteMutation = useSaveQuote();
  const updateQuoteMutation = useUpdateQuote();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const isEditMode = !!quoteId;
  const mutation = isEditMode ? updateQuoteMutation : saveQuoteMutation;

  const handleDownloadPDF = async () => {
    try {
      await downloadPDF(formValues, quoteIdDisplay || quoteId || "(Draft)");
    } catch (error) {
      console.error("Failed to download PDF:", error);
      // You can add a toast notification here if needed
    }
  };

  const handleSave = async () => {
    // Validate form before saving
    const isValid = await form.trigger();
    if (!isValid) {
      return;
    }

    if (isEditMode && quoteId) {
      updateQuoteMutation.mutate(
        { id: quoteId, data: formValues, status: "saved" },
        {
          onSuccess: () => {
            // Redirect to quote preview page after successful update
            router.push(`/quotes/${quoteId}/preview`);
          },
        }
      );
    } else {
      saveQuoteMutation.mutate(
        { data: formValues, status: "saved" },
        {
          onSuccess: (response) => {
            // Redirect to quote preview page after successful save
            router.push(`/quotes/${response.data.id}/preview`);
          },
        }
      );
    }
  };

  const handleDraft = async () => {
    // Validate form before saving as draft
    const isValid = await form.trigger();
    if (!isValid) {
      return;
    }

    if (isEditMode && quoteId) {
      updateQuoteMutation.mutate(
        { id: quoteId, data: formValues, status: "draft" },
        {
          onSuccess: () => {
            router.push(`/quotes/${quoteId}/preview`);
          },
        }
      );
    } else {
      saveQuoteMutation.mutate(
        { data: formValues, status: "draft" },
        {
          onSuccess: (response) => {
            router.push(`/quotes/${response.data.id}/preview`);
          },
        }
      );
    }
  };

  // Calculate totals
  const lineItems = formValues.lineItems || [];
  const subtotal = lineItems.reduce((sum, item) => {
    const qty = item.qty ?? 0;
    const price = item.pricePerUnit ?? 0;
    return sum + qty * price;
  }, 0);
  const tax = formValues.tax ?? 0;
  const taxAmount = (subtotal * tax) / 100;
  const grandTotal = subtotal + taxAmount;

  // Format date
  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="w-[40%] bg-white border rounded-lg p-6 space-y-6">
      {/* Header */}
      <div className="border-b pb-4">
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-3xl font-bold">Quote</h1>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">QUOTE ID:</p>
            <p className="text-sm font-semibold">
              {quoteIdDisplay || quoteId || "(Draft)"}
            </p>
          </div>
        </div>
      </div>

      {/* Quote For Section */}
      <div className="space-y-2">
        <h2 className="font-semibold text-lg">Quote For:</h2>
        <div className="space-y-1 text-sm">
          <p className="font-medium">
            {formValues.clientName || "Client Name"}
          </p>
          <p className="text-muted-foreground">
            {formValues.organizationName || "Organization Name"}
          </p>
          <p className="text-muted-foreground">
            {formValues.emailAddress || "Email"}
          </p>
          {formValues.contactNumber && (
            <p className="text-muted-foreground">{formValues.contactNumber}</p>
          )}
          {(formValues.address ||
            formValues.cityState ||
            formValues.country) && (
            <div className="text-muted-foreground mt-2">
              {formValues.address && <p>{formValues.address}</p>}
              {(formValues.cityState || formValues.country) && (
                <p>
                  {[formValues.cityState, formValues.country]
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
          <span>
            {formValues.quoteDate
              ? new Date(formValues.quoteDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : currentDate}
          </span>
        </div>
        <div>
          <span className="font-medium">Valid Until: </span>
          <span>
            {formValues.quoteValidity
              ? new Date(formValues.quoteValidity).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "Not set"}
          </span>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="border-t border-b ">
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
                const isLastItem = index === lineItems.length - 1;
                // Create a unique key from item properties
                const itemKey = `${item.type}-${index}-${item.qty ?? "null"}-${
                  item.pricePerUnit ?? "null"
                }-${item.country || ""}`;

                return (
                  <tr
                    key={itemKey}
                    className={`text-sm ${isLastItem ? "" : "border-b"}`}
                  >
                    <td className="py-3 text-muted-foreground">{index + 1}</td>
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
                    <td className="text-right py-3">{formatCurrency(price)}</td>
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

      {/* Description/Notes Section */}
      {formValues.description && (
        <div className="space-y-2 pt-4 border-t">
          <h3 className="font-semibold">Description/Notes</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {formValues.description}
          </p>
        </div>
      )}

      {/* Terms & Conditions */}
      {formValues.termsAndConditions && (
        <div className="space-y-2 pt-4 border-t">
          <h3 className="font-semibold">Terms & Conditions</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {formValues.termsAndConditions}
          </p>
        </div>
      )}

      {/* Footer Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              Preview PDF
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-200! max-h-[95vh] p-0">
            <DialogHeader className="px-6 pt-6 pb-4">
              <DialogTitle>PDF Preview</DialogTitle>
            </DialogHeader>
            <div className="w-full h-[85vh] border-t">
              <PDFViewer width="100%" height="100%" showToolbar>
                <QuotePDFDocument
                  data={formValues}
                  quoteId={quoteIdDisplay || quoteId || "(Draft)"}
                />
              </PDFViewer>
            </div>
          </DialogContent>
        </Dialog>

        <Button variant="outline" onClick={handleDownloadPDF}>
          <Download className="h-4 w-4 mr-2" />
          Download PDF
        </Button>

        <Button
          variant="outline"
          onClick={handleDraft}
          disabled={mutation.isPending}
        >
          <RiDraftLine className="h-4 w-4 mr-2" />
          {mutation.isPending ? "Saving..." : "Draft"}
        </Button>

        <Button onClick={handleSave} disabled={mutation.isPending}>
          <Save className="h-4 w-4 mr-2" />
          {mutation.isPending
            ? "Saving..."
            : isEditMode
            ? "Update & Save"
            : "Save"}
        </Button>
      </div>
    </div>
  );
}
