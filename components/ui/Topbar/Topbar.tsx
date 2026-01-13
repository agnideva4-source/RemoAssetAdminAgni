"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRefreshAll } from "@/lib/hooks/useRefreshAll";
import Profile from "./TopbarComponents/Profile";

export default function Topbar() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshAll = useRefreshAll();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAll();
      toast.success("Data refreshed successfully!");
    } catch (error) {
      toast.error("Failed to refresh data");
      console.error("Refresh error:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="h-[64px] w-full border-b border-r border-primary-border flex justify-between items-center pl-14 pr-3 sm:pl-16 sm:pr-4 lg:pl-6 lg:pr-6 bg-white">
      <h1 className="text-base sm:text-lg md:text-xl font-semibold text-gray-800">Admin Panel</h1>
      <div className="flex justify-end items-center gap-2 sm:gap-3 md:gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1 sm:gap-2 h-7 sm:h-8 md:h-9 px-2 sm:px-3 text-[10px] sm:text-xs md:text-sm"
        >
          <RefreshCw
            className={`h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">{isRefreshing ? "Refreshing..." : "Refresh"}</span>
        </Button>
        <Profile />
      </div>
    </div>
  );
}
