"use client";

import { useState } from "react";
import DeviceRequestsContent from "@/components/RequestedDevices/DeviceRequestsContent";
import OrganizationsContent from "@/components/RequestedDevices/OrganizationsContent";
import ProtectedRoute from "@/components/ui/ProtectedRoute";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import Topbar from "@/components/ui/Topbar/Topbar";

export default function RequestedDevicesPage() {
  const [selectedOrganization, setSelectedOrganization] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleOrganizationSelect = (
    organizationId: string,
    organizationName: string,
  ) => {
    setSelectedOrganization({ id: organizationId, name: organizationName });
  };

  const handleBackToOrganizations = () => {
    setSelectedOrganization(null);
  };

  return (
    <ProtectedRoute>
      <main className="flex overflow-hidden h-screen bg-primary-light">
        <Sidebar />

        <div className="w-full">
          <Topbar />
          <ScrollArea className="h-[calc(100dvh-64px)] w-full">
            <section className="p-6">
              {selectedOrganization ? (
                <DeviceRequestsContent
                  organizationId={selectedOrganization.id}
                  organizationName={selectedOrganization.name}
                  onBack={handleBackToOrganizations}
                />
              ) : (
                <OrganizationsContent
                  onOrganizationSelect={handleOrganizationSelect}
                />
              )}
            </section>
          </ScrollArea>
        </div>
      </main>
    </ProtectedRoute>
  );
}
