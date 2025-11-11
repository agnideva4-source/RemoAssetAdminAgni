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
    <div className="h-[64px] w-full border-b border-r border-primary-border flex justify-between items-center px-6 bg-white">
      <h1 className="text-xl font-semibold text-gray-800">Admin Panel</h1>
      <div className="flex justify-end items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>
        <Profile />
      </div>
    </div>
  );
}
