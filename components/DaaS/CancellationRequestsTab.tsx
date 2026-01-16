"use client";

import { useMemo, useState } from "react";
import {
  useCancellationRequestsByOrganization,
  useApproveCancellationRequest,
  useRejectCancellationRequest,
} from "@/lib/hooks/useDaas";
import type { OrganizationRentalOverview, CancellationRequest } from "@/lib/api/daas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  XCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Calendar,
  Laptop,
  AlertTriangle,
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
import { Label } from "@/components/ui/label";

interface CancellationRequestsTabProps {
  organization: OrganizationRentalOverview;
}

const statusColors = {
  pending: "bg-amber-500/10 text-amber-700 border-amber-200",
  approved: "bg-green-500/10 text-green-700 border-green-200",
  rejected: "bg-red-500/10 text-red-700 border-red-200",
};

export function CancellationRequestsTab({ organization }: CancellationRequestsTabProps) {
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CancellationRequest | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject">("approve");
  const [adminNotes, setAdminNotes] = useState("");
  const [refundDeposit, setRefundDeposit] = useState(true);

  const { data, isLoading } = useCancellationRequestsByOrganization(organization.userId);
  const approveMutation = useApproveCancellationRequest();
  const rejectMutation = useRejectCancellationRequest();

  const handleAction = (request: CancellationRequest, action: "approve" | "reject") => {
    setSelectedRequest(request);
    setActionType(action);
    setRefundDeposit(true);
    setAdminNotes("");
    setActionDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedRequest) return;

    try {
      if (actionType === "approve") {
        await approveMutation.mutateAsync({
          requestId: selectedRequest.id,
          adminNotes: adminNotes || undefined,
          refundDeposit,
        });
        toast.success("Cancellation Approved", {
          description: `Contract has been cancelled${refundDeposit ? " and deposit will be refunded" : ""}`,
        });
      } else {
        if (!adminNotes.trim()) {
          toast.error("Reason Required", {
            description: "Please provide a reason for rejection",
          });
          return;
        }
        await rejectMutation.mutateAsync({
          requestId: selectedRequest.id,
          adminNotes,
        });
        toast.success("Cancellation Rejected", {
          description: "The contract will remain active",
        });
      }
      setActionDialogOpen(false);
      setAdminNotes("");
      setSelectedRequest(null);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to process the request";
      toast.error("Action Failed", {
        description: errorMessage,
      });
    }
  };

  const requests = data?.data || [];
  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;

  const skeletonKeys = useMemo(
    () => Array.from({ length: 3 }, (_, i) => `cancellation-skeleton-${i}`),
    []
  );

  if (isLoading) {
    return (
      <div className="p-6 space-y-3">
        {skeletonKeys.map((key) => (
          <Skeleton key={key} className="h-40 w-full" />
        ))}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <XCircle className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Cancellation Requests</h3>
        <p className="text-sm text-muted-foreground">
          There are no cancellation requests from this organization.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 border rounded-lg bg-amber-50">
          <p className="text-sm text-muted-foreground mb-1">Pending Review</p>
          <p className="text-2xl font-bold text-amber-700">{pendingCount}</p>
        </div>
        <div className="p-4 border rounded-lg bg-green-50">
          <p className="text-sm text-muted-foreground mb-1">Approved</p>
          <p className="text-2xl font-bold text-green-700">{approvedCount}</p>
        </div>
        <div className="p-4 border rounded-lg bg-red-50">
          <p className="text-sm text-muted-foreground mb-1">Rejected</p>
          <p className="text-2xl font-bold text-red-700">{rejectedCount}</p>
        </div>
      </div>

      {/* Pending Requests Alert */}
      {pendingCount > 0 && (
        <div className="mb-6 p-4 border border-amber-200 rounded-lg bg-amber-50 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <p className="text-sm text-amber-800">
            <span className="font-semibold">{pendingCount}</span> cancellation request
            {pendingCount > 1 ? "s" : ""} pending your review
          </p>
        </div>
      )}

      {/* Requests List */}
      <div className="space-y-4">
        {requests.map((request) => (
          <div
            key={request.id}
            className={`p-5 border rounded-lg transition-colors ${
              request.status === "pending"
                ? "border-amber-200 bg-amber-50/50"
                : "hover:bg-accent/50"
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    request.status === "pending" ? "bg-amber-100" : "bg-primary/10"
                  }`}
                >
                  <Laptop
                    className={`h-5 w-5 ${
                      request.status === "pending" ? "text-amber-600" : "text-primary"
                    }`}
                  />
                </div>
                <div>
                  <h4 className="font-semibold">
                    {request.deviceBrand || "Unknown"} {request.deviceName || "Device"}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Request ID: {request.id.slice(0, 8)}...
                  </p>
                </div>
              </div>
              <Badge variant="outline" className={statusColors[request.status]}>
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </Badge>
            </div>

            {/* Request Details */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-sm">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <DollarSign className="h-3 w-3" />
                  Refund Amount
                </div>
                <p className="font-semibold text-green-600">${request.refundAmount.toFixed(2)}</p>
              </div>
              {request.penaltyAmount !== undefined && request.penaltyAmount > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <DollarSign className="h-3 w-3" />
                    Penalty
                  </div>
                  <p className="font-semibold text-red-600">
                    ${request.penaltyAmount.toFixed(2)}
                  </p>
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <Calendar className="h-3 w-3" />
                  Requested On
                </div>
                <p className="font-semibold text-xs">
                  {new Date(request.createdAt).toLocaleDateString()}
                </p>
              </div>
              {request.approvedAt && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <CheckCircle className="h-3 w-3" />
                    Approved On
                  </div>
                  <p className="font-semibold text-xs">
                    {new Date(request.approvedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
              {request.rejectedAt && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <XCircle className="h-3 w-3" />
                    Rejected On
                  </div>
                  <p className="font-semibold text-xs">
                    {new Date(request.rejectedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>

            {/* Cancellation Reason */}
            <div className="mb-4 p-3 bg-accent/50 rounded-lg">
              <p className="text-sm font-medium mb-1">Customer&apos;s Reason:</p>
              <p className="text-sm text-muted-foreground">{request.cancellationReason}</p>
            </div>

            {/* Admin Notes */}
            {request.adminNotes && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm font-medium mb-1">Admin Notes:</p>
                <p className="text-sm text-muted-foreground">{request.adminNotes}</p>
              </div>
            )}

            {/* Action Buttons - Only for pending requests */}
            {request.status === "pending" && (
              <div className="flex gap-2 pt-4 border-t">
                <Button
                  variant="default"
                  size="sm"
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => handleAction(request, "approve")}
                >
                  <CheckCircle className="h-4 w-4 mr-1.5" />
                  Approve Cancellation
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleAction(request, "reject")}
                >
                  <XCircle className="h-4 w-4 mr-1.5" />
                  Reject Request
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Action Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "approve" ? "Approve" : "Reject"} Cancellation Request
            </DialogTitle>
            <DialogDescription>
              {actionType === "approve"
                ? "Approving will cancel the contract and mark the device as retired."
                : "Rejecting will keep the contract active and notify the customer."}
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              {/* Device Info */}
              <div className="p-4 border rounded-lg bg-accent/50">
                <h4 className="font-semibold mb-1">
                  {selectedRequest.deviceBrand || "Unknown"}{" "}
                  {selectedRequest.deviceName || "Device"}
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  {selectedRequest.cancellationReason}
                </p>
                <div className="flex gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Refund Amount:</span>
                    <span className="font-semibold ml-2 text-green-600">
                      ${selectedRequest.refundAmount.toFixed(2)}
                    </span>
                  </div>
                  {selectedRequest.penaltyAmount !== undefined &&
                    selectedRequest.penaltyAmount > 0 && (
                      <div>
                        <span className="text-muted-foreground">Penalty:</span>
                        <span className="font-semibold ml-2 text-red-600">
                          ${selectedRequest.penaltyAmount.toFixed(2)}
                        </span>
                      </div>
                    )}
                </div>
              </div>

              {/* Refund Deposit Option (only for approve) */}
              {actionType === "approve" && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 rounded-lg border border-green-100">
                  <Checkbox
                    id="refund-deposit"
                    checked={refundDeposit}
                    onCheckedChange={(checked) => setRefundDeposit(checked as boolean)}
                  />
                  <Label htmlFor="refund-deposit" className="text-sm font-normal cursor-pointer">
                    Refund deposit of ${selectedRequest.refundAmount.toFixed(2)} to customer
                  </Label>
                </div>
              )}

              {/* Admin Notes */}
              <div className="space-y-2">
                <Label htmlFor="admin-notes">
                  Admin Notes{" "}
                  {actionType === "reject" && <span className="text-destructive">*</span>}
                </Label>
                <Textarea
                  id="admin-notes"
                  placeholder={
                    actionType === "approve"
                      ? "Optional notes about this approval..."
                      : "Provide a reason for rejection (required)..."
                  }
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setActionDialogOpen(false)}
              disabled={approveMutation.isPending || rejectMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant={actionType === "approve" ? "default" : "destructive"}
              className={actionType === "approve" ? "bg-green-600 hover:bg-green-700" : ""}
              onClick={handleConfirmAction}
              disabled={
                approveMutation.isPending ||
                rejectMutation.isPending ||
                (actionType === "reject" && !adminNotes.trim())
              }
            >
              {approveMutation.isPending || rejectMutation.isPending ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {actionType === "approve" ? (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-2" />
                  )}
                  {actionType === "approve" ? "Approve Cancellation" : "Reject Request"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
