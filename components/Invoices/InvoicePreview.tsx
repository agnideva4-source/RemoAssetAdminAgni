"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Invoice } from "@/lib/api/invoices";
import { ArrowLeft, Check, Copy, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { InvoicePDFDocument } from "./InvoicePDFDocument/InvoicePDFDocument";
import LogoImage from "../ui/Logo/LogoImage";
import LogoLetter from "../ui/Logo/LogoLetter";
import Image from "next/image";

interface InvoicePreviewProps {
  invoice: Invoice;
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
  paid: "bg-green-100 text-green-800 border-green-300",
  unpaid: "bg-red-100 text-red-800 border-red-300",
  accepted: "bg-green-100 text-green-800 border-green-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  unpaid: "Unpaid",
  accepted: "Paid",
  rejected: "Unpaid",
};

export default function InvoicePreview({ invoice }: InvoicePreviewProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Format dates
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleCopyReferenceNumber = async () => {
    if (!invoice.referenceNumber) return;
    try {
      await navigator.clipboard.writeText(invoice.referenceNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy reference number:", error);
    }
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      // Create the PDF document
      const doc = <InvoicePDFDocument invoice={invoice} />;

      // Generate PDF blob
      const blob = await pdf(doc).toBlob();

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Invoice-${invoice.invoiceNumber}.pdf`;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header with Back Button and Status */}
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Invoices
          </Button>
          <Badge
            variant="outline"
            className={`h-10 rounded-full w-32 text-xs px-3 py-1 uppercase ${
              statusColors[invoice.status as keyof typeof statusColors] ||
              statusColors.pending
            }`}
          >
            {statusLabels[invoice.status as keyof typeof statusLabels] ||
              invoice.status}
          </Badge>
        </div>

        {/* Invoice Content - Exact same as UI */}
        <div className="w-full">
          <div className="bg-white rounded-2xl p-5 relative shadow-sm">
            {/* Header & Billed To Combined Section */}
            <div className="bg-[#FFF5F0] rounded-lg p-5 mb-8">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-[28px] font-semibold text-gray-900">
                    Proforma Invoice
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-1">Invoice No.</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {invoice.invoiceNumber}
                  </p>
                  <p className="text-xs text-gray-500 mb-1 mt-2">
                    Reference No.
                  </p>
                  <div className="flex items-center gap-2 group">
                    <p className="text-sm font-semibold text-gray-900">
                      {invoice.referenceNumber || "-"}
                    </p>
                    {invoice.referenceNumber && (
                      <button
                        onClick={handleCopyReferenceNumber}
                        className="transition-opacity p-1 bg-gray-50 rounded"
                        title="Copy reference number"
                        type="button"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-600" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Billed To & Date Info */}
              <div className="flex justify-between">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Billed To:</p>
                  <p className="text-sm font-semibold text-gray-900 mb-1">
                    {invoice.customerName}
                  </p>
                  <p className="text-xs text-gray-600">
                    {invoice.customerEmail}
                  </p>
                </div>
                <div className="text-right">
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">Issued on</p>
                    <p className="text-xs font-medium text-gray-900">
                      {formatDate(invoice.issuedDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Payment Due</p>
                    <p className="text-xs font-medium text-gray-900">
                      {formatDate(invoice.paymentDueDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Device Details Section */}
            {invoice.items && invoice.items.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Device Details
                </h3>
                <div className="space-y-3">
                  {invoice.items.map((item, index) => (
                    <div
                      key={`device-${item.name}-${index}`}
                      className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                    >
                      <div className="flex items-start gap-4">
                        {/* Device Image */}
                        {item.image && (
                          <div className="shrink-0">
                            <Image
                              src={item.image}
                              alt={item.name || "Device image"}
                              width={64}
                              height={64}
                              className="w-16 h-16 object-contain rounded-lg"
                            />
                          </div>
                        )}

                        {/* Device Information */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="text-base font-semibold text-gray-900 mb-1">
                                {item.name}
                              </h4>
                              <p className="text-sm text-gray-600 mb-2">
                                {[item.brand, item.ram]
                                  .filter(Boolean)
                                  .join(" • ") || ""}
                              </p>

                              {/* Specifications */}
                              <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                                {item.processor && (
                                  <div>
                                    <span className="font-medium">
                                      Processor:
                                    </span>{" "}
                                    {item.processor}
                                  </div>
                                )}
                                {item.ram && (
                                  <div>
                                    <span className="font-medium">RAM:</span>{" "}
                                    {item.ram}
                                  </div>
                                )}
                                {(item.storage || item.diskSpace) && (
                                  <div>
                                    <span className="font-medium">
                                      Storage:
                                    </span>{" "}
                                    {item.storage || item.diskSpace}
                                  </div>
                                )}
                                {(item.screenSize || item.displaySize) && (
                                  <div>
                                    <span className="font-medium">Screen:</span>{" "}
                                    {item.screenSize || item.displaySize}"
                                  </div>
                                )}
                              </div>

                              {/* Description */}
                              {item.description && (
                                <p className="text-xs text-gray-600 mt-2 italic">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            {/* Price and Quantity */}
                            <div className="text-right">
                              <div className="text-sm text-gray-600 mb-1">
                                Qty: {item.quantity || 1}
                              </div>
                              <div className="text-lg font-semibold text-gray-900">
                                {invoice.currency === "USD" ? "$" : "₹"}
                                {(
                                  (item.amount || item.total) /
                                  (item.quantity || 1)
                                ).toLocaleString("en-US", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Items Table */}
            <div className="mb-6">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-3 pb-3 mb-2 text-xs text-gray-600">
                <div className="col-span-8">Description</div>
                <div className="col-span-4 text-center">Qty</div>
              </div>

              {/* Table Rows */}
              {invoice.items.map((item, index) => (
                <div
                  key={`${item.name}-${item.quantity}-${index}`}
                  className="grid grid-cols-12 gap-3 py-3 text-sm"
                >
                  <div className="col-span-8 text-gray-900">{item.name}</div>
                  <div className="col-span-4 text-center text-gray-900">
                    {item.quantity}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="flex justify-end mb-8 mt-6">
              <div className="bg-[#E8E9EB] rounded-lg p-5 w-[280px]">
                <div className="flex justify-between text-xs text-gray-600 mb-3">
                  <span>Subtotal</span>
                  <span className="text-gray-900">
                    {invoice.subtotal.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-gray-600 mb-4">
                  <span>Vat (8%)</span>
                  <span className="text-gray-900">
                    {invoice.vat.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm font-semibold text-gray-900">
                  <span>Total ({invoice.currency})</span>
                  <span className="text-xl">
                    {invoice.total.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Info */}
            <div className="mb-6">
              {/* Company Info with Logo and Name */}
              <div className="flex items-center gap-2 mb-4">
                <LogoImage />
                <LogoLetter textColor="#30282B" />
              </div>

              {/* Addresses and Additional Notes in Same Line */}
              <div className="grid grid-cols-3 gap-6 mb-6">
                {/* India Office */}
                <div>
                  <p className="text-[10px] font-semibold text-primary-orange mb-1">
                    India Office
                  </p>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    1A UR Nagar Extension,
                    <br />
                    Annanagar, Chennai 600050
                  </p>
                </div>

                {/* US Office */}
                <div>
                  <p className="text-[10px] font-semibold text-primary-orange mb-1">
                    US Office
                  </p>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    3281, 701 Tillery Street Unit 12,
                    <br />
                    Austin, TX, Travis, US, 78702
                  </p>
                </div>

                {/* Additional Notes */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-900 mb-2">
                    Additional Notes
                  </h4>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    For payment-related inquiries or additional details, please
                    contact us at{" "}
                    <a
                      href="mailto:support@remoassets.com"
                      className="text-blue-600 hover:underline font-medium"
                    >
                      support@remoassets.com
                    </a>
                  </p>
                </div>
              </div>

              {/* Payment Instructions Below */}
              <div className="pt-4 border-t border-gray-200">
                <h4 className="text-xs font-semibold text-gray-900 mb-2">
                  Payment Instructions
                </h4>
                <p className="text-[11px] text-gray-600 leading-relaxed mb-4">
                  Voluptas nisi aut. Est uritan dolore molestias porro
                  praesentium. Tempore recusandae voluptatem necessitatibus
                  corporis inventore neque magnam ut.
                </p>
                <div className="flex gap-8">
                  <div>
                    <p className="text-[10px] text-gray-500">[ID#1 Label]</p>
                    <p className="text-xs text-gray-900">123456789-123</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500">[ID#2 Label]</p>
                    <p className="text-xs text-gray-900">ABC-0987654321</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-primary-orange text-primary-orange hover:bg-orange-50 h-12 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-orange border-t-transparent rounded-full animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download PDF
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
