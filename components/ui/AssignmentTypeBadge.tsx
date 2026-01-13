import { Badge } from "@/components/ui/badge";

type AssignmentType = "inventory" | "employee" | "office_location" | "custom";

interface AssignmentTypeBadgeProps {
  assignmentType: AssignmentType;
  variant?: "default" | "outline";
  size?: "xs" | "sm" | "default";
}

export function AssignmentTypeBadge({
  assignmentType,
  variant = "outline",
  size = "xs",
}: AssignmentTypeBadgeProps) {
  const getLabel = () => {
    switch (assignmentType) {
      case "inventory":
        return "Remoasset Inventory";
      case "employee":
        return "Employee";
      case "office_location":
        return "Office Location";
      default:
        return assignmentType;
    }
  };

  const getClassName = () => {
    const baseClasses =
      size === "xs" ? "text-[9px] sm:text-[10px] md:text-[10px] lg:text-xs px-1 sm:px-1.5 py-0.5 shrink-0 whitespace-nowrap" : 
      size === "sm" ? "text-[10px] sm:text-xs md:text-xs lg:text-sm px-1.5 sm:px-2 py-0.5 shrink-0 whitespace-nowrap" : 
      "text-xs sm:text-sm px-2 py-1 shrink-0 whitespace-nowrap";

    switch (assignmentType) {
      case "inventory":
        return `${baseClasses} bg-blue-50 text-blue-700 border-blue-200`;
      case "employee":
        return `${baseClasses} bg-green-50 text-green-700 border-green-200`;
      case "office_location":
        return `${baseClasses} bg-purple-50 text-purple-700 border-purple-200`;
      default:
        return `${baseClasses} bg-gray-50 text-gray-700 border-gray-200`;
    }
  };

  return (
    <Badge variant={variant} className={getClassName()}>
      {getLabel()}
    </Badge>
  );
}
