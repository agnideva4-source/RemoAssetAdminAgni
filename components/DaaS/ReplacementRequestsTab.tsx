"use client";

import { useMemo, useState } from "react";
import {
  useDaasReplacementRequests,
  useApproveReplacementRequest,
  useRejectReplacementRequest,
} from "@/lib/hooks/useDaas";
import type { OrganizationRentalOverview, ReplacementRequest } from "@/lib/api/daas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react";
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

interface ReplacementRequestsTabProps {
  organization: OrganizationRentalOverview;
}

const urgencyColors = {
  low: "bg-green-500/10 text-green-700 border-green-200",
  medium: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  high: "bg-red-500/10 text-red-700 border-red-200",
};

const statusColors = {
  pending: "bg-blue-500/10 text-blue-700 border-blue-200",
  approved: "bg-green-500/10 text-green-700 border-green-200",
  rejected: "bg-red-500/10 text-red-700 border-red-200",
};

export function ReplacementRequestsTab({ organization }: ReplacementRequestsTabProps) {
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ReplacementRequest | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject">("approve");
  const [adminNotes, setAdminNotes] = useState("");

  const { data, isLoading } = useDaasReplacementRequests(organization.userId);
  const approveMutation = useApproveReplacementRequest();
  const rejectMutation = useRejectReplacementRequest();

  const handleAction = (request: ReplacementRequest, action: "approve" | "reject") => {
    setSelectedRequest(request);
    setActionType(action);
    setActionDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedRequest) return;

    try {
      if (actionType === "approve") {
        await approveMutation.mutateAsync({
          requestId: selectedRequest.id,
          adminNotes: adminNotes || undefined,
        });
        toast.success("Request Approved", {
          description: "Replacement request has been approved successfully",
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
        toast.success("Request Rejected", {
          description: "Replacement request has been rejected",
        });
      }
      setActionDialogOpen(false);
      setAdminNotes("");
      setSelectedRequest(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to process the request";
      toast.error("Action Failed", {
        description: errorMessage,
      });
    }
  };

  const requests = data?.data || [];
  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;

  const skeletonKeys = useMemo(() => Array.from({ length: 3 }, (_, i) => `replacement-skeleton-${i}`), []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-3">
        {skeletonKeys.map((key) => (
          <Skeleton key={key} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <RefreshCw className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Replacement Requests</h3>
        <p className="text-sm text-muted-foreground">
          There are no replacement requests for this organization.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Pending</p>
          <p className="text-2xl font-bold">{pendingCount}</p>
        </div>
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Approved</p>
          <p className="text-2xl font-bold">{approvedCount}</p>
        </div>
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Rejected</p>
          <p className="text-2xl font-bold">{rejectedCount}</p>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-3">
        {requests.map((request) => (
          <div
            key={request.id}
            className="p-5 border rounded-lg hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <RefreshCw className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">
                    {request.deviceBrand} {request.deviceName}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {new Date(request.createdAt).toLocaleDateString()} at{" "}
                    {new Date(request.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={urgencyColors[request.urgency]}>
                  {request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)}
                </Badge>
                <Badge variant="outline" className={statusColors[request.status]}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                </Badge>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium mb-1">Reason:</p>
              <p className="text-sm text-muted-foreground">{request.reason}</p>
            </div>

            {request.adminNotes && (
              <div className="mb-4 p-3 bg-accent/50 rounded-lg">
                <p className="text-sm font-medium mb-1">Admin Notes:</p>
                <p className="text-sm text-muted-foreground">{request.adminNotes}</p>
              </div>
            )}

            {request.status === "pending" && (
              <div className="flex gap-2 pt-2 border-t">
                <Button
                  variant="default"
                  size="sm"
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => handleAction(request, "approve")}
                >
                  <CheckCircle className="h-4 w-4 mr-1.5" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleAction(request, "reject")}
                >
                  <XCircle className="h-4 w-4 mr-1.5" />
                  Reject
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
              {actionType === "approve" ? "Approve" : "Reject"} Replacement Request
            </DialogTitle>
            <DialogDescription>
              {actionType === "approve"
                ? "Approving this request will notify the organization and start the replacement process."
                : "Rejecting this request will notify the organization with your reason."}
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-accent/50">
                <h4 className="font-semibold mb-1">
                  {selectedRequest.deviceBrand} {selectedRequest.deviceName}
                </h4>
                <p className="text-sm text-muted-foreground">{selectedRequest.reason}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-notes">
                  Admin Notes {actionType === "reject" && <span className="text-destructive">*</span>}
                </Label>
                <Textarea
                  id="admin-notes"
                  placeholder={
                    actionType === "approve"
                      ? "Optional notes for the organization..."
                      : "Provide a reason for rejection..."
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
                  {actionType === "approve" ? "Approve Request" : "Reject Request"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

