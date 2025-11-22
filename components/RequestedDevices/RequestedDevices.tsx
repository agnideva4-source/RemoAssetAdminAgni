"use client";

import {
  AlertCircle,
  Building2,
  FileText,
  Filter,
  Search,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useDeviceRequests,
  useSendQuote,
  useUpdateDeviceRequestStatus,
} from "@/lib/hooks/useDeviceRequests";
import { useDevices } from "@/lib/hooks/useDevices";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import DeviceRequestCard from "./DeviceRequestCard";
import OrganizationCard from "./OrganizationCard";
import QuoteModal from "./QuoteModal";

type ViewMode = "organizations" | "requests";
type FilterStatus = "all" | "pending" | "quoted" | "rejected" | "completed";

export default function RequestedDevices() {
  const [viewMode, setViewMode] = useState<ViewMode>("organizations");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedOrg, setExpandedOrg] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] =
    useState<DeviceRequestWithUser | null>(null);
  const [selectedRequestForReject, setSelectedRequestForReject] =
    useState<DeviceRequestWithUser | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Close expanded organization when filters change
  // biome-ignore lint/correctness/useExhaustiveDependencies: Both filterStatus and searchTerm are needed to close expanded org on any filter change
  useEffect(() => {
    setExpandedOrg(null);
  }, [filterStatus, searchTerm]);

  const { data: deviceRequests, isLoading: requestsLoading } =
    useDeviceRequests();
  console.log("deviceRequests", deviceRequests);
  const { data: organizations, isLoading: orgsLoading } = useOrganizations();
  const { isLoading: devicesLoading } = useDevices();
  const updateStatus = useUpdateDeviceRequestStatus();
  const sendQuote = useSendQuote();

  const isLoading = requestsLoading || orgsLoading || devicesLoading;

  // Close quote dialog when quote is sent successfully
  useEffect(() => {
    if (sendQuote.isSuccess) {
      setSelectedRequest(null);
    }
  }, [sendQuote.isSuccess]);

  // Filter to only regular (non-custom) device requests and sort by newest first
  const regularDeviceRequests = useMemo(() => {
    if (!deviceRequests) return [];
    return deviceRequests
      .filter((request) => request.custom !== true)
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
      console.log("requestsdsd", request);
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

      // Only include organizations that have regular (non-custom) requests matching the filter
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
    setSelectedRequest(request);
  };

  const handleSendQuote = (quoteData: {
    requestId: string;
    quotedPrice: number;
    quoteValidUntil?: string;
    quoteNotes?: string;
    request?: DeviceRequestWithUser;
  }) => {
    // Find the request from selectedRequest or from deviceRequests
    const requestToUse = quoteData.request || selectedRequest || undefined;

    sendQuote.mutate({
      requestId: quoteData.requestId,
      quotedPrice: quoteData.quotedPrice,
      quoteValidUntil: quoteData.quoteValidUntil,
      quoteNotes: quoteData.quoteNotes,
      quotedBy: "Admin",
      request: requestToUse, // Pass full request data for email
    });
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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12"></div>

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Device Requests
                </h1>
                <p className="text-muted-foreground text-lg">
                  Manage and track device requests across all organizations
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-6">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/50 border border-primary/20">
                <Users className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">
                  {filteredOrganizations.length} Organizations
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/50 border border-primary/20">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">
                  {regularDeviceRequests?.length || 0} Total Requests
                </span>
              </div>
            </div>
          </div>

          {/* Enhanced View Mode Toggle */}
          <div className="flex gap-3 p-1 bg-white/80 rounded-xl border border-primary/20 backdrop-blur-sm">
            <Button
              variant={viewMode === "organizations" ? "default" : "ghost"}
              onClick={() => setViewMode("organizations")}
              className={`flex items-center gap-2 transition-all duration-200 ${
                viewMode === "organizations"
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "hover:bg-primary/10"
              }`}
            >
              <Building2 className="h-4 w-4" />
              By Organizations
            </Button>
            <Button
              variant={viewMode === "requests" ? "default" : "ghost"}
              onClick={() => setViewMode("requests")}
              className={`flex items-center gap-2 transition-all duration-200 ${
                viewMode === "requests"
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "hover:bg-primary/10"
              }`}
            >
              <FileText className="h-4 w-4" />
              All Requests
            </Button>
          </div>
        </div>
      </div>

      {/* Enhanced Search and Filter */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            {/* Enhanced Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by request ID, organization, notes, or device type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 h-12 text-base border-2 border-gray-200 focus:border-primary transition-all duration-200 bg-white/50"
              />
            </div>

            {/* Enhanced Status Filters */}
            <div className="flex gap-2 flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <Filter className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Filter by Status
                </span>
              </div>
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
                    size="sm"
                    onClick={() => setFilterStatus(status)}
                    className={`capitalize transition-all duration-200 ${
                      filterStatus === status
                        ? "bg-primary text-primary-foreground shadow-lg scale-105"
                        : "hover:bg-primary/10 hover:border-primary/30 hover:scale-102"
                    }`}
                  >
                    {status}
                    {count > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-2 bg-white/20 text-current border-0"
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
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredOrganizations.map((org) => {
              const orgRequests =
                regularDeviceRequests?.filter(
                  (request) => request.organizationName === org.name
                ) || [];

              return (
                <div
                  key={org.id}
                  onClick={() => toggleOrgExpansion(org.name)}
                  className="group w-full text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl transition-all duration-200 hover:scale-[1.02] hover:shadow-xl p-0 border-0 bg-transparent"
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
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                className="group transition-all duration-200 hover:scale-[1.01]"
              >
                <DeviceRequestCard
                  request={request}
                  onQuote={handleQuoteClick}
                  onReject={handleRejectClick}
                  showActions={true}
                />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Enhanced Expanded Organization View */}
      {expandedOrg && viewMode === "organizations" && (
        <Card
          className="bg-transparent border-0 shadow-none p-0 mt-6"
          data-expanded-requests
        >
          <CardHeader className="pt-6 px-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/20">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xl">
                  {requestsByOrganization[expandedOrg]?.name || "Organization"}{" "}
                  - All Requests
                </span>
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExpandedOrg(null)}
                className="hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 px-0">
            <div className="grid gap-4 md:grid-cols-3">
              {requestsByOrganization[expandedOrg]?.requests.map((request) => (
                <div
                  key={request.id}
                  className="group transition-all duration-200 hover:scale-[1.01]"
                >
                  <DeviceRequestCard
                    request={request}
                    onQuote={handleQuoteClick}
                    onReject={handleRejectClick}
                    showActions={true}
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
            <Alert className="border-0 shadow-lg bg-transparent">
              <AlertCircle className="h-4 w-4" />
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
                        >
                          Clear Search
                        </Button>
                      )}
                      {filterStatus !== "all" && (
                        <Button
                          variant="outline"
                          onClick={() => setFilterStatus("all")}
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

      {/* Quote Modal */}
      <Dialog
        open={!!selectedRequest}
        onOpenChange={() => setSelectedRequest(null)}
      >
        <DialogContent className="max-w-240! max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">Quote Request</DialogTitle>
            <DialogDescription className="sr-only">
              Provide a price quote for this device request
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <QuoteModal
              request={selectedRequest}
              onSendQuote={handleSendQuote}
              onClose={() => setSelectedRequest(null)}
              isLoading={sendQuote.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        open={!!selectedRequestForReject}
        onOpenChange={() => setSelectedRequestForReject(null)}
      >
        <DialogContent className="max-w-md">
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
            <div className="space-y-4">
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
              <div className="flex gap-3 pt-4">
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
