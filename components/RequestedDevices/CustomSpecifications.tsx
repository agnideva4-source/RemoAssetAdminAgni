"use client";

import { SectionHeader } from "@/components/ui/SectionHeader";
import { HardDrive } from "lucide-react";

interface CustomSpecificationsProps {
  specifications: Record<string, unknown>;
}

export function CustomSpecifications({
  specifications,
}: CustomSpecificationsProps) {
  if (!specifications || Object.keys(specifications).length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <SectionHeader icon={HardDrive} title="Custom Specifications" />
      <div className="grid gap-3">
        {Object.entries(specifications).map(([key, value]) => (
          <div
            key={key}
            className="flex items-center justify-between p-4 bg-linear-to-r from-blue-50 to-blue-50/50 border-2 border-blue-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all"
          >
            <span className="font-semibold text-blue-700 capitalize">
              {key.replace(/([A-Z])/g, " $1").trim()}:
            </span>
            <span className="font-bold text-blue-900 text-lg">
              {String(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
