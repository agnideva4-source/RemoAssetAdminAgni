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
import { useQuotes } from "@/lib/hooks/useQuotes";
import { Eye, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const statusColors = {
  draft: "bg-gray-100 text-black border-gray-300",
  saved: "bg-green-100 text-green-800 border-green-300",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  sent: "Sent",
};

export default function Quotes() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: quotes, isLoading, error } = useQuotes();

  // Filter quotes based on search term
  const filteredQuotes =
    quotes?.filter(
      (quote) =>
        quote.organizationName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        quote.quoteId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.id?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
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

  // Calculate validity (days remaining or "Expired")
  const getValidity = (validityDate: string) => {
    if (!validityDate) return "Not set";
    const expiryDate = new Date(validityDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return "Expired";
    }
    if (diffDays === 0) {
      return "Expires today";
    }
    return `${diffDays} ${diffDays === 1 ? "day" : "days"}`;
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
            placeholder="Search quotes by organization or quote ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredQuotes.length}{" "}
          {filteredQuotes.length === 1 ? "quote" : "quotes"}
        </div>
      </div>

      {/* Quotes Table */}
      {filteredQuotes.length > 0 ? (
        <Card className="bg-white rounded-lg">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Quote ID
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Organization
                  </TableHead>
                  <TableHead className="p-4 text-right text-sm font-semibold text-gray-900">
                    Total Value
                  </TableHead>
                  <TableHead className="p-4 text-sm w-32 text-center font-semibold text-gray-900">
                    Status
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Quote Dated
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Validity
                  </TableHead>
                  <TableHead className="p-4 text-sm font-semibold text-gray-900">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuotes.map((quote) => {
                  const validity = getValidity(quote.quoteValidity);
                  return (
                    <TableRow
                      key={quote.id}
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => router.push(`/quotes/${quote.id}/preview`)}
                    >
                      <TableCell className="p-4">
                        <div className="font-medium text-sm">
                          #
                          {quote.quoteId?.replace(/^#/, "") ||
                            quote.id ||
                            "N/A"}
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <div className="text-sm">{quote.organizationName}</div>
                      </TableCell>
                      <TableCell className="p-4 text-right">
                        <div className="font-semibold text-sm">
                          {formatCurrency(quote.grandTotal)}
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge
                          variant="outline"
                          className={`h-10 rounded-full w-32 text-xs px-3 py-1 uppercase ${
                            statusColors[
                              quote.status as keyof typeof statusColors
                            ] || statusColors.draft
                          }`}
                        >
                          {statusLabels[
                            quote.status as keyof typeof statusLabels
                          ] || quote.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4">
                        <div className="text-sm text-gray-700">
                          {formatDate(quote.quoteDate || quote.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <div
                          className={`text-sm ${
                            validity === "Expired"
                              ? "text-red-600"
                              : "text-gray-700"
                          }`}
                        >
                          {validity}
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <Button asChild>
                          <Link href={`/quotes/${quote.id}/preview`}>
                            <Eye className="h-4 w-4 mr-1" />
                            Preview
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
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
