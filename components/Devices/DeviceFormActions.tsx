"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DeviceFormActionsProps {
  isLoading: boolean;
  onCancel: () => void;
  isEditMode?: boolean;
}

export default function DeviceFormActions({
  isLoading,
  onCancel,
  isEditMode = false,
}: DeviceFormActionsProps) {
  return (
    <div className="flex gap-3 pt-4">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        className="flex-1"
        disabled={isLoading}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        disabled={isLoading}
        className="flex-1 bg-primary-orange hover:bg-action-hover text-white"
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            {isEditMode ? "Updating..." : "Adding..."}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            {isEditMode ? "Update Device" : "Add Device"}
          </div>
        )}
      </Button>
    </div>
  );
}

