"use client";

import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CheckCircle } from "lucide-react";

interface ConfigurationRequirementsProps {
  extractWindowsHash?: boolean;
  enrollInAppleBusinessManager?: boolean;
}

export function ConfigurationRequirements({
  extractWindowsHash,
  enrollInAppleBusinessManager,
}: ConfigurationRequirementsProps) {
  if (!extractWindowsHash && !enrollInAppleBusinessManager) {
    return null;
  }

  return (
    <div className="space-y-4">
      <SectionHeader icon={CheckCircle} title="Configuration Requirements" />
      <div className="flex flex-wrap gap-3">
        {extractWindowsHash && (
          <Badge
            variant="outline"
            className="text-sm font-semibold bg-green-50 text-green-700 border-2 border-green-200 px-4 py-2 shadow-sm"
          >
            <CheckCircle className="h-4 w-4 mr-1.5" />
            Windows Hash Extraction
          </Badge>
        )}
        {enrollInAppleBusinessManager && (
          <Badge
            variant="outline"
            className="text-sm font-semibold bg-blue-50 text-blue-700 border-2 border-blue-200 px-4 py-2 shadow-sm"
          >
            <CheckCircle className="h-4 w-4 mr-1.5" />
            Apple Business Manager Enrollment
          </Badge>
        )}
      </div>
    </div>
  );
}
