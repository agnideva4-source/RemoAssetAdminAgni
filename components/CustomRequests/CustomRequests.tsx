"use client";

import PageHeader from "@/components/ui/PageHeader";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  useDeviceRequests,
  useUpdateDeviceRequestStatus,
} from "@/lib/hooks/useDeviceRequests";
import { useDevices } from "@/lib/hooks/useDevices";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { TrendingUp, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import DeviceRequestCard from "../RequestedDevices/DeviceRequestCard";
import OrganizationCard from "../RequestedDevices/OrganizationCard";
import { CustomRequestsLoadingSkeleton } from "./CustomRequestsLoadingSkeleton";
import { SearchAndFilter } from "./SearchAndFilter";
import { ExpandedOrganizationView } from "./ExpandedOrganizationView";
import { EmptyStates } from "./EmptyStates";
import { RejectDialog } from "./RejectDialog";

type ViewMode = "organizations" | "requests";
type FilterStatus = "all" | "pending" | "quoted" | "rejected" | "completed";

export default function CustomRequests() {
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

  // Filter to only custom device requests and sort by newest first
  const customDeviceRequests = useMemo(() => {
    if (!deviceRequests) return [];
    return deviceRequests
      .filter((request) => request.custom === true)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [deviceRequests]);

  // Group custom device requests by organization
  const requestsByOrganization = useMemo(() => {
    if (!customDeviceRequests) return {};

    return customDeviceRequests.reduce((acc, request) => {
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
    }, {} as Record<string, { name: string; requests: typeof customDeviceRequests }>);
  }, [customDeviceRequests]);

  // Filter requests based on status and search term
  const filteredRequests = useMemo(() => {
    if (!customDeviceRequests) return [];

    return customDeviceRequests.filter((request) => {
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
  }, [customDeviceRequests, filterStatus, searchTerm]);

  // Filter organizations based on search term and status filter (only those with custom requests)
  const filteredOrganizations = useMemo(() => {
    if (!organizations) return [];

    return organizations.filter((org) => {
      const matchesSearch =
        searchTerm === "" ||
        org.name.toLowerCase().includes(searchTerm.toLowerCase());

      // Only include organizations that have custom requests matching the filter
      const matchingRequests = customDeviceRequests.filter((request) => {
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
  }, [organizations, searchTerm, filterStatus, customDeviceRequests]);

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
      updateStatus.mutate({
        requestId: selectedRequestForReject.id,
        status: "rejected",
        reviewNotes: rejectionReason.trim() || "Request rejected by admin",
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
    return <CustomRequestsLoadingSkeleton />;
  }

  return (
    <div className="space-y-2 sm:space-y-3 md:space-y-4 lg:space-y-6">
      {/* Enhanced Header */}
      <PageHeader
        title="Custom Requests"
        description="Manage custom device requests across all organizations"
        stats={[
          {
            icon: Users,
            label: "Organizations",
            value: filteredOrganizations.length,
          },
          {
            icon: TrendingUp,
            label: "Total Custom Requests",
            value: customDeviceRequests?.length || 0,
          },
        ]}
        viewMode={viewMode}
        onViewModeChange={(mode) => setViewMode(mode as ViewMode)}
      />

      {/* Enhanced Search and Filter */}
      <SearchAndFilter
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        viewMode={viewMode}
        filteredRequestsCount={
          filterStatus !== "all"
            ? filteredRequests.filter((r) => r.status === filterStatus).length
            : 0
        }
      />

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
                customDeviceRequests?.filter(
                  (request) => request.organizationName === org.name
                ) || [];

              return (
                <OrganizationCard
                  key={org.id}
                  organization={org}
                  deviceRequests={orgRequests}
                  onViewRequests={toggleOrgExpansion}
                  onSwitchToOrganizations={switchToOrganizationsView}
                  onCardClick={() => toggleOrgExpansion(org.name)}
                />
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
        <ExpandedOrganizationView
          organizationName={
            requestsByOrganization[expandedOrg]?.name || "Organization"
          }
          requests={requestsByOrganization[expandedOrg]?.requests || []}
          onClose={() => setExpandedOrg(null)}
          onQuote={handleQuoteClick}
          onReject={handleRejectClick}
          quoteLoadingRequestId={quoteLoadingRequestId}
        />
      )}

      {/* Enhanced Empty States */}
      {!isLoading && (
        <EmptyStates
          viewMode={viewMode}
          searchTerm={searchTerm}
          filterStatus={filterStatus}
          hasOrganizations={filteredOrganizations.length > 0}
          hasRequests={filteredRequests.length > 0}
          onClearSearch={() => setSearchTerm("")}
          onShowAll={() => setFilterStatus("all")}
        />
      )}

      {/* Reject Dialog */}
      <RejectDialog
        selectedRequest={selectedRequestForReject}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        onClose={handleCloseRejectDialog}
        onConfirm={handleSendReject}
        isLoading={updateStatus.isPending}
      />
    </div>
  );
}
