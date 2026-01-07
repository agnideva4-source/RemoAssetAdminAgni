"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrganizationCounters } from "@/lib/hooks/useOrganizationCounters";
import { BsDeviceSsd } from "react-icons/bs";
import { FiUsers } from "react-icons/fi";
import { HiArrowUpRight } from "react-icons/hi2";
import { MdDevices, MdOutlinePersonPin } from "react-icons/md";
import OrganizationStatsDialog, { type StatType } from "./OrganizationStatsDialog";

interface OrganizationCountersProps {
  userId: string;
}

interface CounterItem {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  statType: StatType;
}

export default function OrganizationCounters({
  userId,
}: OrganizationCountersProps) {
  const { data, isLoading, error, isError } = useOrganizationCounters(userId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedStatType, setSelectedStatType] = useState<StatType | null>(null);

  const handleCardClick = (statType: StatType) => {
    setSelectedStatType(statType);
    setDialogOpen(true);
  };

  const counters: CounterItem[] = [
    {
      title: "Total Employees",
      value: data?.data?.totalEmployees ?? 0,
      icon: FiUsers,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      statType: "totalEmployees",
    },
    {
      title: "Active Employees",
      value: data?.data?.activeEmployees ?? 0,
      icon: MdOutlinePersonPin,
      color: "text-green-600",
      bgColor: "bg-green-100",
      statType: "activeEmployees",
    },
    {
      title: "Owned Devices",
      value: data?.data?.ownedDevices ?? 0,
      icon: BsDeviceSsd,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      statType: "ownedDevices",
    },
    {
      title: "Rental Devices",
      value: data?.data?.ownedRentalDevices ?? 0,
      icon: MdDevices,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      statType: "rentalDevices",
    },
  ];

  // Show error state if there's an error
  if (isError) {
    return (
      <div className="p-4 bg-red-50 rounded-lg border border-red-200 text-red-700">
        <p className="font-medium">Failed to load organization counters</p>
        <p className="text-sm mt-1">{error?.message || "Unknown error"}</p>
      </div>
    );
  }

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm p-4">
      {/* Section Header */}
      <div className="flex items-center gap-2 mb-4">
        <FiUsers className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold text-gray-900">
          Organization Statistics
        </h3>
        {data?.success === false && (
          <span className="text-xs text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full ml-auto">
            Data may be incomplete
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {counters.map((counter) => {
          const Icon = counter.icon;
          return (
            <Card
              key={counter.title}
              className="relative overflow-hidden border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-in-out cursor-pointer"
              onClick={() => handleCardClick(counter.statType)}
            >
            <CardContent className="p-4 relative">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500 mb-1">
                    {counter.title}
                  </p>
                  {isLoading ? (
                    <Skeleton className="h-9 w-16 rounded-md" />
                  ) : (
                    <h2 className="text-3xl font-bold text-primary">
                      {counter.value}
                    </h2>
                  )}
                </div>
                <div
                  className={`p-2.5 rounded-xl ${counter.bgColor} flex items-center justify-center`}
                >
                  <Icon className={`size-5 ${counter.color}`} />
                </div>
              </div>

              {/* Decorative arrow */}
              <div className="absolute bottom-2 right-2 opacity-10">
                <HiArrowUpRight className="size-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        );
      })}
      </div>

      {/* Stats Detail Dialog */}
      <OrganizationStatsDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        userId={userId}
        statType={selectedStatType}
      />
    </Card>
  );
}

