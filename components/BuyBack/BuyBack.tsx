"use client";

import {
  AlertCircle,
  Building2,
  DollarSign,
  FileText,
  Filter,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
import {
  useBuybackRequests,
  useProvideBuybackQuote,
  useScheduleBuybackPickup,
} from "@/lib/hooks/useBuyback";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import type { BuybackRequestWithOrg } from "@/lib/interface/buyback";
import BuybackQuoteModal from "./BuybackQuoteModal";
import BuybackRequestCard from "./BuybackRequestCard";
import SchedulePickupModal from "./SchedulePickupModal";

type ViewMode = "organizations" | "requests";
type FilterStatus =
  | "all"
  | "pending"
  | "under_review"
  | "quote_provided"
  | "quote_accepted"
  | "quote_rejected"
  | "pickup_scheduled"
  | "completed"
  | "cancelled";

interface OrganizationData {
  id: string;
  name: string;
}

export default function BuyBack() {
  const [viewMode, setViewMode] = useState<ViewMode>("organizations");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedOrg, setExpandedOrg] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] =
    useState<BuybackRequestWithOrg | null>(null);
  const [selectedRequestForSchedule, setSelectedRequestForSchedule] =
    useState<BuybackRequestWithOrg | null>(null);

  // Close expanded organization when filters change
  // biome-ignore lint/correctness/useExhaustiveDependencies: Both filterStatus and searchTerm are needed to close expanded org on any filter change
  useEffect(() => {
    setExpandedOrg(null);
  }, [filterStatus, searchTerm]);

  const { data: buybackRequests, isLoading: requestsLoading } =
    useBuybackRequests();
  const { data: organizations, isLoading: orgsLoading } = useOrganizations();
  const provideQuote = useProvideBuybackQuote();
  const schedulePickup = useScheduleBuybackPickup();

  const isLoading = requestsLoading || orgsLoading;

  // Group buyback requests by organization
  const requestsByOrganization = useMemo(() => {
    if (!buybackRequests) return {};

    return buybackRequests.reduce((acc, request) => {
      const orgName = request.organizationName || "Unassigned";
      const orgId = orgName;

      if (!acc[orgId]) {
        acc[orgId] = {
          name: orgName,
          requests: [],
        };
      }
      acc[orgId].requests.push(request);
      return acc;
    }, {} as Record<string, { name: string; requests: typeof buybackRequests }>);
  }, [buybackRequests]);

  // Filter requests based on status and search term
  const filteredRequests = useMemo(() => {
    if (!buybackRequests) return [];

    return buybackRequests.filter((request) => {
      const matchesStatus =
        filterStatus === "all" || request.status === filterStatus;
      const matchesSearch =
        searchTerm === "" ||
        request.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.organizationName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        request.requestedByName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        request.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.modelName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.deviceType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.additionalNotes
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [buybackRequests, filterStatus, searchTerm]);

  // Filter organizations based on search term and status filter
  const filteredOrganizations = useMemo(() => {
    if (!organizations) return [];

    return organizations.filter((org) => {
      const matchesSearch =
        searchTerm === "" ||
        org.name.toLowerCase().includes(searchTerm.toLowerCase());

      // Only include organizations that have buyback requests matching the filter
      const matchingRequests = buybackRequests?.filter((request) => {
        if (request.organizationName !== org.name) return false;

        const matchesStatus =
          filterStatus === "all" || request.status === filterStatus;

        const matchesSearchTerm =
          searchTerm === "" ||
          request.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.organizationName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          request.requestedByName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          request.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.modelName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.deviceType
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          request.additionalNotes
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase());

        return matchesStatus && matchesSearchTerm;
      });

      return matchesSearch && (matchingRequests?.length || 0) > 0;
    });
  }, [organizations, searchTerm, filterStatus, buybackRequests]);

  const handleProvideQuoteClick = (request: BuybackRequestWithOrg) => {
    setSelectedRequest(request);
  };

  const handleSchedulePickupClick = (request: BuybackRequestWithOrg) => {
    setSelectedRequestForSchedule(request);
  };

  const handleSendQuote = (quoteData: {
    quoteId: string;
    quotedPrice: number;
    quoteNotes?: string;
    quoteValidUntil?: string;
    pickupDetails?: string;
  }) => {
    provideQuote.mutate(quoteData);
  };

  const handleSchedulePickup = (pickupData: {
    quoteId: string;
    pickupDate: string;
    pickupTime: string;
    pickupAddress: string;
    pickupNotes?: string;
  }) => {
    schedulePickup.mutate(pickupData);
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

  // Create organization cards for grid view
  const OrganizationCard = ({
    organization,
    buybackRequests,
    onSwitchToOrganizations,
  }: {
    organization: OrganizationData;
    buybackRequests: BuybackRequestWithOrg[];
    onSwitchToOrganizations?: () => void;
  }) => {
    const statusCounts = buybackRequests.reduce((acc, request) => {
      acc[request.status] = (acc[request.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalValue = buybackRequests.reduce((sum, request) => {
      return sum + (request.quotedPrice || 0);
    }, 0);

    return (
      <Card className="h-full group border-0 shadow-lg bg-linear-to-br from-white to-gray-50/30 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm cursor-pointer">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Building2 className="h-7 w-7 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors duration-200 truncate">
                  {organization.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {buybackRequests.length} buyback request
                  {buybackRequests.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-green-50 border border-green-200">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Status Breakdown */}
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div
                key={status}
                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border"
              >
                <span className="text-xs text-muted-foreground capitalize">
                  {status.replace(/_/g, " ")}
                </span>
                <Badge variant="outline" className="text-xs">
                  {count}
                </Badge>
              </div>
            ))}
          </div>

          {/* Total Quoted Value */}
          {totalValue > 0 && (
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
              <span className="text-sm font-medium text-green-700">
                Total Quoted
              </span>
              <span className="text-lg font-bold text-green-800">
                ${totalValue.toLocaleString()}
              </span>
            </div>
          )}

          <Button
            variant="outline"
            className="w-full hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
            onClick={(e) => {
              e.stopPropagation();
              // Switch to organizations view first, then expand
              if (onSwitchToOrganizations) {
                onSwitchToOrganizations();
              }
              // Small delay to ensure view switch completes before expansion
              setTimeout(() => {
                toggleOrgExpansion(organization.name);
              }, 50);
            }}
          >
            View All Requests
          </Button>
        </CardContent>
      </Card>
    );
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
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Buy Back Management
                </h1>
                <p className="text-muted-foreground text-lg">
                  Manage device buyback requests and provide quotes
                </p>
              </div>
            </div>

            {/* Feature highlights */}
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
                  {buybackRequests?.length || 0} Total Requests
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/50 border border-primary/20">
                <RefreshCw className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Automated Pricing</span>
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
                placeholder="Search by ID, organization, brand, model, or notes..."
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
                  "under_review",
                  "quote_provided",
                  "quote_accepted",
                  "quote_rejected",
                  "pickup_scheduled",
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
                    {status.replace(/_/g, " ")}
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
                buybackRequests?.filter(
                  (request) => request.organizationName === org.name
                ) || [];

              return (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => toggleOrgExpansion(org.name)}
                  className="group w-full text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl transition-all duration-200 hover:scale-[1.02] hover:shadow-xl p-0 border-0 bg-transparent"
                >
                  <OrganizationCard
                    organization={org}
                    buybackRequests={orgRequests}
                    onSwitchToOrganizations={switchToOrganizationsView}
                  />
                </button>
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
                <BuybackRequestCard
                  request={request}
                  onProvideQuote={handleProvideQuoteClick}
                  onUpdateStatus={handleSchedulePickupClick}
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
          <CardHeader className="pb-6 p-0 px-0">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/20">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xl">
                  {requestsByOrganization[expandedOrg]?.name || "Organization"}{" "}
                  - Buyback Requests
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
                  <BuybackRequestCard
                    request={request}
                    onProvideQuote={handleProvideQuoteClick}
                    onUpdateStatus={handleSchedulePickupClick}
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
                      <DollarSign className="h-8 w-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        No buyback requests found
                      </h3>
                      <p className="text-muted-foreground">
                        {searchTerm
                          ? `No organizations with buyback requests match "${searchTerm}". Try adjusting your search criteria.`
                          : "No organizations have submitted buyback requests yet."}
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
                    <DollarSign className="h-8 w-8 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      No buyback requests found
                    </h3>
                    <p className="text-muted-foreground">
                      {searchTerm || filterStatus !== "all"
                        ? "Try adjusting your search or filter criteria to find more buyback requests."
                        : "No buyback requests have been submitted yet."}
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
            <DialogTitle className="sr-only">Buyback Quote Request</DialogTitle>
            <DialogDescription className="sr-only">
              Provide a price quote for this buyback request
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <BuybackQuoteModal
              request={selectedRequest}
              onSendQuote={handleSendQuote}
              onClose={() => setSelectedRequest(null)}
              isLoading={provideQuote.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Schedule Pickup Modal */}
      <Dialog
        open={!!selectedRequestForSchedule}
        onOpenChange={() => setSelectedRequestForSchedule(null)}
      >
        <DialogContent className="max-w-240! max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">Schedule Pickup</DialogTitle>
            <DialogDescription className="sr-only">
              Schedule a pickup for this accepted buyback request
            </DialogDescription>
          </DialogHeader>
          {selectedRequestForSchedule && (
            <SchedulePickupModal
              request={selectedRequestForSchedule}
              onSchedulePickup={handleSchedulePickup}
              onClose={() => setSelectedRequestForSchedule(null)}
              isLoading={schedulePickup.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
