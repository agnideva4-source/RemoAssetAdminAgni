"use client";

import { Button } from "@/components/ui/button";
import { Package, Search, Filter, Plus } from "lucide-react";

interface ShipmentEmptyStateProps {
  hasFilters?: boolean;
  onClearFilters?: () => void;
  onCreateShipment?: () => void;
}

export default function ShipmentEmptyState({
  hasFilters = false,
  onClearFilters,
  onCreateShipment,
}: ShipmentEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        {hasFilters ? (
          <Search className="h-10 w-10 text-primary" />
        ) : (
          <Package className="h-10 w-10 text-primary" />
        )}
      </div>

      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {hasFilters ? "No shipments found" : "No shipments yet"}
      </h3>

      <p className="text-muted-foreground text-center max-w-md mb-6">
        {hasFilters
          ? "We couldn't find any shipments matching your search criteria. Try adjusting your filters or search term."
          : "There are no shipments to display. Shipments will appear here once they are created for device deployments, retrievals, or reassignments."}
      </p>

      <div className="flex gap-3">
        {hasFilters && onClearFilters && (
          <Button variant="outline" onClick={onClearFilters} className="gap-2">
            <Filter className="h-4 w-4" />
            Clear Filters
          </Button>
        )}

        {onCreateShipment && (
          <Button onClick={onCreateShipment} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Shipment
          </Button>
        )}
      </div>
    </div>
  );
}
