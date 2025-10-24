"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentOffset: number;
  limit: number;
  total: number;
  hasMore: boolean;
  onPageChange: (newOffset: number) => void;
}

export default function Pagination({
  currentOffset,
  limit,
  total,
  hasMore,
  onPageChange,
}: PaginationProps) {
  const currentPage = Math.floor(currentOffset / limit) + 1;
  const totalPages = Math.ceil(total / limit);

  const handlePrevious = () => {
    if (currentOffset > 0) {
      onPageChange(Math.max(0, currentOffset - limit));
    }
  };

  const handleNext = () => {
    if (hasMore) {
      onPageChange(currentOffset + limit);
    }
  };

  const startItem = total === 0 ? 0 : currentOffset + 1;
  const endItem = Math.min(currentOffset + limit, total);

  return (
    <div className="flex items-center justify-between px-2 py-4">
      <div className="text-sm text-gray-600">
        Showing <span className="font-medium">{startItem}</span> to{" "}
        <span className="font-medium">{endItem}</span> of{" "}
        <span className="font-medium">{total}</span> results
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={currentOffset === 0}
          className="gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="text-sm text-gray-600">
          Page <span className="font-medium">{currentPage}</span> of{" "}
          <span className="font-medium">{totalPages}</span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={!hasMore}
          className="gap-1"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
