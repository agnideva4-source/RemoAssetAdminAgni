"use client";

import { useState } from "react";
import { Eye, FileText, Search } from "lucide-react";
import Link from "next/link";
import { useQuotes } from "@/lib/hooks/useQuotes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const statusColors = {
  draft: "bg-gray-100 text-gray-800 border-gray-300",
  sent: "bg-blue-100 text-blue-800 border-blue-300",
  accepted: "bg-green-100 text-green-800 border-green-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
};

const statusLabels = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  rejected: "Rejected",
};

export default function Quotes() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: quotes, isLoading, error } = useQuotes();

  // Filter quotes based on search term
  const filteredQuotes =
    quotes?.filter(
      (quote) =>
        quote.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.organizationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.quoteId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.emailAddress.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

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
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-muted-foreground">Loading quotes...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-destructive">
            Error loading quotes: {error.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-6">
      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search quotes by client, organization, quote ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredQuotes.length} {filteredQuotes.length === 1 ? "quote" : "quotes"}
        </div>
      </div>

      {/* Quotes Table */}
      {filteredQuotes.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>All Quotes</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50/50">
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Quote ID
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Client
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Organization
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Email
                    </th>
                    <th className="text-right p-4 text-sm font-semibold text-gray-900">
                      Grand Total
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Date
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotes.map((quote) => (
                    <tr
                      key={quote.id}
                      className="border-b hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="font-medium text-sm">{quote.quoteId}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm">{quote.clientName}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm">{quote.organizationName}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-muted-foreground">
                          {quote.emailAddress}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="font-semibold text-sm">
                          {formatCurrency(quote.grandTotal)}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge
                          variant="outline"
                          className={`${statusColors[quote.status]} text-xs`}
                        >
                          {statusLabels[quote.status]}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-muted-foreground">
                          {formatDate(quote.quoteDate || quote.createdAt)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <Link href={`/quotes/${quote.id}`}>
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          {searchTerm
            ? "No quotes found matching your search."
            : "No quotes available."}
        </div>
      )}
    </div>
  );
}
