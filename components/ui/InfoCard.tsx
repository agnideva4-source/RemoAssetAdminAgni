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
      className={`p-4 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-all duration-200 ${className}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-primary" />
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="font-semibold text-sm">{value}</div>
    </div>
  );
}
