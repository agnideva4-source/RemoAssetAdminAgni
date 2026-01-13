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
import {
  ColumnVisibilityFilter,
  type ColumnDefinition,
} from "@/components/ui/ColumnVisibilityFilter";
import { useInvoices, useUpdateInvoiceStatus } from "@/lib/hooks/useInvoices";
import { Eye, Search, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState, useCallback } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";

// Column definitions for invoices table
const INVOICE_COLUMNS: ColumnDefinition[] = [
  { id: "invoiceNumber", label: "Invoice No.", defaultVisible: true },
  { id: "referenceNumber", label: "Reference No.", defaultVisible: false },
  { id: "customer", label: "Customer", defaultVisible: true },
  { id: "totalAmount", label: "Total Amount", defaultVisible: true },
  { id: "paymentMethod", label: "Payment Method", defaultVisible: false },
  { id: "status", label: "Status", defaultVisible: true },
  { id: "issuedDate", label: "Issued Date", defaultVisible: true },
  { id: "dueDate", label: "Due Date", defaultVisible: false },
  { id: "actions", label: "Actions", defaultVisible: true },
];

// Helper to get default column visibility
const getDefaultColumnVisibility = () => {
  const visibility: Record<string, boolean> = {};
  INVOICE_COLUMNS.forEach((column) => {
    visibility[column.id] = column.defaultVisible ?? true;
  });
  return visibility;
};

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
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(getDefaultColumnVisibility);
  const { data: invoices, isLoading, error } = useInvoices(statusFilter);
  const updateInvoiceStatus = useUpdateInvoiceStatus();
  const { user } = useCurrentUser();

  // Column visibility handlers
  const handleColumnVisibilityChange = useCallback((columnId: string, visible: boolean) => {
    setColumnVisibility((prev) => ({ ...prev, [columnId]: visible }));
  }, []);

  const handleResetColumns = useCallback(() => {
    setColumnVisibility(getDefaultColumnVisibility());
  }, []);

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
    <div className="py-3 sm:py-4 md:py-6 space-y-3 sm:space-y-4 md:space-y-6 w-full max-w-full overflow-hidden">
      {/* Search and Filter Bar */}
      <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 flex-wrap md:flex-nowrap">
        <div className="relative flex-1 min-w-0 max-w-md">
          <Search className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-7 sm:pl-9 md:pl-10 h-8 sm:h-9 text-xs sm:text-sm"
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
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[90px] sm:w-[110px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs sm:text-sm">All</SelectItem>
            <SelectItem value="pending" className="text-xs sm:text-sm">Pending</SelectItem>
            <SelectItem value="paid" className="text-xs sm:text-sm">Paid</SelectItem>
            <SelectItem value="unpaid" className="text-xs sm:text-sm">Unpaid</SelectItem>
          </SelectContent>
        </Select>
        <ColumnVisibilityFilter
          columns={INVOICE_COLUMNS}
          visibleColumns={columnVisibility}
          onColumnVisibilityChange={handleColumnVisibilityChange}
          onResetColumns={handleResetColumns}
        />
      </div>
      
      {/* Invoice count */}
      <div className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">
        {filteredInvoices.length} {filteredInvoices.length === 1 ? "invoice" : "invoices"}
      </div>

      {/* Invoices Table */}
      {filteredInvoices.length > 0 ? (
        <Card className="bg-white rounded-lg w-full max-w-full">
          <CardContent className="p-0 max-w-full overflow-hidden">
            <div className="w-full max-w-full overflow-x-auto">
              <Table className="w-full min-w-0">
                <TableHeader>
                  <TableRow>
                    {columnVisibility.invoiceNumber && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[100px]">
                        Invoice
                      </TableHead>
                    )}
                    {columnVisibility.referenceNumber && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[100px]">
                        Ref No.
                      </TableHead>
                    )}
                    {columnVisibility.customer && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[100px] sm:min-w-[120px] md:min-w-[120px] lg:min-w-[150px]">
                        Customer
                      </TableHead>
                    )}
                    {columnVisibility.totalAmount && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-right text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[60px] sm:min-w-[80px] md:min-w-[80px] lg:min-w-[100px]">
                        Amount
                      </TableHead>
                    )}
                    {columnVisibility.paymentMethod && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[100px]">
                        Payment
                      </TableHead>
                    )}
                    {columnVisibility.status && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm text-center font-semibold text-gray-900 min-w-[60px] sm:min-w-[80px] md:min-w-[80px] lg:min-w-[100px]">
                        Status
                      </TableHead>
                    )}
                    {columnVisibility.issuedDate && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[100px]">
                        Issued
                      </TableHead>
                    )}
                    {columnVisibility.dueDate && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[100px]">
                        Due
                      </TableHead>
                    )}
                    {columnVisibility.actions && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[50px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[120px]">
                        Actions
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id} className="hover:bg-gray-50">
                      {columnVisibility.invoiceNumber && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="font-medium text-[10px] sm:text-xs md:text-sm truncate">
                            {invoice.invoiceNumber}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.referenceNumber && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="text-[10px] sm:text-xs md:text-sm truncate">
                            {invoice.referenceNumber || "-"}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.customer && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="text-[10px] sm:text-xs md:text-sm truncate">{invoice.customerName}</div>
                          <div className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground truncate">
                            {invoice.customerEmail}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.totalAmount && (
                        <TableCell className="p-2 sm:p-3 md:p-4 text-right">
                          <div className="font-semibold text-[10px] sm:text-xs md:text-sm whitespace-nowrap">
                            {formatCurrency(invoice.total, invoice.currency)}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.paymentMethod && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="text-[10px] sm:text-xs md:text-sm capitalize truncate">
                            {invoice.paymentMethod || "-"}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.status && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <Badge
                            variant="outline"
                            className={`h-5 sm:h-6 md:h-8 rounded-full w-14 sm:w-20 md:w-24 text-[8px] sm:text-[10px] md:text-xs px-1 sm:px-2 py-0.5 uppercase ${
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
                      )}
                      {columnVisibility.issuedDate && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700 whitespace-nowrap">
                            {formatDate(invoice.issuedDate)}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.dueDate && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700 whitespace-nowrap">
                            {formatDate(invoice.paymentDueDate)}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.actions && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2">
                            <Button asChild size="sm" variant="outline" className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 p-0">
                              <Link href={`/invoices/${invoice.id}/preview`}>
                                <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                              </Link>
                            </Button>
                            {invoice.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleAcceptInvoice(invoice.id)}
                                  disabled={updateInvoiceStatus.isPending}
                                  className="h-6 sm:h-7 md:h-8 px-1 sm:px-2 text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                  <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRejectInvoice(invoice.id)}
                                  disabled={updateInvoiceStatus.isPending}
                                  className="h-6 sm:h-7 md:h-8 px-1 sm:px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <XCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                                </Button>
                              </>
                            )}
                            {invoice.status === "accepted" && (
                              <div className="text-[9px] sm:text-[10px] md:text-xs text-green-600">
                                ✓
                              </div>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : searchTerm || statusFilter ? (
        <div className="text-center py-8 sm:py-12 text-[10px] sm:text-xs md:text-sm text-muted-foreground">
          No invoices found matching your search.
        </div>
      ) : null}
    </div>
  );
}
