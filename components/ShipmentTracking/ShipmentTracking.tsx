"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ShipmentTrackingHeader from "./ShipmentTrackingHeader";
import ShipmentFilters, { type FilterStatus } from "./ShipmentFilters";
import ShipmentTable from "./ShipmentTable";
import ShipmentEmptyState from "./ShipmentEmptyState";
import ReassignDeviceDialog from "./ReassignDeviceDialog";
import { ManualShipmentsAdmin } from "./ManualShipments";
import {
  useShipments,
  useShipmentStats,
  useReassignDevice,
  useCancelShipment,
} from "@/lib/hooks/useShipments";
import { useManualShipmentStats } from "@/lib/hooks/useManualShipments";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import type { Shipment, ShipmentEmployee } from "@/lib/interface/shipment";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  PackageCheck,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const TAB_MANUAL = "manual";
const TAB_AUTO = "auto";

export interface ShipmentTrackingProps {
  /** When set, used as initial tab (e.g. "manual") */
  initialTab?: "manual" | "auto";
}

export default function ShipmentTracking({ initialTab }: ShipmentTrackingProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (tabFromUrl === TAB_MANUAL || tabFromUrl === TAB_AUTO) return tabFromUrl;
    if (initialTab === TAB_MANUAL || initialTab === TAB_AUTO) return initialTab;
    return TAB_AUTO;
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrganization, setSelectedOrganization] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<FilterStatus>("label_created");
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(
    null
  );
  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [shipmentToCancel, setShipmentToCancel] = useState<Shipment | null>(
    null
  );
  const [selectedManualOrganizationId, setSelectedManualOrganizationId] = useState<string>("all");

  // Sync tab state with URL or initialTab
  useEffect(() => {
    if (tabFromUrl === TAB_MANUAL || tabFromUrl === TAB_AUTO) {
      setActiveTab(tabFromUrl);
    } else if (initialTab === TAB_MANUAL || initialTab === TAB_AUTO) {
      setActiveTab(initialTab);
    }
  }, [tabFromUrl, initialTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    router.replace(`/shipment-tracking?${params.toString()}`, { scroll: false });
  };

  const { data: shipments, isLoading: shipmentsLoading } = useShipments();
  const { data: organizations, isLoading: orgsLoading } = useOrganizations();
  const stats = useShipmentStats();
  const { data: manualStats } = useManualShipmentStats();
  const reassignDevice = useReassignDevice();
  const cancelShipment = useCancelShipment();

  // When on Manual tab we don't need shipments/orgs for initial render
  const isLoading =
    activeTab === TAB_AUTO && (shipmentsLoading || orgsLoading);

  // Single header: title/description and badges switch by active tab
  const headerDescription =
    activeTab === TAB_MANUAL
      ? "Manage manual shipment requests, provide quotes, and add tracking information"
      : "Track and manage all device shipments across organizations";

  const headerStats =
    activeTab === TAB_MANUAL
      ? [
          { icon: Clock, label: "Pending Quote", value: manualStats?.pendingQuote ?? 0 },
          { icon: CreditCard, label: "Payment Completed", value: manualStats?.paymentCompleted ?? 0 },
          { icon: Truck, label: "Tracking Provided", value: manualStats?.trackingProvided ?? 0 },
          { icon: CheckCircle, label: "Completed", value: manualStats?.completed ?? 0 },
        ]
      : [
          { icon: Package, label: "Total Shipments", value: stats.total },
          { icon: Truck, label: "In Transit", value: stats.inTransit },
          { icon: Clock, label: "Pending Pickup", value: stats.labelCreated + stats.pickupScheduled },
          { icon: CheckCircle, label: "Delivered", value: stats.delivered },
        ];

  // Calculate status counts for filters
  const statusCounts = useMemo(() => {
    if (!shipments) return {};

    return shipments.reduce(
      (acc, shipment) => {
        acc[shipment.status] = (acc[shipment.status] || 0) + 1;
        acc.all = (acc.all || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
  }, [shipments]);

  // Filter shipments
  const filteredShipments = useMemo(() => {
    if (!shipments) return [];

    return shipments.filter((shipment) => {
      // Organization filter
      if (
        selectedOrganization !== "all" &&
        shipment.organizationId !== selectedOrganization
      ) {
        return false;
      }

      // Status filter
      if (selectedStatus !== "all" && shipment.status !== selectedStatus) {
        return false;
      }

      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesDevice =
          shipment.device.name.toLowerCase().includes(searchLower) ||
          shipment.device.serialNumber.toLowerCase().includes(searchLower);
        const matchesEmployee =
          shipment.assignedEmployee?.name.toLowerCase().includes(searchLower) ||
          shipment.assignedEmployee?.email.toLowerCase().includes(searchLower);
        const matchesOrg = shipment.organizationName
          .toLowerCase()
          .includes(searchLower);
        const matchesTracking = shipment.carrier?.trackingNumber
          ?.toLowerCase()
          .includes(searchLower);

        if (
          !matchesDevice &&
          !matchesEmployee &&
          !matchesOrg &&
          !matchesTracking
        ) {
          return false;
        }
      }

      return true;
    });
  }, [shipments, selectedOrganization, selectedStatus, searchTerm]);

  const hasActiveFilters =
    !!searchTerm || selectedOrganization !== "all" || selectedStatus !== "label_created";

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedOrganization("all");
    setSelectedStatus("label_created");
  };

  const handleView = (shipment: Shipment) => {
    router.push(`/shipment-tracking/${shipment.id}`);
  };

  const handleTrack = (shipment: Shipment) => {
    if (shipment.carrier?.trackingUrl) {
      window.open(shipment.carrier.trackingUrl, "_blank");
    } else {
      toast.info("Tracking URL not available");
    }
  };

  const handleReassign = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setReassignDialogOpen(true);
  };

  const handleReassignConfirm = (
    shipment: Shipment,
    newEmployee: ShipmentEmployee,
    createNewShipment: boolean
  ) => {
    reassignDevice.mutate(
      {
        shipmentId: shipment.id,
        newEmployee,
        createNewShipment,
      },
      {
        onSuccess: () => {
          toast.success(
            `Device reassigned to ${newEmployee.name}${
              createNewShipment ? " and new shipment created" : ""
            }`
          );
          setReassignDialogOpen(false);
          setSelectedShipment(null);
        },
        onError: () => {
          toast.error("Failed to reassign device");
        },
      }
    );
  };

  const handleCancel = (shipment: Shipment) => {
    setShipmentToCancel(shipment);
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = () => {
    if (shipmentToCancel) {
      cancelShipment.mutate(
        { shipmentId: shipmentToCancel.id },
        {
          onSuccess: () => {
            toast.success("Shipment cancelled");
            setCancelDialogOpen(false);
            setShipmentToCancel(null);
          },
          onError: () => {
            toast.error("Failed to cancel shipment");
          },
        }
      );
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

        {/* Filters Skeleton */}
        <div className="flex gap-4">
          <Skeleton className="flex-1 h-10" />
          <Skeleton className="w-48 h-10" />
          <Skeleton className="w-44 h-10" />
        </div>

        {/* Table Skeleton */}
        <div className="rounded-xl border bg-white">
          {["skeleton-1", "skeleton-2", "skeleton-3", "skeleton-4", "skeleton-5", "skeleton-6"].map((id) => (
            <div
              key={id}
              className="flex items-center gap-4 p-4 border-b last:border-0"
            >
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-8 w-8" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header with org dropdown (Manual and Auto) */}
      <ShipmentTrackingHeader
        title="Shipment Tracking"
        description={headerDescription}
        stats={headerStats}
        selectedOrganizationId={
          activeTab === TAB_MANUAL ? selectedManualOrganizationId : selectedOrganization
        }
        onOrganizationChange={
          activeTab === TAB_MANUAL ? setSelectedManualOrganizationId : setSelectedOrganization
        }
        organizations={organizations || []}
        organizationsLoading={orgsLoading}
      />

      {/* Manual Shipment / Auto Shipment tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value={TAB_MANUAL} className="gap-2">
            <PackageCheck className="h-4 w-4" />
            Manual Shipment
          </TabsTrigger>
          <TabsTrigger value={TAB_AUTO} className="gap-2">
            <Truck className="h-4 w-4" />
            Auto Shipment
          </TabsTrigger>
        </TabsList>

        <TabsContent value={TAB_MANUAL} className="mt-4">
          <ManualShipmentsAdmin
            embedded
            selectedOrganizationId={selectedManualOrganizationId === "all" ? null : selectedManualOrganizationId}
            organizations={organizations || []}
          />
        </TabsContent>

        <TabsContent value={TAB_AUTO} className="mt-4 space-y-4">
          {/* Filters */}
          <Card className="bg-transparent border-0 shadow-none p-0">
            <CardContent className="p-0">
          <ShipmentFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedOrganization={selectedOrganization}
            onOrganizationChange={setSelectedOrganization}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            statusCounts={statusCounts}
          />
            </CardContent>
          </Card>

          {/* Content */}
          {filteredShipments.length === 0 ? (
            <ShipmentEmptyState
              hasFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
          ) : (
            <ShipmentTable
              shipments={filteredShipments}
              onView={handleView}
              onTrack={handleTrack}
              onReassign={handleReassign}
              onCancel={handleCancel}
            />
          )}

          {/* Results count */}
          {filteredShipments.length > 0 && (
            <p className="text-sm text-muted-foreground text-center">
              Showing {filteredShipments.length} of {shipments?.length || 0}{" "}
              shipments
            </p>
          )}
        </TabsContent>
      </Tabs>

      {/* Reassign Dialog - Auto Shipment only */}
      <ReassignDeviceDialog
        shipment={selectedShipment}
        open={reassignDialogOpen}
        onOpenChange={setReassignDialogOpen}
        onConfirm={handleReassignConfirm}
        isLoading={reassignDevice.isPending}
      />

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-yellow-50 border border-yellow-200">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
              </div>
              Cancel Shipment
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this shipment? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>

          {shipmentToCancel && (
            <div className="p-4 border rounded-lg bg-accent/50">
              <h4 className="font-semibold mb-1">
                {shipmentToCancel.device.name}
              </h4>
              <p className="text-sm text-muted-foreground">
                SN: {shipmentToCancel.device.serialNumber}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Organization: {shipmentToCancel.organizationName}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelDialogOpen(false)}
              disabled={cancelShipment.isPending}
            >
              Keep Shipment
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelConfirm}
              disabled={cancelShipment.isPending}
            >
              {cancelShipment.isPending ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Cancelling...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancel Shipment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
