import type { LucideIcon } from "lucide-react";

interface InfoCardProps {
  icon: LucideIcon;
  label: string;
  value: string | React.ReactNode;
  className?: string;
}

export function InfoCard({
  icon: Icon,
  label,
  value,
  className = "",
}: InfoCardProps) {
  return (
    <div
      className={`p-3 sm:p-4 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-all duration-200 ${className}`}
    >
      <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
        <span className="text-[10px] sm:text-xs font-medium text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="font-semibold text-xs sm:text-sm">{value}</div>
    </div>
  );
}
