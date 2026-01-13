"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, FileText, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface StatItem {
  icon: LucideIcon;
  label: string;
  value?: string | number;
}

export interface ViewModeOption {
  value: string;
  label: string;
  icon: LucideIcon;
}

interface PageHeaderProps {
  title: string;
  description: string;
  stats?: StatItem[];
  viewMode?: string;
  onViewModeChange?: (mode: string) => void;
  viewModeOptions?: ViewModeOption[];
  rightContent?: ReactNode;
  bottomContent?: ReactNode;
}

const defaultViewModeOptions: ViewModeOption[] = [
  {
    value: "organizations",
    label: "By Organizations",
    icon: Building2,
  },
  {
    value: "requests",
    label: "All Requests",
    icon: FileText,
  },
];

export default function PageHeader({
  title,
  description,
  stats,
  viewMode,
  onViewModeChange,
  viewModeOptions = defaultViewModeOptions,
  rightContent,
  bottomContent,
}: PageHeaderProps) {
  const hasToggleButtons =
    viewMode !== undefined && onViewModeChange !== undefined;
  const hasRightContent = rightContent !== undefined || hasToggleButtons;

  return (
    <div className="relative rounded-xl sm:rounded-2xl bg-white p-3 sm:p-4 md:p-6 border">
      <div className="relative flex flex-col gap-3 sm:gap-4 md:gap-6 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2 sm:space-y-3 flex-1">
          <div className="flex items-start md:items-center gap-2 sm:gap-3 md:gap-4">
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-primary">{title}</h1>
              <p className="text-muted-foreground text-sm sm:text-base md:text-base lg:text-lg">{description}</p>
            </div>
            {/* Right content - hidden on mobile, shown on desktop */}
            {hasRightContent && (
              <div className="hidden md:flex items-center gap-1.5 sm:gap-2 md:gap-3 shrink-0">
                {hasToggleButtons ? (
                  <div className="flex gap-1 sm:gap-1.5 md:gap-2 lg:gap-3 p-0.5 sm:p-1 bg-white rounded-lg sm:rounded-xl">
                    {viewModeOptions.map((option) => {
                      const IconComponent = option.icon;
                      const isActive = viewMode === option.value;
                      return (
                        <Button
                          key={option.value}
                          variant={isActive ? "default" : "ghost"}
                          onClick={() => onViewModeChange?.(option.value)}
                          className={`flex items-center gap-1 sm:gap-1.5 md:gap-2 h-7 sm:h-8 md:h-9 lg:h-10 px-2 sm:px-2.5 md:px-3 lg:px-4 text-[10px] sm:text-xs md:text-sm transition-all duration-200 ${
                            isActive && "bg-primary text-white shadow-lg"
                          }`}
                        >
                          <IconComponent className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                          <span className="hidden xs:inline sm:inline">{option.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                ) : (
                  rightContent
                )}
              </div>
            )}
          </div>

          {/* View mode buttons - shown below description on mobile, hidden on desktop */}
          {hasToggleButtons && (
            <div className="md:hidden flex gap-1.5 sm:gap-2 p-0.5 sm:p-1 bg-white rounded-lg sm:rounded-xl w-fit">
              {viewModeOptions.map((option) => {
                const IconComponent = option.icon;
                const isActive = viewMode === option.value;
                return (
                  <Button
                    key={option.value}
                    variant={isActive ? "default" : "ghost"}
                    onClick={() => onViewModeChange?.(option.value)}
                    className={`flex items-center gap-1 sm:gap-1.5 h-7 sm:h-8 px-2 sm:px-2.5 text-[10px] sm:text-xs transition-all duration-200 ${
                      isActive && "bg-primary text-white shadow-lg"
                    }`}
                  >
                    <IconComponent className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    <span className="hidden xs:inline sm:inline">{option.label}</span>
                  </Button>
                );
              })}
            </div>
          )}

          {/* Right content for mobile - non-toggle buttons */}
          {hasRightContent && !hasToggleButtons && (
            <div className="md:hidden flex items-center gap-1.5 sm:gap-2 shrink-0">
              {rightContent}
            </div>
          )}

          {/* Quick Stats */}
          {stats && stats.length > 0 && (
            <div className="flex gap-2 sm:gap-3 md:gap-4 lg:gap-6 flex-wrap">
              {stats.map((stat) => {
                const IconComponent = stat.icon;
                return (
                  <Badge
                    key={`${stat.label}-${stat.value ?? ""}`}
                    variant="outline2"
                    className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-2 sm:px-2.5 md:px-3 py-1 sm:py-1.5"
                  >
                    <IconComponent className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
                    <span className="text-xs sm:text-sm md:text-sm font-medium">
                      {stat.value !== undefined && stat.value !== ""
                        ? `${stat.value} `
                        : ""}
                      {stat.label}
                    </span>
                  </Badge>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Content - For badges/stats that appear below */}
      {bottomContent && <div className="mt-3 sm:mt-4 md:mt-6">{bottomContent}</div>}
    </div>
  );
}
