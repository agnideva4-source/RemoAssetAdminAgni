"use client";

import {
  FileText,
  Package,
  Laptop,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import PageHeader from "@/components/ui/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import LogsHeader from "./LogsHeader";
import RequestedDevicesLogsView from "./RequestedDevicesLogsView";
import RentalDevicesLogsView from "./RentalDevicesLogsView";

type MainNavType = "requested" | "rental";

export default function Logs() {
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<
    string | null
  >(null);
  const [mainNav, setMainNav] = useState<MainNavType>("requested");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: organizations, isLoading: orgsLoading } = useOrganizations();

  // Show organization selection message if no organization selected
  if (!selectedOrganizationId) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <PageHeader
          title="Logs"
          description="View activity logs and audit trails across organizations"
          icon={<FileText className="h-6 w-6 text-primary" />}
        />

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
      <PageHeader
        title="Logs"
        description="View activity logs and audit trails"
        icon={<FileText className="h-6 w-6 text-primary" />}
      />

      {/* Organization Selector and Search */}
      <LogsHeader
        selectedOrganizationId={selectedOrganizationId}
        onOrganizationChange={(id) => setSelectedOrganizationId(id)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        organizations={organizations}
        isLoading={orgsLoading}
      />

      {/* Main Navigation Tabs */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-0">
          <Tabs
            value={mainNav}
            onValueChange={(value) => setMainNav(value as MainNavType)}
          >
            <div className="border-b border-border px-6 pt-4">
              <TabsList className="bg-transparent h-auto p-0 w-full">
                <TabsTrigger
                  value="requested"
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-6 py-3 rounded-l-lg rounded-r-none"
                >
                  <Package className="h-5 w-5" />
                  Requested Devices
                </TabsTrigger>
                <TabsTrigger
                  value="rental"
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-6 py-3 rounded-r-lg rounded-l-none"
                >
                  <Laptop className="h-5 w-5" />
                  Rental Devices
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Tab Contents */}
            <div className="p-0">
              <TabsContent value="requested" className="mt-0">
                <RequestedDevicesLogsView
                  organizationId={selectedOrganizationId}
                  searchTerm={searchTerm}
                />
              </TabsContent>
              <TabsContent value="rental" className="mt-0">
                <RentalDevicesLogsView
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
