"use client";

import {
  Laptop,
  Users,
  Activity,
  ChartLine,
  ShoppingCart,
  Shield,
  Truck,
  CreditCard,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AllLogsTab from "./AllLogsTab";
import DeviceLogsTab from "./DeviceLogsTab";
import EmployeeLogsTab from "./EmployeeLogsTab";
import ActivityLogsTab from "./ActivityLogsTab";
import BuybackLogsTab from "./BuybackLogsTab";
import MDMLogsTab from "./MDMLogsTab";
import ShipmentLogsTab from "./ShipmentLogsTab";
import OrderLogsTab from "./OrderLogsTab";

type RequestedLogTabType = "all" | "device" | "employee" | "activity" | "buyback" | "mdm" | "shipment" | "order";

interface TabItem {
  value: RequestedLogTabType;
  label: string;
  icon: LucideIcon;
}

const tabs: TabItem[] = [
  { value: "all", label: "All Logs", icon: ChartLine },
  { value: "device", label: "Device Logs", icon: Laptop },
  { value: "employee", label: "Employee Logs", icon: Users },
  { value: "activity", label: "Activity Logs", icon: Activity },
  { value: "buyback", label: "Buyback Logs", icon: ShoppingCart },
  { value: "mdm", label: "MDM Logs", icon: Shield },
  { value: "shipment", label: "Shipment Logs", icon: Truck },
  { value: "order", label: "Order Logs", icon: CreditCard },
];

interface RequestedDevicesLogsViewProps {
  organizationId: string;
  searchTerm: string;
}

export default function RequestedDevicesLogsView({
  organizationId,
  searchTerm,
}: RequestedDevicesLogsViewProps) {
  const [activeTab, setActiveTab] = useState<RequestedLogTabType>("all");

  const activeTabItem = tabs.find((tab) => tab.value === activeTab);
  const ActiveIcon = activeTabItem?.icon || ChartLine;

  const renderTabContent = () => {
    switch (activeTab) {
      case "all":
        return <AllLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      case "device":
        return <DeviceLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      case "employee":
        return <EmployeeLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      case "activity":
        return <ActivityLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      case "buyback":
        return <BuybackLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      case "mdm":
        return <MDMLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      case "shipment":
        return <ShipmentLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      case "order":
        return <OrderLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
      default:
        return <AllLogsTab organizationId={organizationId} searchTerm={searchTerm} rentalDevice={false} />;
    }
  };

  return (
    <Card className="border-0 shadow-none bg-transparent w-full max-w-full overflow-hidden">
      <CardContent className="p-0 w-full max-w-full overflow-hidden">
        {/* Mobile/Tablet Dropdown (< lg) */}
        <div className="lg:hidden border-b border-border px-3 sm:px-4 py-3">
          <Select value={activeTab} onValueChange={(value) => setActiveTab(value as RequestedLogTabType)}>
            <SelectTrigger className="w-full h-10 bg-white">
              <div className="flex items-center gap-2">
                <ActiveIcon className="h-4 w-4 text-primary" />
                <SelectValue placeholder="Select log type" />
              </div>
            </SelectTrigger>
            <SelectContent>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <SelectItem key={tab.value} value={tab.value}>
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* Desktop Tabs (>= lg) */}
        <div className="hidden lg:block">
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as RequestedLogTabType)}
          >
            <div className="border-b border-border pt-3 px-4 xl:px-6">
              <TabsList className="bg-transparent h-auto p-0 w-full justify-start xl:justify-between gap-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="flex items-center gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white px-3 xl:px-4 py-2 text-xs xl:text-sm rounded-md transition-all"
                    >
                      <Icon className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
                      <span className="whitespace-nowrap">{tab.label.replace(" Logs", "")}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>
          </Tabs>
        </div>

        {/* Tab Contents */}
        <div className="p-2 sm:p-3 md:p-4 lg:p-6">
          {renderTabContent()}
        </div>
      </CardContent>
    </Card>
  );
}

