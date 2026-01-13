"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ColumnVisibilityFilter,
  type ColumnDefinition,
} from "@/components/ui/ColumnVisibilityFilter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useUsers } from "@/lib/hooks/useUsers";
import {
  Building2,
  Calendar,
  ChevronRight,
  Mail,
  Phone,
  Search,
  User,
  Users,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useCallback } from "react";

// Column definitions for organizations table
const ORGANIZATION_COLUMNS: ColumnDefinition[] = [
  { id: "organization", label: "Organization", defaultVisible: true },
  { id: "contact", label: "Contact", defaultVisible: true },
  { id: "phone", label: "Phone", defaultVisible: true },
  { id: "joined", label: "Joined", defaultVisible: false },
];

// Helper to get default column visibility
const getDefaultColumnVisibility = () => {
  const visibility: Record<string, boolean> = {};
  ORGANIZATION_COLUMNS.forEach((column) => {
    visibility[column.id] = column.defaultVisible ?? true;
  });
  return visibility;
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Organizations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(getDefaultColumnVisibility);
  const router = useRouter();

  const { data: users, isLoading, error } = useUsers();

  // Column visibility handlers
  const handleColumnVisibilityChange = useCallback((columnId: string, visible: boolean) => {
    setColumnVisibility((prev) => ({ ...prev, [columnId]: visible }));
  }, []);

  const handleResetColumns = useCallback(() => {
    setColumnVisibility(getDefaultColumnVisibility());
  }, []);

  // Filter users based on search
  const filteredUsers = useMemo(() => {
    if (!users) return [];

    return users.filter((user) => {
      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        searchTerm === "" ||
        user.firstName?.toLowerCase().includes(searchLower) ||
        user.lastName?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower) ||
        user.company?.toLowerCase().includes(searchLower) ||
        user.phone?.toLowerCase().includes(searchLower);

      return matchesSearch;
    });
  }, [users, searchTerm]);

  // Stats
  const stats = useMemo(() => {
    if (!users) return { total: 0 };
    return {
      total: users.length,
    };
  }, [users]);

  const handleOrganizationClick = (userId: string) => {
    router.push(`/organizations/${userId}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>

        {/* Table Skeleton */}
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-10 w-full mb-4" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-4">
          <XCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h3 className="text-lg font-semibold">Failed to load organizations</h3>
          <p className="text-muted-foreground">
            {error instanceof Error ? error.message : "An error occurred"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Organizations"
        description="View and manage all registered organizations"
        stats={[
          {
            icon: Users,
            label: "Total Organizations",
            value: stats.total,
          },
        ]}
      />

      {/* Search */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-2 sm:p-3 md:p-4 lg:p-6">
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4">
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 sm:pl-9 md:pl-11 h-9 sm:h-10 md:h-10 lg:h-12 text-sm sm:text-base md:text-base border-2 border-gray-200 focus:border-primary transition-all duration-200 bg-white/50"
              />
            </div>
            <ColumnVisibilityFilter
              columns={ORGANIZATION_COLUMNS}
              visibleColumns={columnVisibility}
              onColumnVisibilityChange={handleColumnVisibilityChange}
              onResetColumns={handleResetColumns}
            />
          </div>
        </CardContent>
      </Card>

      {/* Organizations Table */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="w-full overflow-x-auto">
            <Table className="w-full table-fixed">
              <TableHeader>
                <TableRow className="bg-gray-50/80">
                  {columnVisibility.organization && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm sm:text-base md:text-sm font-semibold min-w-[120px] sm:min-w-[160px] md:min-w-[200px]">Organization</TableHead>
                  )}
                  {columnVisibility.contact && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm sm:text-base md:text-sm font-semibold min-w-[140px] sm:min-w-[180px] md:min-w-[200px]">Contact</TableHead>
                  )}
                  {columnVisibility.phone && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm sm:text-base md:text-sm font-semibold min-w-[100px] sm:min-w-[120px] md:min-w-[140px]">Phone</TableHead>
                  )}
                  {columnVisibility.joined && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm sm:text-base md:text-sm font-semibold min-w-[90px] sm:min-w-[100px] md:min-w-[110px]">Joined</TableHead>
                  )}
                  <TableHead className="font-semibold w-6 sm:w-8 md:w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={Object.values(columnVisibility).filter(Boolean).length + 1} className="h-24 sm:h-32 text-center">
                      <div className="flex flex-col items-center gap-1 sm:gap-2">
                        <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
                        <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">
                          {searchTerm
                            ? "No organizations found"
                            : "No organizations yet"}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow
                      key={user.id}
                      className="hover:bg-primary/5 transition-colors cursor-pointer group"
                      onClick={() => handleOrganizationClick(user.id)}
                    >
                      {columnVisibility.organization && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
                            <div className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
                              <Building2 className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-primary" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm sm:text-base md:text-sm text-gray-900 truncate">
                                {user.company || "N/A"}
                              </p>
                              <p className="text-xs sm:text-sm md:text-sm text-muted-foreground flex items-center gap-0.5 sm:gap-1 truncate">
                                <User className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
                                {user.firstName} {user.lastName}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.contact && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 min-w-0">
                            <Mail className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-muted-foreground shrink-0" />
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="text-sm sm:text-base md:text-sm text-gray-700 truncate min-w-0 flex-1 cursor-help">
                                  {user.email}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs break-all">{user.email}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.phone && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2">
                            <Phone className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-muted-foreground shrink-0" />
                            <span className="text-sm sm:text-base md:text-sm text-gray-700 truncate">
                              {user.phone || "N/A"}
                            </span>
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.joined && (
                        <TableCell className="p-2 sm:p-3 md:p-4">
                          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 text-sm sm:text-base md:text-sm text-muted-foreground whitespace-nowrap">
                            <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 shrink-0" />
                            <span className="min-w-0">{formatDate(user.createdAt)}</span>
                          </div>
                        </TableCell>
                      )}
                      <TableCell className="p-2 sm:p-3 md:p-4">
                        <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      {filteredUsers.length > 0 && (
        <p className="text-xs sm:text-sm md:text-sm text-muted-foreground text-center">
          Showing {filteredUsers.length} of {users?.length || 0} organizations
        </p>
      )}
    </div>
  );
}

