"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ColumnVisibilityFilter, type ColumnDefinition } from "@/components/ui/ColumnVisibilityFilter";
import { useInvoices, useUpdateInvoiceStatus } from "@/lib/hooks/useInvoices";
import type { Invoice } from "@/lib/api/invoices";
import { Eye, Search, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";
import { useUsers } from "@/lib/hooks/useUsers";

const INVOICE_COLUMNS: ColumnDefinition[] = [
  { id: "invoiceNumber", label: "Invoice No.", defaultVisible: true },
  { id: "referenceNumber", label: "Reference No.", defaultVisible: false },
  { id: "customer", label: "Customer", defaultVisible: true },
  { id: "organization", label: "Organization", defaultVisible: true },
  { id: "totalAmount", label: "Total Amount", defaultVisible: true },
  { id: "paymentMethod", label: "Payment Method", defaultVisible: false },
  { id: "status", label: "Status", defaultVisible: true },
  { id: "issuedDate", label: "Issued Date", defaultVisible: true },
  { id: "dueDate", label: "Due Date", defaultVisible: false },
  { id: "actions", label: "Actions", defaultVisible: true },
];

const getDefaultColumnVisibility = () =>
  Object.fromEntries(INVOICE_COLUMNS.map(col => [col.id, col.defaultVisible ?? true]));

const statusConfig = {
  pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-300", label: "Pending" },
  paid: { color: "bg-green-100 text-green-800 border-green-300", label: "Paid" },
  unpaid: { color: "bg-red-100 text-red-800 border-red-300", label: "Unpaid" },
  accepted: { color: "bg-green-100 text-green-800 border-green-300", label: "Paid" },
  rejected: { color: "bg-red-100 text-red-800 border-red-300", label: "Unpaid" },
};

type StatusFilter = "paid" | "unpaid" | "pending" | "accepted" | "rejected" | undefined;

export default function Invoices() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(undefined);
  const [organizationFilter, setOrganizationFilter] = useState<string | undefined>(undefined);
  const [columnVisibility, setColumnVisibility] = useState(getDefaultColumnVisibility);

  const { data: invoices, isLoading, error } = useInvoices(statusFilter);
  const { data: users } = useUsers();
  const updateInvoiceStatus = useUpdateInvoiceStatus();
  const { user } = useCurrentUser();

  const { getOrganizationName, organizations } = useMemo(() => {
    const mapping = new Map<string, string>();
    users?.forEach(user => {
      const orgName = user.company || `${user.firstName} ${user.lastName}` || 'Unknown Organization';
      if (user.cognitoUserId) mapping.set(user.cognitoUserId, orgName);
      mapping.set(user.id, orgName);
    });

    const getOrgName = (invoice: Invoice) =>
      mapping.get(invoice.userId) || invoice.customerName || 'Unknown Organization';

    const orgs = invoices ? [...new Set(invoices.map(getOrgName))].sort() : [];

    return { getOrganizationName: getOrgName, organizations: orgs };
  }, [users, invoices]);

  const handleColumnVisibilityChange = useCallback((columnId: string, visible: boolean) => {
    setColumnVisibility(prev => ({ ...prev, [columnId]: visible }));
  }, []);

  const handleResetColumns = useCallback(() => setColumnVisibility(getDefaultColumnVisibility()), []);

  const filteredInvoices = useMemo(() => {
    if (!invoices) return [];
    const searchLower = searchTerm.toLowerCase();
    return invoices.filter(invoice => {
      const matchesSearch = !searchTerm || [
        invoice.invoiceNumber, invoice.customerName,
        invoice.customerEmail, invoice.referenceNumber
      ].some(field => field?.toLowerCase().includes(searchLower));

      const matchesOrg = !organizationFilter || getOrganizationName(invoice) === organizationFilter;
      return matchesSearch && matchesOrg;
    });
  }, [invoices, searchTerm, organizationFilter, getOrganizationName]);

  const formatCurrency = useCallback((amount: number, currency = "USD") =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 }).format(amount), []);

  const formatDate = useCallback((dateString: string) =>
    new Date(dateString).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }), []);

  const renderTableHeader = (columnId: string, label: string, className = "") =>
    columnVisibility[columnId] && (
      <TableHead className={`p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[100px] ${className}`}>
        {label}
      </TableHead>
    );

  const renderTableCell = (columnId: string, content: React.ReactNode) =>
    columnVisibility[columnId] && (
      <TableCell className="p-2 sm:p-3 md:p-4">{content}</TableCell>
    );

  const handleInvoiceStatusChange = useCallback(async (invoiceId: string, status: "accepted" | "rejected") => {
    if (!user) return toast.error("User information not available");

    try {
      await updateInvoiceStatus.mutateAsync({
        invoiceId,
        payload: { status, acceptedBy: user.email || user.userId || "admin" },
      });
    } catch (error) {
      console.error(`Failed to ${status} invoice:`, error);
    }
  }, [user, updateInvoiceStatus]);

  if (isLoading || error) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className={error ? "text-destructive" : "text-muted-foreground"}>
            {error ? `Error loading invoices: ${error.message}` : "Loading invoices..."}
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
        <Select value={statusFilter || "all"} onValueChange={(value) => setStatusFilter(value === "all" ? undefined : value as StatusFilter)}>
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[90px] sm:w-[110px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs sm:text-sm">All</SelectItem>
            {Object.keys(statusConfig).map(status => (
              <SelectItem key={status} value={status} className="text-xs sm:text-sm">
                {statusConfig[status as keyof typeof statusConfig].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={organizationFilter || "all"} onValueChange={(value) => setOrganizationFilter(value === "all" ? undefined : value)}>
          <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[120px] sm:w-[140px] md:w-[160px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
            <SelectValue placeholder="Organization" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs sm:text-sm">All Organizations</SelectItem>
            {organizations.map(org => (
              <SelectItem key={org} value={org} className="text-xs sm:text-sm">{org}</SelectItem>
            ))}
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
                    {renderTableHeader("invoiceNumber", "Invoice")}
                    {renderTableHeader("referenceNumber", "Ref No.")}
                    {renderTableHeader("customer", "Customer", "min-w-[100px] sm:min-w-[120px] md:min-w-[120px] lg:min-w-[150px]")}
                    {renderTableHeader("organization", "Organization", "min-w-[100px] sm:min-w-[120px] md:min-w-[120px] lg:min-w-[150px]")}
                    {renderTableHeader("totalAmount", "Amount", "text-right min-w-[60px] sm:min-w-[80px] md:min-w-[80px] lg:min-w-[100px]")}
                    {renderTableHeader("paymentMethod", "Payment")}
                    {renderTableHeader("status", "Status", "text-center min-w-[60px] sm:min-w-[80px] md:min-w-[80px] lg:min-w-[100px]")}
                    {renderTableHeader("issuedDate", "Issued")}
                    {renderTableHeader("dueDate", "Due")}
                    {renderTableHeader("actions", "Actions", "min-w-[50px] sm:min-w-[80px] md:min-w-[90px] lg:min-w-[120px]")}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => {
                    const status = statusConfig[invoice.status as keyof typeof statusConfig] || statusConfig.pending;
                    return (
                      <TableRow key={invoice.id} className="hover:bg-gray-50">
                        {renderTableCell("invoiceNumber",
                          <div className="font-medium text-[10px] sm:text-xs md:text-sm truncate">{invoice.invoiceNumber}</div>
                        )}
                        {renderTableCell("referenceNumber",
                          <div className="text-[10px] sm:text-xs md:text-sm truncate">{invoice.referenceNumber || "-"}</div>
                        )}
                        {renderTableCell("customer",
                          <>
                            <div className="text-[10px] sm:text-xs md:text-sm truncate">{invoice.customerName}</div>
                            <div className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground truncate">{invoice.customerEmail}</div>
                          </>
                        )}
                        {renderTableCell("organization",
                          <div className="text-[10px] sm:text-xs md:text-sm truncate">{getOrganizationName(invoice)}</div>
                        )}
                        {columnVisibility.totalAmount && (
                          <TableCell className="p-2 sm:p-3 md:p-4 text-right">
                            <div className="font-semibold text-[10px] sm:text-xs md:text-sm whitespace-nowrap">
                              {formatCurrency(invoice.total, invoice.currency)}
                            </div>
                          </TableCell>
                        )}
                        {renderTableCell("paymentMethod",
                          <div className="text-[10px] sm:text-xs md:text-sm capitalize truncate">{invoice.paymentMethod || "-"}</div>
                        )}
                        {renderTableCell("status",
                          <Badge variant="outline" className={`h-5 sm:h-6 md:h-8 rounded-full w-14 sm:w-20 md:w-24 text-[8px] sm:text-[10px] md:text-xs px-1 sm:px-2 py-0.5 uppercase ${status.color}`}>
                            {status.label}
                          </Badge>
                        )}
                        {renderTableCell("issuedDate",
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700 whitespace-nowrap">{formatDate(invoice.issuedDate)}</div>
                        )}
                        {renderTableCell("dueDate",
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700 whitespace-nowrap">{formatDate(invoice.paymentDueDate)}</div>
                        )}
                        {renderTableCell("actions",
                          <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2">
                            <Button asChild size="sm" variant="outline" className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 p-0">
                              <Link href={`/invoices/${invoice.id}/preview`}>
                                <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                              </Link>
                            </Button>
                            {invoice.status === "pending" && (
                              <>
                                <Button size="sm" variant="outline" onClick={() => handleInvoiceStatusChange(invoice.id, "accepted")} disabled={updateInvoiceStatus.isPending} className="h-6 sm:h-7 md:h-8 px-1 sm:px-2 text-green-600 hover:text-green-700 hover:bg-green-50">
                                  <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleInvoiceStatusChange(invoice.id, "rejected")} disabled={updateInvoiceStatus.isPending} className="h-6 sm:h-7 md:h-8 px-1 sm:px-2 text-red-600 hover:text-red-700 hover:bg-red-50">
                                  <XCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                                </Button>
                              </>
                            )}
                            {invoice.status === "accepted" && <div className="text-[9px] sm:text-[10px] md:text-xs text-green-600">✓</div>}
                          </div>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : searchTerm || statusFilter || organizationFilter ? (
        <div className="text-center py-8 sm:py-12 text-[10px] sm:text-xs md:text-sm text-muted-foreground">
          No invoices found matching your search.
        </div>
      ) : null}
    </div>
  );
}
