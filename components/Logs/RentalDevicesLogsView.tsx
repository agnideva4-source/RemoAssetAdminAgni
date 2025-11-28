"use client";

import {
  Laptop,
  Users,
  Activity,
  ChartLine,
  Shield,
  Truck,
  RefreshCw,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AllLogsTab from "./AllLogsTab";
import DeviceLogsTab from "./DeviceLogsTab";
import EmployeeLogsTab from "./EmployeeLogsTab";
import ActivityLogsTab from "./ActivityLogsTab";
import MDMLogsTab from "./MDMLogsTab";
import ShipmentLogsTab from "./ShipmentLogsTab";
import ReplacementLogsTab from "./ReplacementLogsTab";

type RentalLogTabType = "all" | "device" | "employee" | "activity" | "mdm" | "shipment" | "replacement";

interface RentalDevicesLogsViewProps {
  organizationId: string;
  searchTerm: string;
}

export default function RentalDevicesLogsView({
  organizationId,
  searchTerm,
}: RentalDevicesLogsViewProps) {
  const [activeTab, setActiveTab] = useState<RentalLogTabType>("all");

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardContent className="p-0">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as RentalLogTabType)}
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
                value="replacement"
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white flex-1"
              >
                <RefreshCw className="h-4 w-4" />
                Replacement Logs
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab Contents */}
          <div className="p-6">
            <TabsContent value="all">
              <AllLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                excludeBuyback={true}
                rentalDevice={true}
              />
            </TabsContent>
            <TabsContent value="device">
              <DeviceLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={true}
              />
            </TabsContent>
            <TabsContent value="employee">
              <EmployeeLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={true}
              />
            </TabsContent>
            <TabsContent value="activity">
              <ActivityLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={true}
              />
            </TabsContent>
            <TabsContent value="mdm">
              <MDMLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={true}
              />
            </TabsContent>
            <TabsContent value="shipment">
              <ShipmentLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={true}
              />
            </TabsContent>
            <TabsContent value="replacement">
              <ReplacementLogsTab
                organizationId={organizationId}
                searchTerm={searchTerm}
                rentalDevice={true}
              />
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}

