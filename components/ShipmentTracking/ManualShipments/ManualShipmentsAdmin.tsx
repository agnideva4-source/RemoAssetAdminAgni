"use client";

import { useState, useMemo, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "@/components/ui/PageHeader";
import PaidRequestsTable from "./PaidRequestsTable";
import PendingRequestsTable from "./PendingRequestsTable";
import AllRequestsTable from "./AllRequestsTable";
import ProvideTrackingDialog from "./ProvideTrackingDialog";
import ProvideQuoteDialog from "./ProvideQuoteDialog";
import {
  usePendingManualShipments,
  usePaidManualShipments,
  useAllManualShipments,
  useManualShipmentStats,
  useProvideTracking,
  useProvideQuote,
} from "@/lib/hooks/useManualShipments";
import type { ManualShipmentRequest } from "@/lib/interface/manual-shipments";
import type { Organization } from "@/lib/interface/organizations";
import {
  Package,
  Clock,
  CreditCard,
  Truck,
  CheckCircle,
  Search,
} from "lucide-react";
import { toast } from "sonner";

interface ManualShipmentsAdminProps {
  /** When true, used inside Shipment Tracking page; header is shown by parent */
  embedded?: boolean;
  /** When set, show only requests for this organization (by name match) */
  selectedOrganizationId?: string | null;
  organizations?: Organization[];
}

export default function ManualShipmentsAdmin({
  embedded = false,
  selectedOrganizationId = null,
  organizations = [],
}: ManualShipmentsAdminProps) {
  const [activeTab, setActiveTab] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<ManualShipmentRequest | null>(null);
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [quoteDialogOpen, setQuoteDialogOpen] = useState(false);

  const { data: pendingRequests, isLoading: pendingLoading } = usePendingManualShipments();
  const { data: paidRequests, isLoading: paidLoading } = usePaidManualShipments();
  const { data: allRequests, isLoading: allLoading } = useAllManualShipments();
  const { data: stats } = useManualShipmentStats();
  const provideTracking = useProvideTracking();
  const provideQuote = useProvideQuote();

  const isLoading = pendingLoading || paidLoading || allLoading;

  // Selected org name for filtering (manual requests have organizationName, not id)
  const selectedOrgName = useMemo(() => {
    if (!selectedOrganizationId || selectedOrganizationId === "all") return null;
    return organizations.find((o) => o.id === selectedOrganizationId)?.name ?? null;
  }, [selectedOrganizationId, organizations]);

  // Filter requests by organization (when dropdown is used) and search
  const filterRequests = useCallback(
    (requests: ManualShipmentRequest[] | undefined) => {
      if (!requests) return [];

      let result = requests;

      // Filter by organization (match by name; manual request has organizationName)
      if (selectedOrgName) {
        const nameLower = selectedOrgName.toLowerCase().trim();
        result = result.filter((request) => {
          const reqOrg = request.organizationName?.trim().toLowerCase() ?? "";
          return reqOrg === nameLower;
        });
      }

      if (!searchTerm) return result;

      const searchLower = searchTerm.toLowerCase();
      return result.filter((request) => {
        return (
          request.id.toLowerCase().includes(searchLower) ||
          request.deviceId?.toLowerCase().includes(searchLower) ||
          request.deviceName?.toLowerCase().includes(searchLower) ||
          request.userName?.toLowerCase().includes(searchLower) ||
          request.userEmail?.toLowerCase().includes(searchLower) ||
          request.organizationName?.toLowerCase().includes(searchLower) ||
          request.trackingNumber?.toLowerCase().includes(searchLower) ||
          request.destinationAddress?.city.toLowerCase().includes(searchLower) ||
          request.destinationAddress?.country_name.toLowerCase().includes(searchLower)
        );
      });
    },
    [searchTerm, selectedOrgName]
  );

  const filteredPendingRequests = useMemo(
    () => filterRequests(pendingRequests),
    [pendingRequests, filterRequests]
  );

  const filteredPaidRequests = useMemo(
    () => filterRequests(paidRequests),
    [paidRequests, filterRequests]
  );

  const filteredAllRequests = useMemo(
    () => filterRequests(allRequests),
    [allRequests, filterRequests]
  );

  const handleProvideTracking = (request: ManualShipmentRequest) => {
    setSelectedRequest(request);
    setTrackingDialogOpen(true);
  };

  const handleProvideQuote = (request: ManualShipmentRequest) => {
    setSelectedRequest(request);
    setQuoteDialogOpen(true);
  };

  const handleTrackingSubmit = async (data: {
    trackingNumber: string;
    trackingUrl: string;
    courierName: string;
    estimatedDeliveryDate: string;
    adminNotes: string;
  }) => {
    if (!selectedRequest) return;

    try {
      await provideTracking.mutateAsync({
        requestId: selectedRequest.id,
        ...data,
      });
      toast.success("Tracking information provided successfully");
      setTrackingDialogOpen(false);
      setSelectedRequest(null);
    } catch (error) {
      toast.error("Failed to provide tracking information");
      console.error(error);
    }
  };

  const handleQuoteSubmit = async (data: {
    quoteOptions: Array<{
      id: string;
      courierName: string;
      serviceLevel: string;
      estimatedCost: number;
      currency: string;
      estimatedDays: number;
      notes?: string;
    }>;
    adminNotes?: string;
  }) => {
    if (!selectedRequest) return;

    try {
      await provideQuote.mutateAsync({
        requestId: selectedRequest.id,
        ...data,
      });
      toast.success("Quote provided successfully");
      setQuoteDialogOpen(false);
      setSelectedRequest(null);
    } catch (error) {
      toast.error("Failed to provide quote");
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="rounded-xl bg-white p-6 border">
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
            <div className="flex gap-4">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </div>

        {/* Content Skeleton */}
        <div className="rounded-xl border bg-white p-6">
          <Skeleton className="h-10 w-full mb-4" />
          {["skeleton-1", "skeleton-2", "skeleton-3"].map((id) => (
            <div key={id} className="border-b last:border-0 py-4">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {!embedded && (
        <PageHeader
          title="Manual Shipments Admin"
          description="Manage manual shipment requests, provide quotes, and add tracking information"
          stats={[
            { icon: Clock, label: "Pending Quote", value: stats?.pendingQuote || 0 },
            { icon: CreditCard, label: "Payment Completed", value: stats?.paymentCompleted || 0 },
            { icon: Truck, label: "Tracking Provided", value: stats?.trackingProvided || 0 },
            { icon: CheckCircle, label: "Completed", value: stats?.completed || 0 },
          ]}
        />
      )}

      {/* Search Bar */}
      <Card className="bg-transparent border-0 shadow-none p-0">
        <CardContent className="p-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by device, user, organization, tracking number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabs: Need Quotes (first & default), Need Tracking, All Requests */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="h-4 w-4" />
            Need Quotes ({filteredPendingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="paid" className="gap-2">
            <CreditCard className="h-4 w-4" />
            Need Tracking ({filteredPaidRequests.length})
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-2">
            <Package className="h-4 w-4" />
            All Requests ({filteredAllRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <PendingRequestsTable
            requests={filteredPendingRequests}
            onProvideQuote={handleProvideQuote}
          />
        </TabsContent>

        <TabsContent value="paid" className="space-y-4">
          <PaidRequestsTable
            requests={filteredPaidRequests}
            onProvideTracking={handleProvideTracking}
          />
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <AllRequestsTable requests={filteredAllRequests} />
        </TabsContent>
      </Tabs>

      {/* Provide Tracking Dialog */}
      <ProvideTrackingDialog
        request={selectedRequest}
        open={trackingDialogOpen}
        onOpenChange={setTrackingDialogOpen}
        onSubmit={handleTrackingSubmit}
        isLoading={provideTracking.isPending}
      />

      {/* Provide Quote Dialog */}
      <ProvideQuoteDialog
        request={selectedRequest}
        open={quoteDialogOpen}
        onOpenChange={setQuoteDialogOpen}
        onSubmit={handleQuoteSubmit}
        isLoading={provideQuote.isPending}
      />
    </div>
  );
}


