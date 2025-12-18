"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, Settings } from "lucide-react";

type ViewMode = "organizations" | "requests";
type FilterStatus = "all" | "pending" | "quoted" | "rejected" | "completed";

interface EmptyStatesProps {
  viewMode: ViewMode;
  searchTerm: string;
  filterStatus: FilterStatus;
  hasOrganizations: boolean;
  hasRequests: boolean;
  onClearSearch: () => void;
  onShowAll: () => void;
}

export function EmptyStates({
  viewMode,
  searchTerm,
  filterStatus,
  hasOrganizations,
  hasRequests,
  onClearSearch,
  onShowAll,
}: EmptyStatesProps) {
  if (viewMode === "organizations" && !hasOrganizations) {
    return (
      <Alert className="flex flex-col justify-center items-center py-8">
        <AlertDescription>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Settings className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-900">
                No custom requests found
              </h3>
              <p className="text-muted-foreground">
                {searchTerm
                  ? `No organizations with custom requests match "${searchTerm}". Try adjusting your search criteria.`
                  : "No organizations have submitted custom device requests yet."}
              </p>
            </div>
            {searchTerm && (
              <Button
                variant="outline"
                onClick={onClearSearch}
                className="mt-4"
              >
                Clear Search
              </Button>
            )}
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  if (viewMode === "requests" && !hasRequests) {
    return (
      <Alert className="border-0 shadow-lg bg-transparent">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Settings className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-900">
                No custom requests found
              </h3>
              <p className="text-muted-foreground">
                {searchTerm || filterStatus !== "all"
                  ? "Try adjusting your search or filter criteria to find more custom requests."
                  : "No custom device requests have been submitted yet."}
              </p>
            </div>
            {(searchTerm || filterStatus !== "all") && (
              <div className="flex gap-2 justify-center">
                {searchTerm && (
                  <Button variant="outline" onClick={onClearSearch}>
                    Clear Search
                  </Button>
                )}
                {filterStatus !== "all" && (
                  <Button variant="outline" onClick={onShowAll}>
                    Show All
                  </Button>
                )}
              </div>
            )}
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
