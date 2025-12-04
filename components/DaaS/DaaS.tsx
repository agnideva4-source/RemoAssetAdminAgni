"use client";

import { useState, useMemo } from "react";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import { useDaasOrganizations } from "@/lib/hooks/useDaas";
import { useUsers } from "@/lib/hooks/useUsers";
import DaaSHeader from "./DaaSHeader";
import { InvoicesTab } from "./InvoicesTab";
import { ReplacementRequestsTab } from "./ReplacementRequestsTab";
import { CancelContractTab } from "./CancelContractTab";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, RefreshCw, XCircle, Calendar } from "lucide-react";
import type { User } from "@/lib/interface/users";

type TabType = "invoices" | "replacements" | "cancel";

export function DaaS() {
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string | null>(null);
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
      console.log("[DaaS] Organization not found for ID:", selectedOrganizationId);
      return null;
    }

    // Normalize strings for comparison (case-insensitive, trim whitespace)
    const normalize = (str: string) => str.toLowerCase().trim();
    const orgNameNormalized = normalize(org.name);
    const orgIdNormalized = normalize(org.id);

    console.log("[DaaS] Looking for organization:", {
      orgId: org.id,
      orgName: org.name,
      orgNameNormalized,
      totalDaasOrgs: daasOrganizations.length,
      daasOrgNames: daasOrganizations.map(d => d.companyName),
    });

    // First try: Find DaaS data by matching company name (case-insensitive)
    let daasOrg = daasOrganizations.find((d) => {
      const daasNameNormalized = normalize(d.companyName);
      const matches = daasNameNormalized === orgNameNormalized || daasNameNormalized === orgIdNormalized;
      if (matches) {
        console.log("[DaaS] Match found by name:", {
          orgName: org.name,
          daasCompanyName: d.companyName,
          userId: d.userId,
          activeRentals: d.activeRentals,
        });
      }
      return matches;
    });

    // Second try: If name matching fails, try to find user by company name and match by userId
    if (!daasOrg && users.length > 0) {
      const matchingUsers = users.filter((u: User) => {
        const userCompanyNormalized = normalize(u.company || "");
        return userCompanyNormalized === orgNameNormalized || userCompanyNormalized === orgIdNormalized;
      });

      if (matchingUsers.length > 0) {
        console.log("[DaaS] Found users by company name:", matchingUsers.map((u: User) => ({
          id: u.id,
          cognitoUserId: u.cognitoUserId,
          company: u.company,
        })));

        // Try to find DaaS data by userId (try both id and cognitoUserId)
        for (const user of matchingUsers) {
          daasOrg = daasOrganizations.find((d) => {
            // Try matching with both plain and encrypted IDs
            const matches = d.userId === user.id || 
                          d.userId === user.cognitoUserId ||
                          user.id === d.userId ||
                          user.cognitoUserId === d.userId;
            if (matches) {
              console.log("[DaaS] Match found by userId:", {
                orgName: org.name,
                userId: d.userId,
                userDbId: user.id,
                userCognitoId: user.cognitoUserId,
                daasCompanyName: d.companyName,
                activeRentals: d.activeRentals,
              });
            }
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
        if (matches) {
          console.log("[DaaS] Match found by direct userId:", {
            orgId: org.id,
            orgName: org.name,
            daasUserId: d.userId,
            daasCompanyName: d.companyName,
            activeRentals: d.activeRentals,
          });
        }
        return matches;
      });
    }
    
    if (!daasOrg) {
      console.log("[DaaS] No DaaS data found for organization:", org.name, {
        triedMatching: {
          orgName: org.name,
          orgId: org.id,
          daasCompanies: daasOrganizations.map(d => d.companyName),
        }
      });
    }
    
    return daasOrg || null;
  }, [selectedOrganizationId, allOrganizations, daasOrganizations, users]);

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
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    DaaS Rentals
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    Manage device rental contracts and invoices
                  </p>
                </div>
              </div>
            </div>

            {/* Organization Selector - Right Side */}
            <DaaSHeader
              selectedOrganizationId={selectedOrganizationId}
              onOrganizationChange={(id) => setSelectedOrganizationId(id)}
              organizations={allOrganizations}
              isLoading={orgsLoading}
              daasOrganizations={daasOrganizations}
            />
          </div>
        </div>

        {/* Empty State Message */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="p-4 rounded-full bg-primary/10">
                <Calendar className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">Please Choose an Organization</h3>
                <p className="text-muted-foreground max-w-md">
                  Select an organization from the dropdown above to manage its rental
                  contracts, view invoices, and handle replacement requests.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If organization selected but no DaaS data, show message
  if (selectedOrganizationId && !selectedOrganization) {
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
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    DaaS Rentals
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    {allOrganizations?.find((o) => o.id === selectedOrganizationId)?.name || "Organization"}
                  </p>
                </div>
              </div>
            </div>

            {/* Organization Selector - Right Side */}
            <DaaSHeader
              selectedOrganizationId={selectedOrganizationId}
              onOrganizationChange={(id) => setSelectedOrganizationId(id)}
              organizations={allOrganizations}
              isLoading={orgsLoading}
              daasOrganizations={daasOrganizations}
            />
          </div>
        </div>

        {/* Empty State Message */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="p-4 rounded-full bg-primary/10">
                <Calendar className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">No Active Rentals</h3>
                <p className="text-muted-foreground max-w-md">
                  This organization does not have any active DaaS rentals at the moment.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!selectedOrganization) {
    return null;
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
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  DaaS Rentals
                </h1>
                <p className="text-muted-foreground text-lg">
                  {selectedOrganization.companyName}
                </p>
              </div>
            </div>
          </div>

          {/* Organization Selector - Right Side */}
          <DaaSHeader
            selectedOrganizationId={selectedOrganizationId}
            onOrganizationChange={(id) => setSelectedOrganizationId(id)}
            organizations={allOrganizations}
            isLoading={orgsLoading}
            daasOrganizations={daasOrganizations}
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Active Rentals</p>
            <p className="text-2xl font-bold">{selectedOrganization.activeRentals}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Monthly Total</p>
            <p className="text-2xl font-bold">
              ${selectedOrganization.totalMonthlyRental.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Total Deposit</p>
            <p className="text-2xl font-bold">
              ${selectedOrganization.totalDeposit.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-4 px-5">
            <p className="text-sm text-muted-foreground mb-1">Total Paid</p>
            <p className="text-2xl font-bold">
              ${selectedOrganization.totalPaid.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabType)}>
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
                <InvoicesTab organization={selectedOrganization} />
              </TabsContent>
              <TabsContent value="replacements" className="mt-0">
                <ReplacementRequestsTab organization={selectedOrganization} />
              </TabsContent>
              <TabsContent value="cancel" className="mt-0">
                <CancelContractTab organization={selectedOrganization} />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

