"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SlidersHorizontal } from "lucide-react";

export interface ColumnDefinition {
  id: string;
  label: string;
  defaultVisible?: boolean;
}

interface ColumnVisibilityFilterProps {
  columns: ColumnDefinition[];
  visibleColumns: Record<string, boolean>;
  onColumnVisibilityChange: (columnId: string, visible: boolean) => void;
  onResetColumns?: () => void;
}

export function ColumnVisibilityFilter({
  columns,
  visibleColumns,
  onColumnVisibilityChange,
  onResetColumns,
}: ColumnVisibilityFilterProps) {
  const visibleCount = Object.values(visibleColumns).filter(Boolean).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 sm:h-9 px-2 sm:px-3 gap-1 sm:gap-2 border-gray-200 hover:bg-gray-50 text-xs sm:text-sm shrink-0"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="hidden md:inline">Columns</span>
          <span className="text-[10px] sm:text-xs text-muted-foreground">
            {visibleCount}/{columns.length}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-48 sm:w-56 max-h-[60vh] sm:max-h-80 overflow-y-auto"
        sideOffset={4}
      >
        <DropdownMenuLabel className="flex items-center justify-between py-1.5 sm:py-2 text-xs sm:text-sm">
          <span>Toggle Columns</span>
          {onResetColumns && (
            <Button
              variant="ghost"
              size="sm"
              className="h-5 sm:h-6 px-1.5 sm:px-2 text-[10px] sm:text-xs"
              onClick={onResetColumns}
            >
              Reset
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {columns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={visibleColumns[column.id] ?? true}
            onCheckedChange={(checked) =>
              onColumnVisibilityChange(column.id, checked)
            }
            onSelect={(e) => e.preventDefault()}
            className="text-xs sm:text-sm py-1.5 sm:py-2"
          >
            {column.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Hook to manage column visibility state
export function useColumnVisibility(columns: ColumnDefinition[]) {
  const getDefaultVisibility = () => {
    const visibility: Record<string, boolean> = {};
    columns.forEach((column) => {
      visibility[column.id] = column.defaultVisible ?? true;
    });
    return visibility;
  };

  return {
    getDefaultVisibility,
    columns,
  };
}
