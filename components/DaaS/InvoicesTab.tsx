"use client";

import { useMemo } from "react";
import { useDaasInvoices } from "@/lib/hooks/useDaas";
import type { OrganizationRentalOverview, RentalInvoice } from "@/lib/api/daas";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Calendar, DollarSign } from "lucide-react";

interface InvoicesTabProps {
  organization: OrganizationRentalOverview;
}

const statusColors = {
  paid: "bg-green-500/10 text-green-700 border-green-200",
  pending: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  overdue: "bg-red-500/10 text-red-700 border-red-200",
  cancelled: "bg-gray-500/10 text-gray-700 border-gray-200",
};

function InvoiceRow({ invoice }: { invoice: RentalInvoice }) {
  const periodStart = new Date(invoice.period.start);
  const periodEnd = new Date(invoice.period.end);

  return (
    <div className="p-5 border rounded-lg hover:bg-accent/50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h4 className="font-semibold">{invoice.invoiceNumber}</h4>
            <p className="text-sm text-muted-foreground">{invoice.deviceName}</p>
          </div>
        </div>
        <Badge variant="outline" className={statusColors[invoice.status]}>
          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
            <DollarSign className="h-3 w-3" />
            Amount
          </div>
          <p className="font-semibold">
            {invoice.amount.toFixed(2)} {invoice.currency}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
            <Calendar className="h-3 w-3" />
            Period
          </div>
          <p className="font-semibold text-xs">
            {periodStart.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
            <Calendar className="h-3 w-3" />
            {invoice.status === "paid" ? "Paid On" : "Due Date"}
          </div>
          <p className="font-semibold text-xs">
            {invoice.paidAt
              ? new Date(invoice.paidAt).toLocaleDateString()
              : periodEnd.toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export function InvoicesTab({ organization }: InvoicesTabProps) {
  const { data, isLoading } = useDaasInvoices(organization.userId);

  const invoices = data?.data || [];
  const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const paidInvoices = invoices.filter((inv) => inv.status === "paid").length;

  const skeletonKeys = useMemo(() => Array.from({ length: 5 }, (_, i) => `invoice-skeleton-${i}`), []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-3">
        {skeletonKeys.map((key) => (
          <Skeleton key={key} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileText className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Invoices Found</h3>
        <p className="text-sm text-muted-foreground">
          There are no rental invoices for this organization yet.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Total Invoices</p>
          <p className="text-2xl font-bold">{invoices.length}</p>
        </div>
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Paid</p>
          <p className="text-2xl font-bold">{paidInvoices}</p>
        </div>
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
          <p className="text-2xl font-bold">${totalAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Invoices List */}
      <div className="space-y-3">
        {invoices.map((invoice) => (
          <InvoiceRow key={invoice.id} invoice={invoice} />
        ))}
      </div>
    </div>
  );
}

