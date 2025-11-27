"use client";

import { Settings as SettingsIcon } from "lucide-react";
import UserManagement from "./UserManagement";
import VatSettings from "./VatSettings";

export default function Settings() {
  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
              <SettingsIcon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-muted-foreground text-lg">
                Manage users and system settings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* VAT Settings */}
      <VatSettings />

      {/* User Management */}
      <UserManagement />
    </div>
  );
}
