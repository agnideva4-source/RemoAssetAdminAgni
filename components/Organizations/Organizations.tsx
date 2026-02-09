"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/ui/PageHeader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useUpdateSiteAccess, useUsers } from "@/lib/hooks/useUsers";
import type { UserOrganization, User } from "@/lib/interface/users";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Crown,
  FileCheck,
  Filter,
  Loader2,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  User as UserIcon,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Fragment, useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/app/Providers/AuthProvider";

// Site access flow disabled - everyone has access (can be re-enabled when needed)
const SITE_ACCESS_ENABLED = false;

// Filter types
type OnboardingFilter = "all" | "onboarded" | "not_onboarded";
type KYBFilter = "all" | "verified" | "not_verified";
type MSAFilter = "all" | "completed" | "not_completed";
type StatusFilter = "all" | "active" | "inactive";
type SiteAccessFilter = "all" | "access_active" | "access_pending" | "access_inactive";

// Column definitions for organizations table
const ORGANIZATION_COLUMNS: ColumnDefinition[] = [
  { id: "organization", label: "Organization", defaultVisible: true },
  { id: "owner", label: "Owner", defaultVisible: true },
  { id: "contact", label: "Contact", defaultVisible: true },
  { id: "team", label: "Team", defaultVisible: true },
  ...(SITE_ACCESS_ENABLED ? [{ id: "access", label: "Site Access", defaultVisible: true }] : []),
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

// Helper to group users into organizations
function groupUsersIntoOrganizations(users: User[]): UserOrganization[] {
  const organizationMap = new Map<string, UserOrganization>();

  // First pass: identify organization owners (users without organizationOwnerId)
  users.forEach((user) => {
    if (!user.organizationOwnerId) {
      // This user is an organization owner
      organizationMap.set(user.cognitoUserId, {
        owner: user,
        teamMembers: [],
        totalMembers: 1, // Owner counts as 1
      });
    }
  });

  // Second pass: add team members to their organizations
  users.forEach((user) => {
    if (user.organizationOwnerId) {
      // This user belongs to an organization
      const org = organizationMap.get(user.organizationOwnerId);
      if (org) {
        org.teamMembers.push(user);
        org.totalMembers++;
      } else {
        // Owner not found in the list, create org with this user as pseudo-owner for display
        // This handles edge cases where owner data might not be loaded
        organizationMap.set(user.organizationOwnerId, {
          owner: user, // Use first team member as display
          teamMembers: [],
          totalMembers: 1,
        });
      }
    }
  });

  return Array.from(organizationMap.values());
}

export default function Organizations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(getDefaultColumnVisibility);
  const [expandedOrgs, setExpandedOrgs] = useState<Set<string>>(new Set());
  const [updatingAccess, setUpdatingAccess] = useState<Set<string>>(new Set());
  const router = useRouter();
  const { role, isSuperAdmin } = useAuth();
  const updateSiteAccess = useUpdateSiteAccess();

  // Filter states
  const [onboardingFilter, setOnboardingFilter] = useState<OnboardingFilter>("all");
  const [kybFilter, setKYBFilter] = useState<KYBFilter>("all");
  const [msaFilter, setMSAFilter] = useState<MSAFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [siteAccessFilter, setSiteAccessFilter] = useState<SiteAccessFilter>("all");

  const { data: users, isLoading, error } = useUsers();

  // Column visibility handlers
  const handleColumnVisibilityChange = useCallback((columnId: string, visible: boolean) => {
    setColumnVisibility((prev) => ({ ...prev, [columnId]: visible }));
  }, []);

  const handleResetColumns = useCallback(() => {
    setColumnVisibility(getDefaultColumnVisibility());
  }, []);

  // Toggle organization expansion
  const toggleOrgExpansion = useCallback((ownerId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedOrgs((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(ownerId)) {
        newSet.delete(ownerId);
      } else {
        newSet.add(ownerId);
      }
      return newSet;
    });
  }, []);

  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setOnboardingFilter("all");
    setKYBFilter("all");
    setMSAFilter("all");
    setStatusFilter("all");
    setSiteAccessFilter("all");
    setSearchTerm("");
  }, []);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      onboardingFilter !== "all" ||
      kybFilter !== "all" ||
      msaFilter !== "all" ||
      statusFilter !== "all" ||
      (SITE_ACCESS_ENABLED && siteAccessFilter !== "all") ||
      searchTerm !== ""
    );
  }, [onboardingFilter, kybFilter, msaFilter, statusFilter, siteAccessFilter, searchTerm]);

  // Count active filters (excluding search)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (onboardingFilter !== "all") count++;
    if (kybFilter !== "all") count++;
    if (msaFilter !== "all") count++;
    if (statusFilter !== "all") count++;
    if (SITE_ACCESS_ENABLED && siteAccessFilter !== "all") count++;
    return count;
  }, [onboardingFilter, kybFilter, msaFilter, statusFilter, siteAccessFilter]);

  // Group users into organizations and filter
  const filteredOrganizations = useMemo(() => {
    if (!users) return [];

    const organizations = groupUsersIntoOrganizations(users);

    return organizations.filter((org) => {
      const owner = org.owner;

      // Search filter - search in owner and team members
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        searchTerm === "" ||
        owner.firstName?.toLowerCase().includes(searchLower) ||
        owner.lastName?.toLowerCase().includes(searchLower) ||
        owner.email?.toLowerCase().includes(searchLower) ||
        owner.company?.toLowerCase().includes(searchLower) ||
        owner.phone?.toLowerCase().includes(searchLower) ||
        org.teamMembers.some(
          (member) =>
            member.firstName?.toLowerCase().includes(searchLower) ||
            member.lastName?.toLowerCase().includes(searchLower) ||
            member.email?.toLowerCase().includes(searchLower)
        );

      // Onboarding filter (based on owner)
      const isOnboarded = owner.onboardingData?.completed === true;
      const matchesOnboarding =
        onboardingFilter === "all" ||
        (onboardingFilter === "onboarded" && isOnboarded) ||
        (onboardingFilter === "not_onboarded" && !isOnboarded);

      // KYB filter (based on owner)
      const isKYBVerified = owner.onboardingData?.kyb?.verified === true;
      const matchesKYB =
        kybFilter === "all" ||
        (kybFilter === "verified" && isKYBVerified) ||
        (kybFilter === "not_verified" && !isKYBVerified);

      // MSA filter (based on owner)
      const isMSACompleted = owner.onboardingData?.msa?.completed === true;
      const matchesMSA =
        msaFilter === "all" ||
        (msaFilter === "completed" && isMSACompleted) ||
        (msaFilter === "not_completed" && !isMSACompleted);

      // Status filter (based on owner)
      const isActive = owner.status === 1;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive) ||
        (statusFilter === "inactive" && !isActive);

      // Site Access filter (based on owner's userStatus) - only when flow is enabled
      const userStatus = owner.userStatus || "pending";
      const matchesSiteAccess =
        !SITE_ACCESS_ENABLED ||
        siteAccessFilter === "all" ||
        (siteAccessFilter === "access_active" && userStatus === "active") ||
        (siteAccessFilter === "access_pending" && userStatus === "pending") ||
        (siteAccessFilter === "access_inactive" && userStatus === "inactive");

      return matchesSearch && matchesOnboarding && matchesKYB && matchesMSA && matchesStatus && matchesSiteAccess;
    });
  }, [users, searchTerm, onboardingFilter, kybFilter, msaFilter, statusFilter, siteAccessFilter]);

  // Stats
  const stats = useMemo(() => {
    if (!users) return { totalOrgs: 0, totalUsers: 0 };
    const organizations = groupUsersIntoOrganizations(users);
    return {
      totalOrgs: organizations.length,
      totalUsers: users.length,
    };
  }, [users]);

  const handleOrganizationClick = (userId: string) => {
    router.push(`/organizations/${userId}`);
  };

  // Check if current user is admin (not super admin)
  const isAdminOnly = role === "ADMIN" && !isSuperAdmin;

  // Handle site access toggle
  const handleSiteAccessToggle = useCallback(
    async (userId: string, currentStatus: string, e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent row click

      // Prevent admin users from enabling site access
      const isCurrentlyActive = currentStatus === "active";
      if (!isCurrentlyActive && isAdminOnly) {
        toast.error("Only super admin can grant site access.");
        return;
      }

      const newStatus = isCurrentlyActive ? "inactive" : "active";

      try {
        setUpdatingAccess((prev) => new Set(prev).add(userId));

        await updateSiteAccess.mutateAsync({
          userId,
          userStatus: newStatus,
        });

        toast.success(
          newStatus === "active"
            ? "Site access granted successfully. User will be notified via email."
            : "Site access revoked successfully."
        );
      } catch (error: unknown) {
        console.error("Failed to update site access:", error);
        const errorMessage =
          (error as { message?: string; response?: { data?: { message?: string } } })
            ?.message ||
          (error as { response?: { data?: { message?: string } } })?.response?.data
            ?.message ||
          "Failed to update site access";
        toast.error(errorMessage);
      } finally {
        setUpdatingAccess((prev) => {
          const newSet = new Set(prev);
          newSet.delete(userId);
          return newSet;
        });
      }
    },
    [updateSiteAccess, isAdminOnly]
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>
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
            icon: Building2,
            label: "Total Organizations",
            value: stats.totalOrgs,
          },
          {
            icon: Users,
            label: "Total Users",
            value: stats.totalUsers,
          },
        ]}
      />

      {/* Search and Filters */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-2 sm:p-3 md:p-4 lg:p-6 space-y-3">
          {/* Search Row */}
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4">
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, company..."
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

          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filters:</span>
            </div>

            {/* Onboarding Filter */}
            <Select value={onboardingFilter} onValueChange={(value) => setOnboardingFilter(value as OnboardingFilter)}>
              <SelectTrigger className="h-8 sm:h-9 w-auto min-w-[120px] sm:min-w-[140px] text-xs sm:text-sm bg-white/50 border-gray-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                <SelectValue placeholder="Onboarding" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Onboarding</SelectItem>
                <SelectItem value="onboarded">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Onboarded
                  </span>
                </SelectItem>
                <SelectItem value="not_onboarded">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-yellow-500" />
                    Not Onboarded
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* KYB Filter */}
            <Select value={kybFilter} onValueChange={(value) => setKYBFilter(value as KYBFilter)}>
              <SelectTrigger className="h-8 sm:h-9 w-auto min-w-[110px] sm:min-w-[130px] text-xs sm:text-sm bg-white/50 border-gray-200">
                <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                <SelectValue placeholder="KYB" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All KYB</SelectItem>
                <SelectItem value="verified">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Verified
                  </span>
                </SelectItem>
                <SelectItem value="not_verified">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    Not Verified
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* MSA Filter */}
            <Select value={msaFilter} onValueChange={(value) => setMSAFilter(value as MSAFilter)}>
              <SelectTrigger className="h-8 sm:h-9 w-auto min-w-[110px] sm:min-w-[130px] text-xs sm:text-sm bg-white/50 border-gray-200">
                <FileCheck className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                <SelectValue placeholder="MSA" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All MSA</SelectItem>
                <SelectItem value="completed">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Completed
                  </span>
                </SelectItem>
                <SelectItem value="not_completed">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-gray-400" />
                    Not Completed
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilter)}>
              <SelectTrigger className="h-8 sm:h-9 w-auto min-w-[100px] sm:min-w-[120px] text-xs sm:text-sm bg-white/50 border-gray-200">
                <UserIcon className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Active
                  </span>
                </SelectItem>
                <SelectItem value="inactive">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    Inactive
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* Site Access Filter - hidden when flow is disabled */}
            {SITE_ACCESS_ENABLED && (
              <Select value={siteAccessFilter} onValueChange={(value) => setSiteAccessFilter(value as SiteAccessFilter)}>
                <SelectTrigger className="h-8 sm:h-9 w-auto min-w-[120px] sm:min-w-[140px] text-xs sm:text-sm bg-white/50 border-gray-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                  <SelectValue placeholder="Site Access" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Access</SelectItem>
                  <SelectItem value="access_active">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-green-500" />
                      Access Active
                    </span>
                  </SelectItem>
                  <SelectItem value="access_pending">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Access Pending
                    </span>
                  </SelectItem>
                  <SelectItem value="access_inactive">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-red-500" />
                      Access Disabled
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            )}

            {/* Clear Filters Button */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex items-center gap-1 h-8 sm:h-9 px-2 sm:px-3 text-xs sm:text-sm text-muted-foreground hover:text-foreground hover:bg-gray-100 rounded-md transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}

            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="h-6 text-xs">
                {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} active
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Organizations Table */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="w-full overflow-x-auto">
            <Table className="w-full">
              <TableHeader>
                <TableRow className="bg-gray-50/80">
                  <TableHead className="w-10 p-2 sm:p-3 md:p-4" />
                  {columnVisibility.organization && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm font-semibold min-w-[180px]">Organization</TableHead>
                  )}
                  {columnVisibility.owner && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm font-semibold min-w-[150px]">Owner</TableHead>
                  )}
                  {columnVisibility.contact && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm font-semibold min-w-[180px]">Contact</TableHead>
                  )}
                  {columnVisibility.team && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm font-semibold min-w-[100px]">Team</TableHead>
                  )}
                  {SITE_ACCESS_ENABLED && columnVisibility.access && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm font-semibold min-w-[120px]">Site Access</TableHead>
                  )}
                  {columnVisibility.joined && (
                    <TableHead className="p-2 sm:p-3 md:p-4 text-sm font-semibold min-w-[100px]">Joined</TableHead>
                  )}
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrganizations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={Object.values(columnVisibility).filter(Boolean).length + 2} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Building2 className="h-8 w-8 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          {hasActiveFilters
                            ? "No organizations match your filters"
                            : "No organizations yet"}
                        </p>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={clearAllFilters}
                            className="text-xs text-primary hover:underline mt-1"
                          >
                            Clear all filters
                          </button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrganizations.map((org) => {
                    const isExpanded = expandedOrgs.has(org.owner.cognitoUserId);
                    const hasTeamMembers = org.teamMembers.length > 0;

                    return (
                      <Fragment key={org.owner.id}>
                        {/* Organization Row */}
                        <TableRow
                          className="hover:bg-primary/5 transition-colors cursor-pointer group"
                          onClick={() => handleOrganizationClick(org.owner.id)}
                        >
                          {/* Expand/Collapse Button */}
                          <TableCell className="p-2 sm:p-3 md:p-4">
                            {hasTeamMembers ? (
                              <button
                                type="button"
                                onClick={(e) => toggleOrgExpansion(org.owner.cognitoUserId, e)}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                )}
                              </button>
                            ) : (
                              <div className="w-6" />
                            )}
                          </TableCell>

                          {columnVisibility.organization && (
                            <TableCell className="p-2 sm:p-3 md:p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center group-hover:from-primary/30 group-hover:to-primary/20 transition-colors shrink-0">
                                  <Building2 className="h-5 w-5 text-primary" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-semibold text-sm text-gray-900 truncate">
                                    {org.owner.company || "Unnamed Organization"}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    {org.owner.onboardingData?.completed && (
                                      <Badge variant="outline" className="h-5 text-[10px] px-1.5 bg-green-50 text-green-700 border-green-200">
                                        Onboarded
                                      </Badge>
                                    )}
                                    {org.owner.onboardingData?.kyb?.verified && (
                                      <Badge variant="outline" className="h-5 text-[10px] px-1.5 bg-blue-50 text-blue-700 border-blue-200">
                                        KYB
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                          )}

                          {columnVisibility.owner && (
                            <TableCell className="p-2 sm:p-3 md:p-4">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                                  <Crown className="h-4 w-4 text-amber-600" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {org.owner.firstName} {org.owner.lastName}
                                  </p>
                                  <p className="text-xs text-muted-foreground">Owner</p>
                                </div>
                              </div>
                            </TableCell>
                          )}

                          {columnVisibility.contact && (
                            <TableCell className="p-2 sm:p-3 md:p-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="text-sm text-gray-700 truncate max-w-[150px] cursor-help">
                                        {org.owner.email}
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>{org.owner.email}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                {org.owner.phone && (
                                  <div className="flex items-center gap-1.5">
                                    <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                    <span className="text-xs text-muted-foreground">{org.owner.phone}</span>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                          )}

                          {columnVisibility.team && (
                            <TableCell className="p-2 sm:p-3 md:p-4">
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100">
                                  <Users className="h-3.5 w-3.5 text-muted-foreground" />
                                  <span className="text-sm font-medium">{org.totalMembers}</span>
                                </div>
                                {hasTeamMembers && (
                                  <span className="text-xs text-muted-foreground">
                                    (+{org.teamMembers.length} member{org.teamMembers.length > 1 ? "s" : ""})
                                  </span>
                                )}
                              </div>
                            </TableCell>
                          )}

                          {SITE_ACCESS_ENABLED && columnVisibility.access && (
                            <TableCell className="p-2 sm:p-3 md:p-4" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center gap-2">
                                {updatingAccess.has(org.owner.id) ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                ) : (
                                  <Switch
                                    checked={org.owner.userStatus === "active"}
                                    onCheckedChange={(_checked) => 
                                      handleSiteAccessToggle(
                                        org.owner.id, 
                                        org.owner.userStatus || "pending",
                                        { stopPropagation: () => {} } as React.MouseEvent
                                      )
                                    }
                                    disabled={updatingAccess.has(org.owner.id) || (org.owner.userStatus !== "active" && isAdminOnly)}
                                  />
                                )}
                                <Badge
                                  variant="outline"
                                  className={
                                    org.owner.userStatus === "active"
                                      ? "h-5 text-[10px] px-1.5 bg-green-50 text-green-700 border-green-200"
                                      : org.owner.userStatus === "inactive"
                                        ? "h-5 text-[10px] px-1.5 bg-red-50 text-red-700 border-red-200"
                                        : "h-5 text-[10px] px-1.5 bg-amber-50 text-amber-700 border-amber-200"
                                  }
                                >
                                  {org.owner.userStatus === "active" ? "Active" : org.owner.userStatus === "inactive" ? "Disabled" : "Pending"}
                                </Badge>
                              </div>
                            </TableCell>
                          )}

                          {columnVisibility.joined && (
                            <TableCell className="p-2 sm:p-3 md:p-4">
                              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Calendar className="h-3.5 w-3.5 shrink-0" />
                                <span>{formatDate(org.owner.createdAt)}</span>
                              </div>
                            </TableCell>
                          )}

                          <TableCell className="p-2 sm:p-3 md:p-4">
                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                          </TableCell>
                        </TableRow>

                        {/* Team Members Rows (Expanded) */}
                        {isExpanded && org.teamMembers.map((member) => (
                          <TableRow
                            key={member.id}
                            className="bg-gray-50/50 hover:bg-gray-100/50 transition-colors cursor-pointer"
                            onClick={() => handleOrganizationClick(member.id)}
                          >
                            <TableCell className="p-2 sm:p-3 md:p-4">
                              <div className="w-6 ml-2 border-l-2 border-gray-200 h-full" />
                            </TableCell>

                            {columnVisibility.organization && (
                              <TableCell className="p-2 sm:p-3 md:p-4">
                                <div className="flex items-center gap-3 pl-4">
                                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                                    <UserIcon className="h-4 w-4 text-gray-500" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm text-gray-700">
                                      {member.firstName} {member.lastName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {member.jobTitle || member.department || "Team Member"}
                                    </p>
                                  </div>
                                </div>
                              </TableCell>
                            )}

                            {columnVisibility.owner && (
                              <TableCell className="p-2 sm:p-3 md:p-4">
                                <Badge variant="outline" className="text-xs bg-gray-50">
                                  {member.role || "Member"}
                                </Badge>
                              </TableCell>
                            )}

                            {columnVisibility.contact && (
                              <TableCell className="p-2 sm:p-3 md:p-4">
                                <div className="flex items-center gap-1.5">
                                  <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                  <span className="text-sm text-gray-600 truncate max-w-[150px]">
                                    {member.email}
                                  </span>
                                </div>
                              </TableCell>
                            )}

                            {columnVisibility.team && (
                              <TableCell className="p-2 sm:p-3 md:p-4">
                                <span className="text-xs text-muted-foreground">—</span>
                              </TableCell>
                            )}

                            {SITE_ACCESS_ENABLED && columnVisibility.access && (
                              <TableCell className="p-2 sm:p-3 md:p-4">
                                <span className="text-xs text-muted-foreground">—</span>
                              </TableCell>
                            )}

                            {columnVisibility.joined && (
                              <TableCell className="p-2 sm:p-3 md:p-4">
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(member.createdAt)}
                                </span>
                              </TableCell>
                            )}

                            <TableCell className="p-2 sm:p-3 md:p-4">
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </TableCell>
                          </TableRow>
                        ))}
                      </Fragment>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      {filteredOrganizations.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Showing {filteredOrganizations.length} of {stats.totalOrgs} organizations ({stats.totalUsers} total users)
        </p>
      )}
    </div>
  );
}
