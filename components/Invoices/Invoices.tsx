"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInvoices, useUpdateInvoiceStatus } from "@/lib/hooks/useInvoices";
import { Eye, Search, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";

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

export default function Invoices() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "paid" | "unpaid" | "pending" | "accepted" | "rejected" | undefined
  >(undefined);
  const { data: invoices, isLoading, error } = useInvoices(statusFilter);
  const updateInvoiceStatus = useUpdateInvoiceStatus();
  const { user } = useCurrentUser();

  // Filter invoices based on search term
  const filteredInvoices =
    invoices?.filter(
      (invoice) =>
        invoice.invoiceNumber
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        invoice.customerName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        invoice.customerEmail
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        invoice.referenceNumber
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase())
    ) || [];

  // Format currency
  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Format date as "DD MMM YYYY" (e.g., "01 Nov 2025")
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleAcceptInvoice = async (invoiceId: string) => {
    if (!user) {
      toast.error("User information not available");
      return;
    }

    try {
      await updateInvoiceStatus.mutateAsync({
        invoiceId,
        payload: {
          status: "accepted",
          acceptedBy: user.email || user.userId || "admin",
        },
      });
    } catch (error) {
      console.error("Failed to accept invoice:", error);
    }
  };

  const handleRejectInvoice = async (invoiceId: string) => {
    if (!user) {
      toast.error("User information not available");
      return;
    }

    try {
      await updateInvoiceStatus.mutateAsync({
        invoiceId,
        payload: {
          status: "rejected",
          acceptedBy: user.email || user.userId || "admin",
        },
      });
    } catch (error) {
      console.error("Failed to reject invoice:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-muted-foreground">Loading invoices...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-destructive">
            Error loading invoices: {error.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-6">
      {/* Search and Filter Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search invoices by number, customer, or reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={statusFilter || "all"}
          onValueChange={(value) => {
            setStatusFilter(
              value === "all"
                ? undefined
                : (value as
                    | "paid"
                    | "unpaid"
                    | "pending"
                    | "accepted"
                    | "rejected")
            );
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Invoices</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="unpaid">Unpaid</SelectItem>
            <SelectItem value="accepted">Paid</SelectItem>
            <SelectItem value="rejected">Unpaid</SelectItem>
          </SelectContent>
        </Select>
        <div className="text-sm text-muted-foreground">
          {filteredInvoices.length}{" "}
          {filteredInvoices.length === 1 ? "invoice" : "invoices"}
        </div>
      </div>

      {/* Invoices Table */}
      {filteredInvoices.length > 0 ? (
        <Card className="bg-white rounded-lg">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Invoice No.
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Reference No.
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Customer
                  </TableHead>
                  <TableHead className="p-4 text-right text-sm font-semibold text-gray-900">
                    Total Amount
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Payment Method
                  </TableHead>
                  <TableHead className="p-4 text-sm w-32 text-center font-semibold text-gray-900">
                    Status
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Issued Date
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Due Date
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id} className="hover:bg-gray-50">
                    <TableCell className="p-4">
                      <div className="font-medium text-sm">
                        {invoice.invoiceNumber}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">
                        {invoice.referenceNumber || "-"}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm">{invoice.customerName}</div>
                      <div className="text-xs text-muted-foreground">
                        {invoice.customerEmail}
                      </div>
                    </TableCell>
                    <TableCell className="p-4 text-right">
                      <div className="font-semibold text-sm">
                        {formatCurrency(invoice.total, invoice.currency)}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm capitalize">
                        {invoice.paymentMethod || "-"}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <Badge
                        variant="outline"
                        className={`h-10 rounded-full w-32 text-xs px-3 py-1 uppercase ${
                          statusColors[
                            invoice.status as keyof typeof statusColors
                          ] || statusColors.pending
                        }`}
                      >
                        {statusLabels[
                          invoice.status as keyof typeof statusLabels
                        ] || invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm text-gray-700">
                        {formatDate(invoice.issuedDate)}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="text-sm text-gray-700">
                        {formatDate(invoice.paymentDueDate)}
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="flex items-center gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/invoices/${invoice.id}/preview`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        {invoice.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAcceptInvoice(invoice.id)}
                              disabled={updateInvoiceStatus.isPending}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Mark as Paid
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRejectInvoice(invoice.id)}
                              disabled={updateInvoiceStatus.isPending}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Mark as Unpaid
                            </Button>
                          </>
                        )}
                        {invoice.status === "accepted" && (
                          <div className="text-xs text-green-600">
                            Paid
                            {invoice.acceptedAt && (
                              <div className="text-muted-foreground">
                                {formatDate(invoice.acceptedAt)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          {searchTerm || statusFilter
            ? "No invoices found matching your search."
            : "No invoices available."}
        </div>
      )}
    </div>
  );
}
