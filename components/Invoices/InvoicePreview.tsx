"use client";

import { ArrowLeft, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Invoice } from "@/lib/api/invoices";

interface InvoicePreviewProps {
  invoice: Invoice;
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
  paid: "bg-green-100 text-green-800 border-green-300",
  unpaid: "bg-red-100 text-red-800 border-red-300",
  accepted: "bg-blue-100 text-blue-800 border-blue-300",
  rejected: "bg-gray-100 text-gray-800 border-gray-300",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  unpaid: "Unpaid",
  accepted: "Accepted",
  rejected: "Rejected",
};

export default function InvoicePreview({ invoice }: InvoicePreviewProps) {
  const router = useRouter();
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Format currency
  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleDownload = async () => {
    if (!invoiceRef.current) return;

    try {
      // Dynamically import html2pdf.js
      const html2pdf = (await import("html2pdf.js")).default;

      // Clone the invoice content
      const invoiceClone = invoiceRef.current.cloneNode(true) as HTMLElement;

      // Remove action buttons from the clone
      const buttons = invoiceClone.querySelectorAll(
        ".invoice-actions, [data-pdf-hide]"
      );
      buttons.forEach((btn) => {
        btn.remove();
      });

      // PDF options
      const options = {
        margin: [10, 10, 10, 10] as [number, number, number, number],
        filename: `Invoice-${invoice.invoiceNumber}.pdf`,
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          allowTaint: false,
        },
        jsPDF: {
          unit: "mm" as const,
          format: "a4" as const,
          orientation: "portrait" as const,
        },
      };

      // Generate and download PDF
      await html2pdf().set(options).from(invoiceClone).save();
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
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
          <div
            ref={invoiceRef}
            className="bg-white rounded-2xl p-5 relative shadow-sm"
          >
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
                  {invoice.referenceNumber && (
                    <>
                      <p className="text-xs text-gray-500 mb-1 mt-2">
                        Reference No.
                      </p>
                      <p className="text-sm font-semibold text-gray-900">
                        {invoice.referenceNumber}
                      </p>
                    </>
                  )}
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
                      {invoice.issuedDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Payment Due</p>
                    <p className="text-xs font-medium text-gray-900">
                      {invoice.paymentDueDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-6">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-3 pb-3 mb-2 text-xs text-gray-600">
                <div className="col-span-8">Description</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-2 text-right">Amount</div>
              </div>

              {/* Table Rows */}
              {invoice.items.map((item, index) => (
                <div
                  key={`${item.name}-${item.quantity}-${index}`}
                  className="grid grid-cols-12 gap-3 py-3 text-sm border-b border-gray-100"
                >
                  <div className="col-span-8 text-gray-900">{item.name}</div>
                  <div className="col-span-2 text-center text-gray-900">
                    {item.quantity}
                  </div>
                  <div className="col-span-2 text-right text-gray-900">
                    {formatCurrency(item.total, invoice.currency)}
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
                    {formatCurrency(invoice.subtotal, invoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-gray-600 mb-4">
                  <span>Vat (8%)</span>
                  <span className="text-gray-900">
                    {formatCurrency(invoice.vat, invoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm font-semibold text-gray-900">
                  <span>Total ({invoice.currency})</span>
                  <span className="text-xl">
                    {formatCurrency(invoice.total, invoice.currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Info */}
            <div className="mb-6">
              {/* Company Info with Logo and Name */}
              <div className="flex items-start gap-2 mb-4">
                <div className="w-8 h-8 flex items-center justify-center shrink-0 mt-1">
                  <Image
                    src="/logo.png"
                    alt="Remoasset Logo"
                    width={32}
                    height={32}
                    className="object-contain"
                  />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mt-1">
                  Remoasset
                </h3>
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
            <div
              className="flex gap-3 pt-6 border-t border-gray-200 invoice-actions"
              data-pdf-hide
            >
              <Button
                variant="outline"
                onClick={handleDownload}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-primary-orange text-primary-orange hover:bg-orange-50 h-12 font-medium"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
