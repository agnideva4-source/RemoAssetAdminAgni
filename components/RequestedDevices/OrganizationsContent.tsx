"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Organization } from "@/lib/interface/organizations";
import OrganizationCard from "./OrganizationCard";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 12;

interface OrganizationsContentProps {
  onOrganizationSelect?: (
    organizationId: string,
    organizationName: string,
  ) => void;
}

export default function OrganizationsContent({
  onOrganizationSelect,
}: OrganizationsContentProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [currentOffset, setCurrentOffset] = useState(0);
  const [pagination, setPagination] = useState({
    total: 0,
    limit: ITEMS_PER_PAGE,
    offset: 0,
    hasMore: false,
  });

  const fetchOrganizations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query parameters (matching backend defaults)
      const params = new URLSearchParams();
      params.append("limit", ITEMS_PER_PAGE.toString());
      params.append("offset", currentOffset.toString());
      params.append("sortBy", "totalRequests");
      params.append("order", "desc");

      const url = `/api/organizations?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to fetch organizations:", errorText);
        throw new Error(`Failed to fetch organizations: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.data) {
        setOrganizations(data.data);
        setPagination(data.pagination);
      } else {
        setOrganizations([]);
        setPagination({
          total: 0,
          limit: ITEMS_PER_PAGE,
          offset: 0,
          hasMore: false,
        });
      }
    } catch (err) {
      console.error("Error fetching organizations:", err);
      setError("Failed to load organizations. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [currentOffset]);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handlePageChange = (newOffset: number) => {
    setCurrentOffset(newOffset);
  };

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

      {/* Results count */}
      <div className="text-sm text-gray-600">
        Found <span className="font-semibold">{pagination.total}</span>{" "}
        organization
        {pagination.total !== 1 ? "s" : ""}
      </div>

      {/* Content */}
      {organizations.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 text-lg">No organizations found</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {organizations.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
                onSelect={handleOrganizationSelect}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.total > ITEMS_PER_PAGE && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <Pagination
                currentOffset={currentOffset}
                limit={ITEMS_PER_PAGE}
                total={pagination.total}
                hasMore={pagination.hasMore}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
