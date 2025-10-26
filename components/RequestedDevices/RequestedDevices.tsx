"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useDeviceRequests, useSendQuote } from "@/lib/hooks/useDeviceRequests";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import { useDevices } from "@/lib/hooks/useDevices";
import DeviceRequestCard from "./DeviceRequestCard";
import OrganizationCard from "./OrganizationCard";
import QuoteModal from "./QuoteModal";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";

type ViewMode = "organizations" | "requests";
type FilterStatus =
  | "all"
  | "pending"
  | "quoted"
  | "approved"
  | "rejected"
  | "fulfilled";

export default function RequestedDevices() {
  const [viewMode, setViewMode] = useState<ViewMode>("organizations");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedOrg, setExpandedOrg] = useState<string | null>(null);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<DeviceRequestWithUser | null>(null);

  const { data: deviceRequests, isLoading: requestsLoading } =
    useDeviceRequests();
  const { data: organizations, isLoading: orgsLoading } = useOrganizations();
  const { isLoading: devicesLoading } = useDevices();
  const sendQuote = useSendQuote();

  const isLoading = requestsLoading || orgsLoading || devicesLoading;

  // Group device requests by organization
  const requestsByOrganization = useMemo(() => {
    if (!deviceRequests) return {};

    return deviceRequests.reduce((acc, request) => {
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
    }, {} as Record<string, { name: string; requests: typeof deviceRequests }>);
  }, [deviceRequests]);

  // Filter requests based on status and search term
  const filteredRequests = useMemo(() => {
    if (!deviceRequests) return [];

    return deviceRequests.filter((request) => {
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
  }, [deviceRequests, filterStatus, searchTerm]);

  // Filter organizations based on search term
  const filteredOrganizations = useMemo(() => {
    if (!organizations) return [];

    return organizations.filter((org) => {
      const matchesSearch =
        searchTerm === "" ||
        org.name.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesSearch;
    });
  }, [organizations, searchTerm]);

  const handleQuoteClick = (request: DeviceRequestWithUser) => {
    setSelectedRequest(request);
    setQuoteModalOpen(true);
  };

  const handleSendQuote = (quoteData: {
    requestId: string;
    quotedPrice: number;
    quoteNotes?: string;
  }) => {
    sendQuote.mutate(quoteData);
  };

  const handleCloseQuoteModal = () => {
    setQuoteModalOpen(false);
    setSelectedRequest(null);
  };

  const toggleOrgExpansion = (orgId: string) => {
    setExpandedOrg(expandedOrg === orgId ? null : orgId);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Device Requests</h1>
          <p className="text-muted-foreground">
            Manage device requests from different organizations
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex gap-2">
          <Button
            variant={viewMode === "organizations" ? "default" : "outline"}
            onClick={() => setViewMode("organizations")}
          >
            By Organizations
          </Button>
          <Button
            variant={viewMode === "requests" ? "default" : "outline"}
            onClick={() => setViewMode("requests")}
          >
            All Requests
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <Input
                placeholder="Search by request ID, organization, notes, or device type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {(
                [
                  "all",
                  "pending",
                  "quoted",
                  "approved",
                  "rejected",
                  "fulfilled",
                ] as FilterStatus[]
              ).map((status) => (
                <Button
                  key={status}
                  variant={filterStatus === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterStatus(status)}
                  className="capitalize"
                >
                  {status}
                  {status !== "all" && viewMode === "requests" && (
                    <Badge variant="secondary" className="ml-2">
                      {
                        filteredRequests.filter((r) => r.status === status)
                          .length
                      }
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {viewMode === "organizations" ? (
        /* Organizations Grid View */
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredOrganizations.map((org) => {
            const orgRequests =
              deviceRequests?.filter(
                (request) => request.organizationName === org.name
              ) || [];

            return (
              // Using div with role="button" to avoid nested button elements
              <div
                key={org.id}
                role="button"
                tabIndex={0}
                onClick={() => toggleOrgExpansion(org.name)}
                onKeyUp={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleOrgExpansion(org.name);
                  }
                }}
                className="w-full text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg"
              >
                <OrganizationCard
                  organization={org}
                  deviceRequests={orgRequests}
                  onViewRequests={toggleOrgExpansion}
                />
              </div>
            );
          })}
        </div>
      ) : (
        /* All Requests Grid View */
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRequests.map((request) => (
            <DeviceRequestCard
              key={request.id}
              request={request}
              onQuote={handleQuoteClick}
              showActions={true}
            />
          ))}
        </div>
      )}

      {/* Expanded Organization View */}
      {expandedOrg && viewMode === "organizations" && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                {requestsByOrganization[expandedOrg]?.name || "Organization"} -
                All Requests
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExpandedOrg(null)}
              >
                Close
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {requestsByOrganization[expandedOrg]?.requests.map((request) => (
                <DeviceRequestCard
                  key={request.id}
                  request={request}
                  onQuote={handleQuoteClick}
                  showActions={true}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!isLoading && (
        <>
          {viewMode === "organizations" &&
            filteredOrganizations.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="text-muted-foreground">
                    No organizations found matching your search criteria.
                  </div>
                </CardContent>
              </Card>
            )}

          {viewMode === "requests" && filteredRequests.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="text-muted-foreground">
                  No device requests found matching your search criteria.
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Quote Modal */}
      {quoteModalOpen && selectedRequest && (
        <QuoteModal
          request={selectedRequest}
          onSendQuote={handleSendQuote}
          onClose={handleCloseQuoteModal}
          isLoading={sendQuote.isPending}
        />
      )}
    </div>
  );
}
