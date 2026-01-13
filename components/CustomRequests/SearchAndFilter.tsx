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
      <CardContent className="p-2 sm:p-3 md:p-4 lg:p-6">
        <div className="flex flex-col gap-2 sm:gap-3 md:gap-4 lg:gap-6 lg:flex-row lg:items-center">
          {/* Enhanced Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 sm:pl-9 md:pl-11 h-8 sm:h-9 md:h-10 lg:h-12 text-xs sm:text-sm md:text-base border-2 border-gray-200 focus:border-primary transition-all duration-200 bg-white/50"
            />
          </div>

          {/* Enhanced Status Filters */}
          <div className="flex gap-1 sm:gap-1.5 md:gap-2 flex-wrap items-center">
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-1 sm:py-1.5 rounded-full bg-primary/10 border border-primary/20">
              <Filter className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
              <span className="text-[10px] sm:text-xs md:text-sm font-medium text-primary hidden sm:inline">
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
                  className={`capitalize transition-all duration-200 h-6 sm:h-7 md:h-8 lg:h-9 px-1.5 sm:px-2 md:px-3 text-[10px] sm:text-xs md:text-sm ${
                    filterStatus === status
                      ? "bg-primary text-primary-foreground shadow-lg scale-105"
                      : "hover:bg-primary/10 hover:border-primary/30 hover:scale-102"
                  }`}
                >
                  {status}
                  {count > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 sm:ml-1.5 md:ml-2 bg-white/20 text-current border-0 text-[8px] sm:text-[10px] md:text-xs px-1 sm:px-1.5"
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
