"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import type { Organization } from "@/lib/interface/organizations";
import OrganizationCard from "./OrganizationCard";

interface OrganizationsContentProps {
  onOrganizationSelect?: (
    organizationId: string,
    organizationName: string
  ) => void;
}

export default function OrganizationsContent({
  onOrganizationSelect,
}: OrganizationsContentProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrganizations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/devices/admin/raw`,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;

      if (data.success && data.data) {
        setOrganizations(data.data);
      } else {
        setOrganizations([]);
      }
    } catch (err) {
      console.error("Error fetching organizations:", err);
      setError("Failed to load organizations. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handleOrganizationSelect = (organizationId: string) => {
    const selectedOrg = organizations.find((org) => org.id === organizationId);
    if (onOrganizationSelect && selectedOrg) {
      onOrganizationSelect(organizationId, selectedOrg.name);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <Button onClick={fetchOrganizations} variant="outline" className="mt-4">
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
          onClick={fetchOrganizations}
          variant="outline"
          size="sm"
          className="gap-2"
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
