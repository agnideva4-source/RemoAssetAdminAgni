"use client";

import { Settings as SettingsIcon, Users, Shield, CheckCircle2, Wrench, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { LuUsers, LuWarehouse } from "react-icons/lu";
import PageHeader from "@/components/ui/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserManagement } from "@/lib/hooks/useUserManagement";
import { useWarehouses } from "@/lib/hooks/useWarehouses";
import UserManagement from "./UserManagement";
import Warehouses from "../Warehouses/Warehouses";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("user-management");
  const { data: users } = useUserManagement();
  const { data: warehouses } = useWarehouses();

  // Calculate stats based on active tab
  const stats = useMemo(() => {
    if (activeTab === "user-management") {
      const adminCount = users?.filter((u) => u.role === "admin").length || 0;
      const superAdminCount = users?.filter((u) => u.role === "super_admin").length || 0;
      
      return [
        {
          icon: Users,
          label: "Admin",
          value: adminCount,
        },
        {
          icon: Shield,
          label: "Super Admin",
          value: superAdminCount,
        },
      ];
    } else if (activeTab === "warehouses") {
      const activeCount = warehouses?.filter((w) => w.status === "active").length || 0;
      const maintenanceCount = warehouses?.filter((w) => w.status === "maintenance").length || 0;
      const inactiveCount = warehouses?.filter((w) => w.status === "inactive").length || 0;
      
      return [
        {
          icon: CheckCircle2,
          label: "Active",
          value: activeCount,
        },
        {
          icon: Wrench,
          label: "Maintenance",
          value: maintenanceCount,
        },
        {
          icon: XCircle,
          label: "Inactive",
          value: inactiveCount,
        },
      ];
    }
    return [];
  }, [activeTab, users, warehouses]);

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <PageHeader
        title="Settings"
        description="Manage users and system settings"
        icon={<SettingsIcon className="h-6 w-6 text-primary" />}
        stats={stats}
      />

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
          <TabsTrigger value="user-management" className="flex items-center gap-2">
            <LuUsers className="h-4 w-4" />
            User Management
          </TabsTrigger>
          <TabsTrigger value="warehouses" className="flex items-center gap-2">
            <LuWarehouse className="h-4 w-4" />
            Remoasset Warehouses
          </TabsTrigger>
        </TabsList>

        <TabsContent value="user-management" className="mt-0">
      <UserManagement />
        </TabsContent>

        <TabsContent value="warehouses" className="mt-0">
          <Warehouses showHeader={false} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
