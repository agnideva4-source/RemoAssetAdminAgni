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
import {
  useBuybackRequests,
  useProvideBuybackQuote,
  useScheduleBuybackPickup,
} from "@/lib/hooks/useBuyback";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import type { BuybackRequestWithOrg } from "@/lib/interface/buyback";
import {
  Building2,
  DollarSign,
  Filter,
  RefreshCw,
  Search,
  TrendingUp,
  Users
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import BuybackOrganizationCard from "./BuybackOrganizationCard";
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

  // Close quote dialog when quote is sent successfully
  useEffect(() => {
    if (provideQuote.isSuccess) {
      setSelectedRequest(null);
    }
  }, [provideQuote.isSuccess]);

  // Group buyback requests by organization name
  const requestsByOrganization = useMemo(() => {
    if (!buybackRequests) return {};

    return buybackRequests.reduce(
      (acc, request) => {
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
      },
      {} as Record<
        string,
        { name: string; requests: typeof buybackRequests }
      >,
    );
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
    priceType: "fixed" | "range";
    quotedMinPrice: number;
    quotedMaxPrice: number;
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

  const switchToAllRequestsView = () => {
    setViewMode("requests");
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
        title="Buy Back Management"
        description="Manage device buyback requests and provide quotes"
        stats={[
          {
            icon: Users,
            label: "Organizations",
            value: filteredOrganizations.length,
          },
          {
            icon: TrendingUp,
            label: "Total Requests",
            value: buybackRequests?.length || 0,
          },
          {
            icon: RefreshCw,
            label: "Automated Pricing",
          },
        ]}
        viewMode={viewMode}
        onViewModeChange={(mode) => setViewMode(mode as ViewMode)}
      />

      {/* Enhanced Search and Filter */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-2 sm:p-3 md:p-4 lg:p-6">
          <div className="flex flex-col gap-2 sm:gap-3 md:gap-4 lg:gap-6 lg:flex-row lg:items-center">
            {/* Enhanced Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 sm:pl-9 md:pl-11 h-8 sm:h-9 md:h-10 lg:h-12 text-xs sm:text-sm md:text-base border-2 border-gray-200 focus:border-primary transition-all duration-200 bg-white/50"
              />
            </div>

            {/* Enhanced Status Filters */}
            <div className="flex gap-1 sm:gap-1.5 md:gap-2 flex-wrap items-center">
              <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-1 sm:py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <Filter className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
                <span className="text-[10px] sm:text-xs md:text-sm font-medium text-primary hidden sm:inline">
                  Filter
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

                // Shorten status labels for mobile
                const shortLabel = status === "under_review" ? "review" 
                  : status === "quote_provided" ? "quoted"
                  : status === "quote_accepted" ? "accepted"
                  : status === "quote_rejected" ? "rejected"
                  : status === "pickup_scheduled" ? "pickup"
                  : status;

                return (
                  <Button
                    key={status}
                    variant={filterStatus === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus(status)}
                    className={`capitalize transition-all duration-200 h-6 sm:h-7 md:h-8 lg:h-9 px-1.5 sm:px-2 md:px-3 text-[9px] sm:text-[10px] md:text-xs lg:text-sm ${
                      filterStatus === status
                        ? "bg-primary text-primary-foreground shadow-lg scale-105"
                        : "hover:bg-primary/10 hover:border-primary/30 hover:scale-102"
                    }`}
                  >
                    <span className="md:hidden">{shortLabel}</span>
                    <span className="hidden md:inline">{status.replace(/_/g, " ")}</span>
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
                  <BuybackOrganizationCard
                    organization={org}
                    buybackRequests={orgRequests}
                    onViewRequests={toggleOrgExpansion}
                    onSwitchToAllRequests={switchToAllRequestsView}
                  />
                </button>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="requests" className="mt-0">
          {/* Enhanced All Requests Grid View */}
          <div className="grid gap-2 sm:gap-3 md:gap-4 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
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
          className="bg-transparent border-0 shadow-none p-0 mt-3 sm:mt-4 md:mt-6"
          data-expanded-requests
        >
          <CardHeader className="pt-3 sm:pt-4 md:pt-6 px-1 sm:px-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
                <div className="p-1 sm:p-1.5 md:p-2 rounded-lg bg-primary/20">
                  <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-primary" />
                </div>
                <span className="text-sm sm:text-base md:text-lg lg:text-xl truncate">
                  {requestsByOrganization[expandedOrg]?.name || "Organization"}{" "}
                  <span className="hidden sm:inline">- Buyback Requests</span>
                </span>
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExpandedOrg(null)}
                className="h-6 sm:h-7 md:h-8 px-2 sm:px-3 text-[10px] sm:text-xs md:text-sm hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 px-0 overflow-hidden max-w-full">
            <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {requestsByOrganization[expandedOrg]?.requests.map((request) => (
                <div
                  key={request.id}
                  className="group transition-all duration-200 hover:scale-[1.01] w-full max-w-full overflow-hidden"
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
              <Alert className="flex flex-col justify-center items-center py-8 w-full bg-white">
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
            <Alert className="border-0 shadow-lg bg-transparent flex justify-center items-center w-full">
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
