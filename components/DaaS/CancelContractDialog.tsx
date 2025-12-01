"use client";

import { useState } from "react";
import { useCancelContract } from "@/lib/hooks/useDaas";
import type { OrganizationRentalDevice } from "@/lib/api/daas";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

interface CancelContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: OrganizationRentalDevice | null;
  userId: string;
}

export function CancelContractDialog({
  open,
  onOpenChange,
  device,
  userId,
}: CancelContractDialogProps) {
  const [reason, setReason] = useState("");
  const [refundDeposit, setRefundDeposit] = useState(false);

  const cancelMutation = useCancelContract();

  const handleCancel = async () => {
    if (!device) return;

    try {
      await cancelMutation.mutateAsync({
        userId,
        ownedDevicesId: device.ownedDevicesId,
        reason: reason || undefined,
        refundDeposit,
      });

      toast.success("Contract Cancelled", {
        description: "The rental contract has been cancelled successfully",
      });

      setReason("");
      setRefundDeposit(false);
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to cancel the contract";
      toast.error("Cancellation Failed", {
        description: errorMessage,
      });
    }
  };

  if (!device) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel Rental Contract</DialogTitle>
          <DialogDescription>
            Are you sure you want to cancel this rental contract? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Device Info */}
          <div className="p-4 border rounded-lg bg-accent/50">
            <h4 className="font-semibold mb-1">
              {device.brand} {device.name}
            </h4>
            {device.modelName && (
              <p className="text-sm text-muted-foreground mb-2">{device.modelName}</p>
            )}
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Monthly Rental:</span>
                <span className="font-semibold ml-2">${device.monthlyRental.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Deposit:</span>
                <span className="font-semibold ml-2">${device.deposit.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="cancel-reason">Reason (Optional)</Label>
            <Textarea
              id="cancel-reason"
              placeholder="Provide a reason for cancellation..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          {/* Refund Deposit */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="refund-deposit"
              checked={refundDeposit}
              onCheckedChange={(checked) => setRefundDeposit(checked as boolean)}
            />
            <Label
              htmlFor="refund-deposit"
              className="text-sm font-normal cursor-pointer"
            >
              Refund deposit of ${device.deposit.toFixed(2)}
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={cancelMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={cancelMutation.isPending}
          >
            {cancelMutation.isPending ? (
              <>
                <Clock className="h-4 w-4 mr-2 animate-spin" />
                Cancelling...
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                Cancel Contract
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

