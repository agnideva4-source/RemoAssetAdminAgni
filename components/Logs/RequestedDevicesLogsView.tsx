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
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AllLogsTab from "./AllLogsTab";
import DeviceLogsTab from "./DeviceLogsTab";
import EmployeeLogsTab from "./EmployeeLogsTab";
import ActivityLogsTab from "./ActivityLogsTab";
import BuybackLogsTab from "./BuybackLogsTab";
import MDMLogsTab from "./MDMLogsTab";
import ShipmentLogsTab from "./ShipmentLogsTab";
import OrderLogsTab from "./OrderLogsTab";

type RequestedLogTabType = "all" | "device" | "employee" | "activity" | "buyback" | "mdm" | "shipment" | "order";

interface RequestedDevicesLogsViewProps {
  organizationId: string;
  searchTerm: string;
}

export default function RequestedDevicesLogsView({
  organizationId,
  searchTerm,
}: RequestedDevicesLogsViewProps) {
  const [activeTab, setActiveTab] = useState<RequestedLogTabType>("all");

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardContent className="p-0">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as RequestedLogTabType)}
        >
          <div className="border-b border-border px-6 pt-4">
            <TabsList className="bg-transparent h-auto p-0 w-full justify-between">
              <TabsTrigger
                value="all"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <ChartLine className="h-4 w-4" />
                All Logs
              </TabsTrigger>
              <TabsTrigger
                value="device"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <Laptop className="h-4 w-4" />
                Device Logs
              </TabsTrigger>
              <TabsTrigger
                value="employee"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <Users className="h-4 w-4" />
                Employee Logs
              </TabsTrigger>
              <TabsTrigger
                value="activity"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <Activity className="h-4 w-4" />
                Activity Logs
              </TabsTrigger>
              <TabsTrigger
                value="buyback"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <ShoppingCart className="h-4 w-4" />
                Buyback Logs
              </TabsTrigger>
              <TabsTrigger
                value="mdm"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <Shield className="h-4 w-4" />
                MDM Logs
              </TabsTrigger>
              <TabsTrigger
                value="shipment"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <Truck className="h-4 w-4" />
                Shipment Logs
              </TabsTrigger>
              <TabsTrigger
                value="order"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <CreditCard className="h-4 w-4" />
                Order Logs
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab Contents */}
          <div className="p-6">
            <TabsContent value="all">
              <AllLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
            <TabsContent value="device">
              <DeviceLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
            <TabsContent value="employee">
              <EmployeeLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
            <TabsContent value="activity">
              <ActivityLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
            <TabsContent value="buyback">
              <BuybackLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
            <TabsContent value="mdm">
              <MDMLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
            <TabsContent value="shipment">
              <ShipmentLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
            <TabsContent value="order">
              <OrderLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={false}
              />
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}

