"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Filter, Search } from "lucide-react";

type FilterStatus = "all" | "pending" | "quoted" | "rejected" | "completed";
type ViewMode = "organizations" | "requests";

interface SearchAndFilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterStatus: FilterStatus;
  setFilterStatus: (status: FilterStatus) => void;
  viewMode: ViewMode;
  filteredRequestsCount?: number;
}

export function SearchAndFilter({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  viewMode,
  filteredRequestsCount = 0,
}: SearchAndFilterProps) {
  const statusOptions: FilterStatus[] = [
    "all",
    "pending",
    "quoted",
    "rejected",
    "completed",
  ];

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          {/* Enhanced Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by request ID, organization, notes, or device type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 h-12 text-base border-2 border-gray-200 focus:border-primary transition-all duration-200 bg-white/50"
            />
          </div>

          {/* Enhanced Status Filters */}
          <div className="flex gap-2 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
              <Filter className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Filter by Status
              </span>
            </div>
            {statusOptions.map((status) => {
              const count =
                status !== "all" && viewMode === "requests"
                  ? filteredRequestsCount
                  : 0;

              return (
                <Button
                  key={status}
                  variant={filterStatus === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterStatus(status)}
                  className={`capitalize transition-all duration-200 ${
                    filterStatus === status
                      ? "bg-primary text-primary-foreground shadow-lg scale-105"
                      : "hover:bg-primary/10 hover:border-primary/30 hover:scale-102"
                  }`}
                >
                  {status}
                  {count > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-2 bg-white/20 text-current border-0"
                    >
                      {count}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
