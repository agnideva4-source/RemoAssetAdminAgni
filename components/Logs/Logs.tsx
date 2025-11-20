"use client";

import {
  FileText,
  Laptop,
  Users,
  Activity,
  ChartLine,
  ShoppingCart,
  Shield,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import LogsHeader from "./LogsHeader";
import AllLogsTab from "./AllLogsTab";
import DeviceLogsTab from "./DeviceLogsTab";
import EmployeeLogsTab from "./EmployeeLogsTab";
import ActivityLogsTab from "./ActivityLogsTab";
import BuybackLogsTab from "./BuybackLogsTab";
import MDMLogsTab from "./MDMLogsTab";
import ShipmentLogsTab from "./ShipmentLogsTab";

type LogTabType = "all" | "device" | "employee" | "activity" | "buyback" | "mdm" | "shipment";

export default function Logs() {
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<
    string | null
  >(null);
  const [activeTab, setActiveTab] = useState<LogTabType>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: organizations, isLoading: orgsLoading } = useOrganizations();

  // Show organization selection message if no organization selected
  if (!selectedOrganizationId) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12"></div>

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    Logs
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    View activity logs and audit trails across organizations
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Organization Selector */}
        <LogsHeader
          selectedOrganizationId={selectedOrganizationId}
          onOrganizationChange={(id) => setSelectedOrganizationId(id)}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          organizations={organizations}
          isLoading={orgsLoading}
        />

        {/* Empty State Message */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="p-4 rounded-full bg-primary/10">
                <FileText className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">Please Choose an Organization</h3>
                <p className="text-muted-foreground max-w-md">
                  Select an organization from the dropdown above to view its logs and
                  activity history.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12"></div>

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Logs
                </h1>
                <p className="text-muted-foreground text-lg">
                  View activity logs and audit trails
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Organization Selector and Search */}
      <LogsHeader
        selectedOrganizationId={selectedOrganizationId}
        onOrganizationChange={(id) => setSelectedOrganizationId(id)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        organizations={organizations}
        isLoading={orgsLoading}
      />

      {/* Tabs */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-0">
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as LogTabType)}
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
              </TabsList>
            </div>

            {/* Tab Contents */}
            <div className="p-6">
              <TabsContent value="all">
                <AllLogsTab
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
              <TabsContent value="device">
                <DeviceLogsTab
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
              <TabsContent value="employee">
                <EmployeeLogsTab
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
              <TabsContent value="activity">
                <ActivityLogsTab
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
              <TabsContent value="buyback">
                <BuybackLogsTab
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
              <TabsContent value="mdm">
                <MDMLogsTab
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
              <TabsContent value="shipment">
                <ShipmentLogsTab
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
