"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useDeviceRequests,
  useUpdateDeviceRequestStatus,
} from "@/lib/hooks/useDeviceRequests";
import { useDevices } from "@/lib/hooks/useDevices";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import {
  Building2,
  FileText,
  Search,
  TrendingUp,
  Users,
  XCircle
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import DeviceRequestCard from "./DeviceRequestCard";
import OrganizationCard from "./OrganizationCard";

type ViewMode = "organizations" | "requests";
type FilterStatus = "all" | "pending" | "quoted" | "rejected" | "completed";

export default function RequestedDevices() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("organizations");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedOrg, setExpandedOrg] = useState<string | null>(null);
  const [selectedRequestForReject, setSelectedRequestForReject] =
    useState<DeviceRequestWithUser | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [quoteLoadingRequestId, setQuoteLoadingRequestId] = useState<string | null>(null);

  // Close expanded organization when filters change
  // biome-ignore lint/correctness/useExhaustiveDependencies: Both filterStatus and searchTerm are needed to close expanded org on any filter change
  useEffect(() => {
    setExpandedOrg(null);
  }, [filterStatus, searchTerm]);

  const { data: deviceRequests, isLoading: requestsLoading } =
    useDeviceRequests();
  const { data: organizations, isLoading: orgsLoading } = useOrganizations();
  const { isLoading: devicesLoading } = useDevices();
  const updateStatus = useUpdateDeviceRequestStatus();

  const isLoading = requestsLoading || orgsLoading || devicesLoading;

  // Filter to only regular (non-custom, non-refurbished) device requests and sort by newest first
  const regularDeviceRequests = useMemo(() => {
    if (!deviceRequests) return [];
    return deviceRequests
      .filter((request) => request.custom !== true && request.orderType !== "refurbished")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [deviceRequests]);

  // Group device requests by organization
  const requestsByOrganization = useMemo(() => {
    if (!regularDeviceRequests) return {};

    return regularDeviceRequests.reduce((acc, request) => {
      const orgName = request.organizationName || "Unassigned";
      const orgId = orgName; // Use organization name as the key

      if (!acc[orgId]) {
        acc[orgId] = {
          name: orgName,
          requests: [],
        };
      }
      acc[orgId].requests.push(request);
      return acc;
    }, {} as Record<string, { name: string; requests: typeof regularDeviceRequests }>);
  }, [regularDeviceRequests]);

  // Filter requests based on status and search term
  const filteredRequests = useMemo(() => {
    if (!regularDeviceRequests) return [];

    return regularDeviceRequests.filter((request) => {
      const matchesStatus =
        filterStatus === "all" || request.status === filterStatus;
      const matchesSearch =
        searchTerm === "" ||
        request.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.organizationName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        request.additionalNotes
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (request.custom &&
          request.deviceType?.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesStatus && matchesSearch;
    });
  }, [regularDeviceRequests, filterStatus, searchTerm]);

  // Filter organizations based on search term and status filter
  const filteredOrganizations = useMemo(() => {
    if (!organizations) return [];

    return organizations.filter((org) => {
      const matchesSearch =
        searchTerm === "" ||
        org.name.toLowerCase().includes(searchTerm.toLowerCase());

      // Only include organizations that have regular (non-custom, non-refurbished) requests matching the filter
      const matchingRequests = regularDeviceRequests.filter((request) => {
        if (request.organizationName !== org.name) return false;

        const matchesStatus =
          filterStatus === "all" || request.status === filterStatus;

        const matchesSearchTerm =
          searchTerm === "" ||
          request.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.organizationName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          request.additionalNotes
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (request.custom &&
            request.deviceType
              ?.toLowerCase()
              .includes(searchTerm.toLowerCase()));

        return matchesStatus && matchesSearchTerm;
      });

      return matchesSearch && matchingRequests.length > 0;
    });
  }, [organizations, searchTerm, filterStatus, regularDeviceRequests]);

  const handleQuoteClick = (request: DeviceRequestWithUser) => {
    // Set loading state immediately
    setQuoteLoadingRequestId(request.id);
    // Navigate to the quote page instead of opening a dialog
    router.push(`/requested-devices/${request.id}/quote`);
  };

  const handleViewDetails = (request: DeviceRequestWithUser) => {
    // Navigate to the request details/status page
    router.push(`/requested-devices/${request.id}`);
  };

  const handleRejectClick = (request: DeviceRequestWithUser) => {
    setSelectedRequestForReject(request);
    setRejectionReason("");
  };

  const handleSendReject = () => {
    if (selectedRequestForReject) {
      // Validate that review notes are provided
      if (!rejectionReason.trim()) {
        toast.error("Please provide a reason for rejection");
        return;
      }

      updateStatus.mutate({
        requestId: selectedRequestForReject.id,
        status: "rejected",
        reviewNotes: rejectionReason.trim(),
        request: selectedRequestForReject, // Pass full request data for email
      });
      setSelectedRequestForReject(null);
      setRejectionReason("");
    }
  };

  const handleCloseRejectDialog = () => {
    setSelectedRequestForReject(null);
    setRejectionReason("");
  };

  const switchToOrganizationsView = () => {
    setViewMode("organizations");
  };

  const toggleOrgExpansion = (orgId: string) => {
    const newExpandedOrg = expandedOrg === orgId ? null : orgId;
    setExpandedOrg(newExpandedOrg);

    // Auto-scroll to requests section when expanding
    if (newExpandedOrg) {
      setTimeout(() => {
        const requestsSection = document.querySelector(
          "[data-expanded-requests]"
        );
        if (requestsSection) {
          requestsSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "center",
          });
        }
      }, 100);
    }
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
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>

        {/* Search and Filter Skeleton */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <Skeleton className="flex-1 h-10" />
              <div className="flex gap-2 flex-wrap">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton
                    key={`filter-button-${i + 1}`}
                    className="h-8 w-20"
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Skeleton */}
        <div className="grid gap-6 grid-cols-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={`request-card-${i + 1}`} className="h-64">
              <CardHeader>
                <Skeleton className="h-5 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={`card-field-${j + 1}`} className="space-y-1">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-4 w-12" />
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-8 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3 md:space-y-4 lg:space-y-6">
      {/* Enhanced Header */}
      <PageHeader
        title="Device Requests"
        description="Manage and track device requests across all organizations"
        stats={[
          {
            icon: Users,
            label: "Organizations",
            value: filteredOrganizations.length,
          },
          {
            icon: TrendingUp,
            label: "Total Requests",
            value: regularDeviceRequests?.length || 0,
          },
        ]}
        viewMode={viewMode}
        onViewModeChange={(mode) => setViewMode(mode as ViewMode)}
      />

      {/* Enhanced Search and Filter */}
      <Card className="bg-transparent border-0 shadow-none p-0">
        <CardContent className="p-0">
          <div className="flex flex-col gap-2 sm:gap-3 md:gap-4 lg:gap-6 lg:flex-row lg:items-center">
            {/* Enhanced Search */}
            <div className="flex-1 relative w-full lg:w-1/2">
              <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 sm:pl-9 md:pl-11 h-8 sm:h-9 md:h-10 text-xs sm:text-sm md:text-base rounded-lg bg-white"
              />
            </div>

            {/* Enhanced Status Filters */}
            <div className="flex gap-1 sm:gap-1.5 md:gap-2 flex-wrap w-full lg:w-1/2 lg:justify-end">
              {(
                [
                  "all",
                  "pending",
                  "quoted",
                  "rejected",
                  "completed",
                ] as FilterStatus[]
              ).map((status) => {
                const count =
                  status !== "all" && viewMode === "requests"
                    ? filteredRequests.filter((r) => r.status === status).length
                    : 0;

                return (
                  <Button
                    key={status}
                    variant={filterStatus === status ? "default" : "outline"}
                    onClick={() => setFilterStatus(status)}
                    className={`capitalize transition-all duration-200 h-6 sm:h-7 md:h-8 lg:h-9 px-2 sm:px-2.5 md:px-3 lg:px-4 text-[10px] sm:text-xs md:text-sm ${
                      filterStatus === status &&
                      "bg-primary text-white scale-105"
                    }`}
                  >
                    {status}
                    {count > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 sm:ml-1.5 md:ml-2 bg-white/20 text-current border-0 text-[8px] sm:text-[10px] md:text-xs px-1 sm:px-1.5"
                      >
                        {count}
                      </Badge>
                    )}
                  </Button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Content */}
      <Tabs
        value={viewMode}
        onValueChange={(value) => setViewMode(value as ViewMode)}
        className="w-full"
      >
        <TabsContent value="organizations" className="mt-0">
          {/* Enhanced Organizations Grid View */}
          <div className="grid gap-2 sm:gap-3 md:gap-4 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredOrganizations.map((org) => {
              const orgRequests =
                regularDeviceRequests?.filter(
                  (request) => request.organizationName === org.name
                ) || [];

              return (
                <div
                  key={org.id}
                  onClick={() => toggleOrgExpansion(org.name)}
                  className="group w-full text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl transition-all duration-200 hover:scale-[1.02] p-0 border-0 bg-transparent"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleOrgExpansion(org.name);
                    }
                  }}
                >
                  <OrganizationCard
                    organization={org}
                    deviceRequests={orgRequests}
                    onViewRequests={toggleOrgExpansion}
                    onSwitchToOrganizations={switchToOrganizationsView}
                  />
                </div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="requests" className="mt-0">
          {/* Enhanced All Requests Grid View */}
          <div className="grid gap-2 sm:gap-3 md:gap-4 lg:gap-6 grid-cols-1 sm:grid-cols-2">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                className="group transition-all duration-200 hover:scale-[1.01]"
              >
                <DeviceRequestCard
                  request={request}
                  onQuote={handleQuoteClick}
                  onReject={handleRejectClick}
                  onViewDetails={handleViewDetails}
                  showActions={true}
                  isQuoteLoading={quoteLoadingRequestId === request.id}
                />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Enhanced Expanded Organization View */}
      {expandedOrg && viewMode === "organizations" && (
        <Card
          className="bg-transparent border-0 shadow-none p-0 mt-3 sm:mt-4 md:mt-6 w-full max-w-full overflow-hidden"
          data-expanded-requests
        >
          <CardHeader className="pt-3 sm:pt-4 md:pt-6 px-2 sm:px-3 md:px-4 lg:px-0 overflow-hidden max-w-full">
            <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap max-w-full">
              <CardTitle className="flex items-center gap-1.5 sm:gap-2 md:gap-3 flex-1 min-w-0 max-w-full overflow-hidden">
                <div className="p-1 sm:p-1.5 md:p-2 rounded-lg bg-primary/20 shrink-0">
                  <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-primary" />
                </div>
                <span className="text-sm sm:text-base md:text-lg lg:text-xl break-words min-w-0 max-w-full overflow-hidden">
                  {requestsByOrganization[expandedOrg]?.name || "Organization"}{" "}
                  <span className="hidden sm:inline">- Device Requests</span>
                </span>
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExpandedOrg(null)}
                className="h-6 sm:h-7 md:h-8 px-2 sm:px-3 text-[10px] sm:text-xs md:text-sm hover:bg-primary/10 hover:border-primary/30 transition-all duration-200 shrink-0 whitespace-nowrap"
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-2 sm:px-3 md:px-4 lg:px-0 overflow-hidden max-w-full">
            <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {requestsByOrganization[expandedOrg]?.requests.map((request) => (
                <div
                  key={request.id}
                  className="group transition-all duration-200 hover:scale-[1.01] w-full max-w-full overflow-hidden"
                >
                  <DeviceRequestCard
                    request={request}
                    onQuote={handleQuoteClick}
                    onReject={handleRejectClick}
                    onViewDetails={handleViewDetails}
                    showActions={true}
                    isQuoteLoading={quoteLoadingRequestId === request.id}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Empty States */}
      {!isLoading && (
        <>
          {viewMode === "organizations" &&
            filteredOrganizations.length === 0 && (
              <Alert className="flex flex-col justify-center items-center py-8">
                <AlertDescription>
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-8 w-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        No organizations found
                      </h3>
                      <p className="text-muted-foreground">
                        {searchTerm
                          ? `No organizations match "${searchTerm}". Try adjusting your search criteria.`
                          : "No organizations have submitted device requests yet."}
                      </p>
                    </div>
                    {searchTerm && (
                      <Button
                        variant="outline"
                        onClick={() => setSearchTerm("")}
                        className="mt-4"
                      >
                        Clear Search
                      </Button>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            )}

          {viewMode === "requests" && filteredRequests.length === 0 && (
            <Alert className="flex flex-col justify-center items-center py-8">
              <AlertDescription>
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="h-8 w-8 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      No device requests found
                    </h3>
                    <p className="text-muted-foreground">
                      {searchTerm || filterStatus !== "all"
                        ? "Try adjusting your search or filter criteria to find more requests."
                        : "No device requests have been submitted yet."}
                    </p>
                  </div>
                  {(searchTerm || filterStatus !== "all") && (
                    <div className="flex gap-2 justify-center">
                      {searchTerm && (
                        <Button
                          variant="outline"
                          onClick={() => setSearchTerm("")}
                          className="mt-4"
                        >
                          Clear Search
                        </Button>
                      )}
                      {filterStatus !== "all" && (
                        <Button
                          variant="outline"
                          onClick={() => setFilterStatus("all")}
                          className="mt-4"
                        >
                          Show All
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
        </>
      )}

      {/* Reject Dialog */}
      <Dialog
        open={!!selectedRequestForReject}
        onOpenChange={() => setSelectedRequestForReject(null)}
      >
        <DialogContent className="max-w-md h-125">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-red-50 border border-red-200">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              Reject Request
            </DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting this device request. This will be
              visible to the requester.
            </DialogDescription>
          </DialogHeader>

          {selectedRequestForReject && (
            <div className="space-y-4 relative">
              {/* Request Summary */}
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="text-sm font-medium text-gray-900">
                  {selectedRequestForReject.organizationName}
                </div>
                <div className="text-xs text-muted-foreground">
                  ID: {selectedRequestForReject.id.slice(0, 8)}...
                </div>
              </div>

              {/* Rejection Reason Input */}
              <div className="space-y-2">
                <label
                  htmlFor="rejectionReason"
                  className="text-sm font-medium flex items-center gap-1"
                >
                  Rejection Reason
                  <span className="text-red-500">*</span>
                </label>
                <Textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Please provide a reason for rejecting this request..."
                  rows={4}
                  className="resize-none"
                  required
                />
                <div className="text-xs text-muted-foreground">
                  {rejectionReason.length}/500 characters
                </div>
                {!rejectionReason.trim() && (
                  <p className="text-xs text-red-500">
                    A rejection reason is required
                  </p>
                )}
              </div>

              {/* Dialog Actions */}
              <div className="flex gap-3 pt-4 absolute bottom-0 right-0 w-full">
                <Button
                  variant="outline"
                  onClick={handleCloseRejectDialog}
                  className="flex-1"
                  disabled={updateStatus.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleSendReject}
                  disabled={updateStatus.isPending || !rejectionReason.trim()}
                  className="flex-1"
                >
                  {updateStatus.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4" />
                      Reject Request
                    </div>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
