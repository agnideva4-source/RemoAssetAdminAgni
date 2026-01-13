"use client";

import { Card, CardContent } from "@/components/ui/card";
import PageHeader from "@/components/ui/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import {
  FileText,
  Laptop,
  Package,
} from "lucide-react";
import { useState } from "react";
import LogsHeader from "./LogsHeader";
import RentalDevicesLogsView from "./RentalDevicesLogsView";
import RequestedDevicesLogsView from "./RequestedDevicesLogsView";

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
      <div className="space-y-3 sm:space-y-4 md:space-y-6 w-full max-w-full overflow-x-hidden">
        {/* Header */}
        <PageHeader
          title="Logs"
          description="View activity logs and audit trails across organizations"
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
          <CardContent className="p-4 sm:p-6 md:p-8 lg:p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-3 sm:space-y-4">
              <div className="p-3 sm:p-4 rounded-full bg-primary/10">
                <FileText className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-primary" />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <h3 className="text-base sm:text-lg md:text-xl font-semibold">Please Choose an Organization</h3>
                <p className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-md">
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
    <div className="space-y-3 sm:space-y-4 md:space-y-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <PageHeader
        title="Logs"
        description="View activity logs and audit trails"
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
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm w-full max-w-full overflow-hidden">
        <CardContent className="p-0 w-full max-w-full overflow-hidden">
          <Tabs
            value={mainNav}
            onValueChange={(value) => setMainNav(value as MainNavType)}
          >
            <div className="border-b border-border px-3 sm:px-4 md:px-6 pt-3 sm:pt-4 pb-3 sm:pb-4">
              <TabsList className="bg-transparent h-auto p-0 w-full flex justify-center">
                <div className="grid grid-cols-2 w-full max-w-xs sm:max-w-sm md:max-w-md gap-1">
                  <TabsTrigger
                    value="requested"
                    className="flex items-center justify-center gap-1.5 sm:gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-2 sm:px-4 md:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg text-[10px] sm:text-xs md:text-sm"
                  >
                    <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden xs:inline sm:hidden">Requested</span>
                    <span className="xs:hidden sm:inline whitespace-nowrap">Requested Devices</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="rental"
                    className="flex items-center justify-center gap-1.5 sm:gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-2 sm:px-4 md:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg text-[10px] sm:text-xs md:text-sm"
                  >
                    <Laptop className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden xs:inline sm:hidden">Rental</span>
                    <span className="xs:hidden sm:inline whitespace-nowrap">Rental Devices</span>
                  </TabsTrigger>
                </div>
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
