"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useEmployeesByUser, type Employee } from "@/lib/hooks/useEmployees";
import {
  useOwnedDevicesByUser,
  type OwnedDevice,
} from "@/lib/hooks/useOwnedDevices";
import { useUser } from "@/lib/hooks/useUsers";
import {
  FiUsers,
  FiMail,
  FiBriefcase,
  FiMapPin,
  FiPhone,
  FiCalendar,
  FiHome,
} from "react-icons/fi";
import {
  MdOutlinePersonPin,
  MdDevices,
  MdOutlineDevicesOther,
} from "react-icons/md";
import { BsDeviceSsd, BsLaptop } from "react-icons/bs";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import Image from "next/image";

export type StatType =
  | "totalEmployees"
  | "activeEmployees"
  | "ownedDevices"
  | "rentalDevices";

interface OrganizationStatsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  statType: StatType | null;
}

const statConfig = {
  totalEmployees: {
    title: "All Employees",
    icon: FiUsers,
  },
  activeEmployees: {
    title: "Active Employees",
    icon: MdOutlinePersonPin,
  },
  ownedDevices: {
    title: "Owned Devices",
    icon: BsDeviceSsd,
  },
  rentalDevices: {
    title: "Rental Devices",
    icon: MdDevices,
  },
};

// Format date helper
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Detailed Employee Card for Total Employees view
function DetailedEmployeeCard({ employee }: { employee: Employee }) {
  const statusText = employee.status === 2 ? "Active" : "Inactive";
  const initials = employee.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const address = [
    employee.addressLine1,
    employee.addressLine2,
    employee.street,
    employee.stateProvince,
    employee.country,
    employee.pincodeZip,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="rounded-lg border bg-white p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        {/* Avatar Section */}
        <div className="shrink-0">
          <Avatar className="h-14 w-14">
            <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-lg">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Info Section */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-semibold text-gray-900 text-base">
                {employee.name}
              </h4>
              {employee.jobTitle && (
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                  <FiBriefcase className="h-3.5 w-3.5" />
                  {employee.jobTitle}
                  {employee.department && (
                    <span className="text-muted-foreground/60">
                      • {employee.department}
                    </span>
                  )}
                </p>
              )}
            </div>
            <Badge variant={employee.status === 2 ? "default" : "secondary"}>
              {statusText}
            </Badge>
          </div>

          {/* Contact & Details Grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {employee.email && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <FiMail className="h-4 w-4 shrink-0" />
                <span className="truncate">{employee.email}</span>
              </div>
            )}

            {employee.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <FiPhone className="h-4 w-4 shrink-0" />
                <span>{employee.phone}</span>
              </div>
            )}

            {address && (
              <div className="flex items-start gap-2 text-muted-foreground col-span-2">
                <FiHome className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{address}</span>
              </div>
            )}

            {employee.createdAt && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <FiCalendar className="h-4 w-4 shrink-0" />
                <span>Joined {formatDate(employee.createdAt)}</span>
              </div>
            )}
          </div>

          {/* Additional Notes */}
          {employee.additionalNotes && (
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground italic line-clamp-2">
                Note: {employee.additionalNotes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Compact Employee Card for Active Employees view
function CompactEmployeeCard({
  employee,
  assignedDeviceDetails = [],
}: {
  employee: Employee;
  assignedDeviceDetails?: OwnedDevice[];
}) {
  const initials = employee.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="rounded-lg border bg-white p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <Avatar className="h-11 w-11">
          <AvatarFallback className="bg-muted text-muted-foreground font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-gray-900 truncate">
              {employee.name}
            </h4>
            <Badge variant="default" className="text-xs">
              Active
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
            {employee.email && (
              <span className="flex items-center gap-1 truncate">
                <FiMail className="h-3 w-3" />
                {employee.email}
              </span>
            )}
            {employee.jobTitle && (
              <span className="flex items-center gap-1 truncate">
                <FiBriefcase className="h-3 w-3" />
                {employee.jobTitle}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Assigned Devices */}
      {assignedDeviceDetails.length > 0 && (
        <div className="mt-3 pt-3 border-t">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            <MdOutlineDevicesOther className="h-4 w-4" />
            <span>Assigned Devices ({assignedDeviceDetails.length})</span>
          </div>
          <div className="space-y-2">
            {assignedDeviceDetails.map((device) => (
              <div
                key={device.id}
                className="flex items-center gap-3 p-2.5 rounded-md bg-muted/50 border"
              >
                {device.image ? (
                  <div className="relative w-10 h-10 rounded-md overflow-hidden bg-gray-100 shrink-0">
                    <Image
                      src={device.image}
                      alt={device.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="p-2 rounded-md bg-muted shrink-0">
                    <BsLaptop className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{device.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {device.brand && <span>{device.brand}</span>}
                    {device.serialNumber && (
                      <>
                        {device.brand && <span>•</span>}
                        <span className="font-mono">
                          S/N: {device.serialNumber}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className="shrink-0 text-xs">
                  {device.status || "Active"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Device Card Component
function DeviceCard({
  device,
  isRental = false,
}: {
  device: OwnedDevice;
  isRental?: boolean;
}) {
  return (
    <div className="rounded-lg border bg-white p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        {device.image ? (
          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">
            <Image
              src={device.image}
              alt={device.name}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-muted shrink-0">
            {isRental ? (
              <MdDevices className="h-6 w-6 text-muted-foreground" />
            ) : (
              <BsDeviceSsd className="h-6 w-6 text-muted-foreground" />
            )}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-gray-900">{device.name}</h4>
            <Badge variant={device.assigned ? "default" : "secondary"}>
              {device.assigned ? "Assigned" : "Unassigned"}
            </Badge>
            {isRental && <Badge variant="outline">Rental</Badge>}
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            {device.brand && (
              <span className="flex items-center gap-1">
                <HiOutlineBuildingOffice2 className="h-3.5 w-3.5" />
                {device.brand}
              </span>
            )}
            {device.serialNumber && (
              <>
                <span className="text-muted-foreground/40">•</span>
                <span className="font-mono text-xs">
                  S/N: {device.serialNumber}
                </span>
              </>
            )}
          </div>

          {device.currentLocation && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
              <FiMapPin className="h-3 w-3" />
              <span>{device.currentLocation}</span>
            </div>
          )}
        </div>

        {device.status && (
          <Badge variant="outline" className="capitalize shrink-0">
            {device.status}
          </Badge>
        )}
      </div>
    </div>
  );
}

// Loading State Component
function LoadingState() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border bg-white p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-60" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Empty State Component
function EmptyState({
  message,
  icon: IconComponent,
}: {
  message: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const Icon = IconComponent || FiUsers;

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="p-4 rounded-2xl bg-muted mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}

export default function OrganizationStatsDialog({
  open,
  onOpenChange,
  userId,
  statType,
}: OrganizationStatsDialogProps) {
  const { data: userData, isLoading: userLoading } = useUser(userId);
  const cognitoUserId = userData?.cognitoUserId || userId;

  const { data: employees = [], isLoading: employeesLoading } =
    useEmployeesByUser(
      (statType === "totalEmployees" || statType === "activeEmployees") &&
        !userLoading
        ? cognitoUserId
        : undefined
    );

  const needDevices =
    statType === "ownedDevices" ||
    statType === "rentalDevices" ||
    statType === "activeEmployees";
  const { data: allOwnedDevices = [], isLoading: devicesLoading } =
    useOwnedDevicesByUser(
      needDevices && !userLoading ? cognitoUserId : undefined
    );

  if (!statType) return null;

  const config = statConfig[statType];
  const Icon = config.icon;

  const purchasedDevices = allOwnedDevices.filter((device) => !device.isRental);
  const rentalDevices = allOwnedDevices.filter(
    (device) => device.isRental === true
  );

  // Helper function to get assigned devices for an employee
  const getAssignedDeviceDetails = (employee: Employee): OwnedDevice[] => {
    const matchedDevices: OwnedDevice[] = [];
    const addedDeviceIds = new Set<string>();

    // Method 1: Match by employee.assignedDevices[].deviceId
    if (employee.assignedDevices && employee.assignedDevices.length > 0) {
      for (const assignedDevice of employee.assignedDevices) {
        const foundDevice = allOwnedDevices.find(
          (d) =>
            d.id === assignedDevice.deviceId ||
            d.originalDeviceId === assignedDevice.deviceId ||
            d.deviceId === assignedDevice.deviceId
        );
        if (foundDevice && !addedDeviceIds.has(foundDevice.id)) {
          matchedDevices.push(foundDevice);
          addedDeviceIds.add(foundDevice.id);
        }
      }
    }

    // Method 2: Match by device.employeeId === employee.id
    const devicesByEmployeeId = allOwnedDevices.filter(
      (d) => d.employeeId === employee.id && !addedDeviceIds.has(d.id)
    );
    for (const device of devicesByEmployeeId) {
      matchedDevices.push(device);
      addedDeviceIds.add(device.id);
    }

    return matchedDevices;
  };

  // Active employees = status 2 AND has at least one device assigned
  const activeEmployeesWithDevices = employees
    .filter((emp) => emp.status === 2)
    .filter((emp) => {
      // Check if employee has assignedDevices array
      if (emp.assignedDevices && emp.assignedDevices.length > 0) return true;
      // Or check if any device has this employee's ID
      return allOwnedDevices.some((d) => d.employeeId === emp.id);
    });

  const renderContent = () => {
    switch (statType) {
      case "totalEmployees": {
        if (userLoading || employeesLoading) return <LoadingState />;
        if (employees.length === 0) {
          return (
            <EmptyState
              message="No employees found for this organization"
              icon={FiUsers}
            />
          );
        }
        return (
          <div className="space-y-3">
            {employees.map((employee) => (
              <DetailedEmployeeCard key={employee.id} employee={employee} />
            ))}
          </div>
        );
      }

      case "activeEmployees": {
        if (userLoading || employeesLoading || devicesLoading)
          return <LoadingState />;
        if (activeEmployeesWithDevices.length === 0) {
          return (
            <EmptyState
              message="No active employees with assigned devices found"
              icon={MdOutlinePersonPin}
            />
          );
        }
        return (
          <div className="space-y-3">
            {activeEmployeesWithDevices.map((employee) => (
              <CompactEmployeeCard
                key={employee.id}
                employee={employee}
                assignedDeviceDetails={getAssignedDeviceDetails(employee)}
              />
            ))}
          </div>
        );
      }

      case "ownedDevices": {
        if (userLoading || devicesLoading) return <LoadingState />;
        if (purchasedDevices.length === 0) {
          return (
            <EmptyState message="No owned devices found" icon={BsDeviceSsd} />
          );
        }
        return (
          <div className="space-y-3">
            {purchasedDevices.map((device) => (
              <DeviceCard key={device.id} device={device} />
            ))}
          </div>
        );
      }

      case "rentalDevices": {
        if (userLoading || devicesLoading) return <LoadingState />;
        if (rentalDevices.length === 0) {
          return (
            <EmptyState message="No rental devices found" icon={MdDevices} />
          );
        }
        return (
          <div className="space-y-3">
            {rentalDevices.map((device) => (
              <DeviceCard key={device.id} device={device} isRental />
            ))}
          </div>
        );
      }

      default:
        return null;
    }
  };

  const getSubtitle = () => {
    switch (statType) {
      case "totalEmployees":
        return `${employees.length} employee${
          employees.length !== 1 ? "s" : ""
        }`;
      case "activeEmployees":
        return `${activeEmployeesWithDevices.length} employee${
          activeEmployeesWithDevices.length !== 1 ? "s" : ""
        } with devices`;
      case "ownedDevices":
        return `${purchasedDevices.length} device${
          purchasedDevices.length !== 1 ? "s" : ""
        }`;
      case "rentalDevices":
        return `${rentalDevices.length} rental device${
          rentalDevices.length !== 1 ? "s" : ""
        }`;
      default:
        return "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] p-0 gap-0 overflow-hidden">
        {/* Header with primary orange gradient */}
        <DialogHeader className="px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <DialogTitle className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-sm">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-semibold">{config.title}</span>
              <p className="text-sm text-white/90 font-normal">
                {getSubtitle()}
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 max-h-[calc(85vh-88px)]">
          <div className="p-4">{renderContent()}</div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
