"use client";

import { Building2, FileText, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
  icon: ReactNode;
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
  icon,
  stats,
  viewMode,
  onViewModeChange,
  viewModeOptions = defaultViewModeOptions,
  rightContent,
  bottomContent,
}: PageHeaderProps) {
  const hasToggleButtons = viewMode !== undefined && onViewModeChange !== undefined;
  const hasRightContent = rightContent !== undefined || hasToggleButtons;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white border border-primary/20 p-8 hover:shadow-lg transition-shadow duration-200">
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
              {icon}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-primary">
                {title}
              </h1>
              <p className="text-muted-foreground text-lg">
                {description}
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          {stats && stats.length > 0 && (
            <div className="flex gap-6 flex-wrap">
              {stats.map((stat) => {
                const IconComponent = stat.icon;
                return (
                  <Badge
                    key={`${stat.label}-${stat.value ?? ""}`}
                    variant="outline2"
                    className="flex items-center gap-2"
                  >
                    <IconComponent className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">
                      {stat.value !== undefined && stat.value !== "" ? `${stat.value} ` : ""}
                      {stat.label}
                    </span>
                  </Badge>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side Content - Toggle Buttons or Custom Content */}
        {hasRightContent && (
          <div className="flex items-center gap-3">
            {hasToggleButtons ? (
              <div className="flex gap-3 p-1 bg-white/80 rounded-xl border border-primary/20 backdrop-blur-sm">
                {viewModeOptions.map((option) => {
                  const IconComponent = option.icon;
                  const isActive = viewMode === option.value;
                  return (
                    <Button
                      key={option.value}
                      variant={isActive ? "default" : "ghost"}
                      onClick={() => onViewModeChange?.(option.value)}
                      className={`flex items-center gap-2 transition-all duration-200 ${
                        isActive
                          ? "bg-primary text-primary-foreground shadow-lg"
                          : "hover:bg-primary/10 hover:shadow-md"
                      }`}
                    >
                      <IconComponent className="h-4 w-4" />
                      {option.label}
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

      {/* Bottom Content - For badges/stats that appear below */}
      {bottomContent && <div className="mt-6">{bottomContent}</div>}
    </div>
  );
}

