"use client";

import { Card, CardContent } from "@/components/ui/card";
import PageHeader from "@/components/ui/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDaasOrganizations } from "@/lib/hooks/useDaas";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import { useUsers } from "@/lib/hooks/useUsers";
import type { User } from "@/lib/interface/users";
import { Calendar, FileText, RefreshCw, XCircle, ClipboardList } from "lucide-react";
import { useMemo, useState } from "react";
import { CancelContractTab } from "./CancelContractTab";
import { CancellationRequestsTab } from "./CancellationRequestsTab";
import DaaSHeader from "./DaaSHeader";
import { InvoicesTab } from "./InvoicesTab";
import { ReplacementRequestsTab } from "./ReplacementRequestsTab";

type TabType = "invoices" | "replacements" | "cancellation-requests" | "cancel";

export function DaaS() {
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<
    string | null
  >(null);
  const [activeTab, setActiveTab] = useState<TabType>("invoices");

  // Fetch all organizations (like Logs page)
  const { data: allOrganizations, isLoading: orgsLoading } = useOrganizations();

  // Fetch DaaS organizations with rental data
  const { data: daasData } = useDaasOrganizations();
  const daasOrganizations = daasData?.data || [];

  // Fetch users to help with matching
  const { data: users = [] } = useUsers();

  // Find the selected organization's DaaS data
  // Match by organization name (Organization.id/name) to DaaS companyName
  const selectedOrganization = useMemo(() => {
    if (!selectedOrganizationId) return null;

    // Find the selected organization
    const org = allOrganizations?.find((o) => o.id === selectedOrganizationId);
    if (!org) {
      return null;
    }

    // Normalize strings for comparison (case-insensitive, trim whitespace)
    const normalize = (str: string) => str.toLowerCase().trim();
    const orgNameNormalized = normalize(org.name);
    const orgIdNormalized = normalize(org.id);

    // First try: Find DaaS data by matching company name (case-insensitive)
    let daasOrg = daasOrganizations.find((d) => {
      const daasNameNormalized = normalize(d.companyName);
      const matches =
        daasNameNormalized === orgNameNormalized ||
        daasNameNormalized === orgIdNormalized;
      if (matches) {
      }
      return matches;
    });

    // Second try: If name matching fails, try to find user by company name and match by userId
    if (!daasOrg && users.length > 0) {
      const matchingUsers = users.filter((u: User) => {
        const userCompanyNormalized = normalize(u.company || "");
        return (
          userCompanyNormalized === orgNameNormalized ||
          userCompanyNormalized === orgIdNormalized
        );
      });

      if (matchingUsers.length > 0) {
        for (const user of matchingUsers) {
          daasOrg = daasOrganizations.find((d) => {
            // Try matching with both plain and encrypted IDs
            const matches =
              d.userId === user.id ||
              d.userId === user.cognitoUserId ||
              user.id === d.userId ||
              user.cognitoUserId === d.userId;

            return matches;
          });
          if (daasOrg) break;
        }
      }
    }

    // Third try: Direct userId matching if org.id or org.name might be a userId
    if (!daasOrg) {
      daasOrg = daasOrganizations.find((d) => {
        const matches = d.userId === org.id || d.userId === org.name;

        return matches;
      });
    }

    return daasOrg || null;
  }, [selectedOrganizationId, allOrganizations, daasOrganizations, users]);

  // Find userId for the organization (even when no DaaS data exists)
  // This allows fetching invoices, cancellation requests, etc. for past rentals
  const organizationUserId = useMemo(() => {
    if (selectedOrganization?.userId) {
      return selectedOrganization.userId;
    }

    if (!selectedOrganizationId || users.length === 0) return null;

    const org = allOrganizations?.find((o) => o.id === selectedOrganizationId);
    if (!org) return null;

    const normalize = (str: string) => str.toLowerCase().trim();
    const orgNameNormalized = normalize(org.name);
    const orgIdNormalized = normalize(org.id);

    // Find users that belong to this organization
    const matchingUsers = users.filter((u: User) => {
      const userCompanyNormalized = normalize(u.company || "");
      return (
        userCompanyNormalized === orgNameNormalized ||
        userCompanyNormalized === orgIdNormalized
      );
    });

    // Return the first matching user's ID (prefer cognitoUserId)
    if (matchingUsers.length > 0) {
      return matchingUsers[0].cognitoUserId || matchingUsers[0].id;
    }

    return null;
  }, [selectedOrganization, selectedOrganizationId, allOrganizations, users]);

  // Show organization selection message if no organization selected
  if (!selectedOrganizationId) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <PageHeader
          title="DaaS Rentals"
          description="Manage device rental contracts and invoices"
          rightContent={
            <DaaSHeader
              selectedOrganizationId={selectedOrganizationId}
              onOrganizationChange={(id) => setSelectedOrganizationId(id)}
              organizations={allOrganizations}
              isLoading={orgsLoading}
              daasOrganizations={daasOrganizations}
            />
          }
        />

        {/* Empty State Message */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="p-4 rounded-full bg-primary/10">
                <Calendar className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">
                  Please Choose an Organization
                </h3>
                <p className="text-muted-foreground max-w-md">
                  Select an organization from the dropdown above to manage its
                  rental contracts, view invoices, and handle replacement
                  requests.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Get the selected organization name for display
  const selectedOrgName = allOrganizations?.find((o) => o.id === selectedOrganizationId)?.name || "Organization";

  // Create a fallback organization object when no DaaS data exists
  // This allows viewing invoices, cancellation requests, etc. even with 0 active rentals
  const organizationForTabs = selectedOrganization || {
    userId: organizationUserId || selectedOrganizationId,
    companyName: selectedOrgName,
    activeRentals: 0,
    totalMonthlyRental: 0,
    totalDeposit: 0,
    totalPaid: 0,
    devices: [],
    devicesRented: [],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="DaaS Rentals"
        description={organizationForTabs.companyName}
        rightContent={
          <DaaSHeader
            selectedOrganizationId={selectedOrganizationId}
            onOrganizationChange={(id) => setSelectedOrganizationId(id)}
            organizations={allOrganizations}
            isLoading={orgsLoading}
            daasOrganizations={daasOrganizations}
          />
        }
      />

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Active Rentals</p>
            <p className="text-2xl font-bold">
              {organizationForTabs.activeRentals}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Monthly Total</p>
            <p className="text-2xl font-bold">
              ${organizationForTabs.totalMonthlyRental.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Total Deposit</p>
            <p className="text-2xl font-bold">
              ${organizationForTabs.totalDeposit.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Total Paid</p>
            <p className="text-2xl font-bold">
              ${organizationForTabs.totalPaid.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-0">
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as TabType)}
          >
            <div className="border-b border-border px-6 pt-4">
              <TabsList className="bg-transparent h-auto p-0 w-full">
                <TabsTrigger
                  value="invoices"
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-6 py-3"
                >
                  <FileText className="h-5 w-5" />
                  Invoices
                </TabsTrigger>
                <TabsTrigger
                  value="replacements"
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-6 py-3"
                >
                  <RefreshCw className="h-5 w-5" />
                  Replacement Requests
                </TabsTrigger>
                <TabsTrigger
                  value="cancellation-requests"
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-6 py-3"
                >
                  <ClipboardList className="h-5 w-5" />
                  Cancellation Requests
                </TabsTrigger>
                <TabsTrigger
                  value="cancel"
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white px-6 py-3"
                >
                  <XCircle className="h-5 w-5" />
                  Cancel Contract
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Tab Contents */}
            <div className="p-0">
              <TabsContent value="invoices" className="mt-0">
                <InvoicesTab organization={organizationForTabs} />
              </TabsContent>
              <TabsContent value="replacements" className="mt-0">
                <ReplacementRequestsTab organization={organizationForTabs} />
              </TabsContent>
              <TabsContent value="cancellation-requests" className="mt-0">
                <CancellationRequestsTab organization={organizationForTabs} />
              </TabsContent>
              <TabsContent value="cancel" className="mt-0">
                <CancelContractTab organization={organizationForTabs} />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
