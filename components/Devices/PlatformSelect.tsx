"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  FaApple,
  FaWindows,
  FaAndroid,
  FaLinux,
  FaHeadphones,
} from "react-icons/fa";

interface PlatformSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
}

const PLATFORMS = [
  { value: "apple", label: "Apple", icon: FaApple },
  { value: "windows", label: "Windows", icon: FaWindows },
  // Android and Linux commented out - may use later
  // { value: "android", label: "Android", icon: FaAndroid },
  // { value: "linux", label: "Linux", icon: FaLinux },
  { value: "accessories", label: "Accessories", icon: FaHeadphones },
];

export default function PlatformSelect({
  value,
  onValueChange,
  error,
}: PlatformSelectProps) {
  const selectedPlatform = PLATFORMS.find((p) => p.value === value);
  const SelectedIcon = selectedPlatform?.icon;

  return (
    <div className="space-y-2">
      <Label htmlFor="platform">
        Provider <span className="text-red-500">*</span>
      </Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a platform">
            {selectedPlatform && (
              <div className="flex items-center gap-2">
                {SelectedIcon && <SelectedIcon className="h-4 w-4" />}
                <span>{selectedPlatform.label}</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {PLATFORMS.map((platform) => {
            const Icon = platform.icon;
            return (
              <SelectItem key={platform.value} value={platform.value}>
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span>{platform.label}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}

