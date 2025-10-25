"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrganizations } from "@/lib/hooks/useOrganizations";
import OrganizationCard from "./OrganizationCard";

interface OrganizationsContentProps {
  onOrganizationSelect?: (
    organizationId: string,
    organizationName: string,
  ) => void;
}

export default function OrganizationsContent({
  onOrganizationSelect,
}: OrganizationsContentProps) {
  // Use TanStack Query hook
  const {
    data: organizations = [],
    isLoading,
    error,
    refetch,
  } = useOrganizations();

  const handleOrganizationSelect = (organizationId: string) => {
    const selectedOrg = organizations.find((org) => org.id === organizationId);
    if (onOrganizationSelect && selectedOrg) {
      onOrganizationSelect(organizationId, selectedOrg.name);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">
          {error instanceof Error
            ? error.message
            : "Failed to load organizations. Please try again later."}
        </p>
        <Button onClick={() => refetch()} variant="outline" className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Organizations</h1>
          <p className="text-gray-600 mt-1">
            Select an organization to view their device requests
          </p>
        </div>
        <Button
          onClick={() => refetch()}
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={isLoading}
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Content */}
      {organizations.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 text-lg">No organizations found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {organizations.map((organization) => (
            <OrganizationCard
              key={organization.id}
              organization={organization}
              onSelect={handleOrganizationSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
