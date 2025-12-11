import type { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  className?: string;
  iconSize?: "sm" | "md" | "lg";
  textSize?: "sm" | "md" | "lg";
}

export function SectionHeader({
  icon: Icon,
  title,
  className = "",
  iconSize = "md",
  textSize = "lg",
}: SectionHeaderProps) {
  const iconClasses = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  const textClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Icon className={`${iconClasses[iconSize]} text-primary`} />
      <span className={`${textClasses[textSize]} font-semibold text-gray-900`}>
        {title}
      </span>
    </div>
  );
}
