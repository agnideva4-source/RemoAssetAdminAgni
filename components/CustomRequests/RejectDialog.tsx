"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { XCircle } from "lucide-react";

interface RejectDialogProps {
  selectedRequest: DeviceRequestWithUser | null;
  rejectionReason: string;
  setRejectionReason: (reason: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

export function RejectDialog({
  selectedRequest,
  rejectionReason,
  setRejectionReason,
  onClose,
  onConfirm,
  isLoading,
}: RejectDialogProps) {
  return (
    <Dialog open={!!selectedRequest} onOpenChange={onClose}>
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

        {selectedRequest && (
          <div className="space-y-4">
            {/* Request Summary */}
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="text-sm font-medium text-gray-900">
                {selectedRequest.organizationName}
              </div>
              <div className="text-xs text-muted-foreground">
                ID: {selectedRequest.id.slice(0, 8)}...
              </div>
            </div>

            {/* Rejection Reason Input */}
            <div className="space-y-2">
              <label htmlFor="rejectionReason" className="text-sm font-medium">
                Rejection Reason (Optional)
              </label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejecting this request..."
                rows={4}
                className="resize-none"
              />
              <div className="text-xs text-muted-foreground">
                {rejectionReason.length}/500 characters
              </div>
            </div>

            {/* Dialog Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={onConfirm}
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? (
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
  );
}
