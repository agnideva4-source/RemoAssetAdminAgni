"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Shipment, ShipmentEmployee } from "@/lib/interface/shipment";
import ShipmentStatusBadge from "./ShipmentStatusBadge";
import {
  AlertTriangle,
  Search,
  User,
  Laptop,
  ArrowRight,
  Truck,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ReassignDeviceDialogProps {
  shipment: Shipment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (
    shipment: Shipment,
    newEmployee: ShipmentEmployee,
    createNewShipment: boolean
  ) => void;
  employees?: ShipmentEmployee[];
  isLoading?: boolean;
}

// Mock employees for demo
const mockEmployees: ShipmentEmployee[] = [
  {
    id: "emp-1",
    name: "Jane Smith",
    email: "jane.smith@acme.com",
    department: "Marketing",
  },
  {
    id: "emp-2",
    name: "Bob Wilson",
    email: "bob.wilson@acme.com",
    department: "Sales",
  },
  {
    id: "emp-3",
    name: "Alice Brown",
    email: "alice.brown@acme.com",
    department: "HR",
  },
  {
    id: "emp-4",
    name: "Charlie Davis",
    email: "charlie.davis@acme.com",
    department: "Engineering",
  },
  {
    id: "emp-5",
    name: "Diana Evans",
    email: "diana.evans@acme.com",
    department: "Finance",
  },
  {
    id: "emp-6",
    name: "Edward Ford",
    email: "edward.ford@acme.com",
    department: "Operations",
  },
];

export default function ReassignDeviceDialog({
  shipment,
  open,
  onOpenChange,
  onConfirm,
  employees = mockEmployees,
  isLoading = false,
}: ReassignDeviceDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] =
    useState<ShipmentEmployee | null>(null);
  const [createNewShipment, setCreateNewShipment] = useState(true);
  const [step, setStep] = useState<"confirm" | "select">("confirm");

  const isInTransit =
    shipment?.status === "in_transit" ||
    shipment?.status === "out_for_delivery";

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      // Don't show the currently assigned employee
      if (emp.id === shipment?.assignedEmployee?.id) return false;

      const searchLower = searchTerm.toLowerCase();
      return (
        emp.name.toLowerCase().includes(searchLower) ||
        emp.email.toLowerCase().includes(searchLower) ||
        emp.department?.toLowerCase().includes(searchLower)
      );
    });
  }, [employees, searchTerm, shipment?.assignedEmployee?.id]);

  const handleClose = () => {
    setStep("confirm");
    setSelectedEmployee(null);
    setSearchTerm("");
    setCreateNewShipment(true);
    onOpenChange(false);
  };

  const handleConfirmUnassign = () => {
    setStep("select");
  };

  const handleSelectEmployee = (employee: ShipmentEmployee) => {
    setSelectedEmployee(employee);
  };

  const handleConfirmReassign = () => {
    if (shipment && selectedEmployee) {
      onConfirm(shipment, selectedEmployee, createNewShipment);
      handleClose();
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (!shipment) return null;

  // Show warning for in-transit shipments
  if (isInTransit) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Cannot Reassign
            </DialogTitle>
            <DialogDescription>
              This device is currently in transit and cannot be reassigned until
              delivery is confirmed.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <Truck className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-sm">{shipment.device.name}</p>
                <p className="text-xs text-muted-foreground">
                  SN: {shipment.device.serialNumber}
                </p>
              </div>
              <ShipmentStatusBadge
                status={shipment.status}
                size="sm"
                className="ml-auto"
              />
            </div>

            {shipment.estimatedDeliveryDate && (
              <p className="text-sm text-muted-foreground text-center">
                Estimated Delivery:{" "}
                <span className="font-medium">
                  {new Date(shipment.estimatedDeliveryDate).toLocaleDateString()}
                </span>
              </p>
            )}
          </div>

          <DialogFooter>
            <Button onClick={handleClose} className="w-full">
              Understood
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Reassign Device
          </DialogTitle>
          <DialogDescription>
            {step === "confirm"
              ? "This will unassign the device from the current employee."
              : "Select a new employee to assign this device to."}
          </DialogDescription>
        </DialogHeader>

        {step === "confirm" ? (
          <div className="space-y-4 py-2">
            {/* Device Info */}
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <div className="p-2 bg-white rounded-lg border">
                <Laptop className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{shipment.device.name}</p>
                <p className="text-xs text-muted-foreground">
                  SN: {shipment.device.serialNumber}
                </p>
              </div>
              <ShipmentStatusBadge status={shipment.status} size="sm" />
            </div>

            {/* Current Assignment */}
            {shipment.assignedEmployee && (
              <div className="p-3 border rounded-lg">
                <p className="text-xs text-muted-foreground mb-2">
                  Currently Assigned To
                </p>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={shipment.assignedEmployee.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {getInitials(shipment.assignedEmployee.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{shipment.assignedEmployee.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {shipment.assignedEmployee.email}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Warning */}
            <Alert className="bg-yellow-50 border-yellow-200">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                This will unassign the device from{" "}
                <strong>{shipment.assignedEmployee?.name}</strong>. The employee
                will be notified about this change.
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {/* Reassignment Flow Visual */}
            <div className="flex items-center justify-center gap-2 p-3 bg-muted/30 rounded-lg">
              <div className="text-center">
                <Avatar className="h-8 w-8 mx-auto mb-1">
                  <AvatarFallback className="bg-red-100 text-red-600 text-xs">
                    {shipment.assignedEmployee
                      ? getInitials(shipment.assignedEmployee.name)
                      : "?"}
                  </AvatarFallback>
                </Avatar>
                <p className="text-[10px] text-muted-foreground">From</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="text-center">
                <Avatar className="h-8 w-8 mx-auto mb-1">
                  <AvatarFallback
                    className={cn(
                      "text-xs",
                      selectedEmployee
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-400"
                    )}
                  >
                    {selectedEmployee ? getInitials(selectedEmployee.name) : "?"}
                  </AvatarFallback>
                </Avatar>
                <p className="text-[10px] text-muted-foreground">To</p>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Employee List */}
            <ScrollArea className="h-[200px] rounded-lg border">
              <div className="p-1">
                {filteredEmployees.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No employees found</p>
                  </div>
                ) : (
                  filteredEmployees.map((employee) => (
                    <button
                      key={employee.id}
                      type="button"
                      onClick={() => handleSelectEmployee(employee)}
                      className={cn(
                        "w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-left",
                        selectedEmployee?.id === employee.id
                          ? "bg-primary/10 border border-primary"
                          : "hover:bg-muted/50"
                      )}
                    >
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={employee.avatar} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {getInitials(employee.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {employee.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {employee.email}
                        </p>
                      </div>
                      {employee.department && (
                        <span className="text-[10px] px-2 py-0.5 bg-muted rounded-full">
                          {employee.department}
                        </span>
                      )}
                      {selectedEmployee?.id === employee.id && (
                        <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>

            {/* Create Shipment Checkbox */}
            {selectedEmployee && (
              <div className="flex items-center space-x-2 p-3 bg-muted/30 rounded-lg">
                <Checkbox
                  id="create-shipment"
                  checked={createNewShipment}
                  onCheckedChange={(checked) =>
                    setCreateNewShipment(checked as boolean)
                  }
                />
                <label
                  htmlFor="create-shipment"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Create new shipment for reassignment
                </label>
              </div>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          {step === "confirm" ? (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handleConfirmUnassign}>
                Continue to Select Employee
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setStep("confirm")}>
                Back
              </Button>
              <Button
                onClick={handleConfirmReassign}
                disabled={!selectedEmployee || isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </div>
                ) : (
                  "Confirm Reassignment"
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
