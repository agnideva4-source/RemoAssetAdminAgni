"use client";

import { useState } from "react";
import type { OrganizationRentalOverview, OrganizationRentalDevice } from "@/lib/api/daas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CancelContractDialog } from "./CancelContractDialog";
import { Laptop, Calendar, DollarSign, User, XCircle } from "lucide-react";

interface CancelContractTabProps {
  organization: OrganizationRentalOverview;
}

const statusColors = {
  active: "bg-green-500/10 text-green-700 border-green-200",
  inactive: "bg-gray-500/10 text-gray-700 border-gray-200",
  lost: "bg-red-500/10 text-red-700 border-red-200",
  damaged: "bg-orange-500/10 text-orange-700 border-orange-200",
  retired: "bg-slate-500/10 text-slate-700 border-slate-200",
};

export function CancelContractTab({ organization }: CancelContractTabProps) {
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<OrganizationRentalDevice | null>(null);

  const handleCancelContract = (device: OrganizationRentalDevice) => {
    setSelectedDevice(device);
    setCancelDialogOpen(true);
  };

  // Filter only active devices (not retired)
  const activeDevices = organization.devicesRented.filter(
    (device) => device.status !== "retired"
  );

  if (activeDevices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <XCircle className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Active Contracts</h3>
        <p className="text-sm text-muted-foreground">
          There are no active rental contracts to cancel for this organization.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Active Contracts</p>
          <p className="text-2xl font-bold">{activeDevices.length}</p>
        </div>
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Total Monthly</p>
          <p className="text-2xl font-bold">
            ${organization.totalMonthlyRental.toFixed(2)}
          </p>
        </div>
        <div className="p-4 border rounded-lg bg-accent/50">
          <p className="text-sm text-muted-foreground mb-1">Total Deposit</p>
          <p className="text-2xl font-bold">
            ${organization.totalDeposit.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Devices List */}
      <div className="space-y-3">
        {activeDevices.map((device) => {
          const startDate = new Date(device.startDate);
          const monthsActive = Math.floor(
            (Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
          );

          return (
            <div
              key={device.id}
              className="p-5 border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Laptop className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold">
                      {device.brand} {device.name}
                    </h4>
                    {device.modelName && (
                      <p className="text-sm text-muted-foreground">{device.modelName}</p>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className={statusColors[device.status]}>
                  {device.status.charAt(0).toUpperCase() + device.status.slice(1)}
                </Badge>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-sm">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <DollarSign className="h-3 w-3" />
                    Monthly Rental
                  </div>
                  <p className="font-semibold">${device.monthlyRental.toFixed(2)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <DollarSign className="h-3 w-3" />
                    Deposit
                  </div>
                  <p className="font-semibold">${device.deposit.toFixed(2)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <Calendar className="h-3 w-3" />
                    Start Date
                  </div>
                  <p className="font-semibold text-xs">
                    {startDate.toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <Calendar className="h-3 w-3" />
                    Duration
                  </div>
                  <p className="font-semibold">{monthsActive} months</p>
                </div>
              </div>

              {device.employeeId && (
                <div className="mb-4 p-3 bg-accent/50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Assigned to:</span>
                    <span className="font-medium">
                      {device.employeeName || "Employee"}
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t">
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full md:w-auto"
                  onClick={() => handleCancelContract(device)}
                >
                  <XCircle className="h-4 w-4 mr-1.5" />
                  Cancel Contract
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cancel Dialog */}
      <CancelContractDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        device={selectedDevice}
        userId={organization.userId}
      />
    </div>
  );
}

