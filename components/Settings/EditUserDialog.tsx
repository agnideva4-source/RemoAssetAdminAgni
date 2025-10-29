"use client";

import { Pencil, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  UpdateUserPermissionsRequest,
  UserRole,
  UserStatus,
  UserWithPermissions,
} from "@/lib/interface/settings";

interface EditUserDialogProps {
  user: UserWithPermissions;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (data: UpdateUserPermissionsRequest) => void;
  isLoading?: boolean;
}

export default function EditUserDialog({
  user,
  open,
  onOpenChange,
  onUpdate,
  isLoading = false,
}: EditUserDialogProps) {
  const [formData, setFormData] = useState<{
    role: UserRole;
    status: UserStatus;
  }>({
    role: user.role,
    status: user.status,
  });

  useEffect(() => {
    setFormData({
      role: user.role,
      status: user.status,
    });
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onUpdate({
      userId: user.id,
      role: formData.role,
      status: formData.status,
    });
  };

  const hasChanges =
    formData.role !== user.role || formData.status !== user.status;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary-orange/20 border border-primary-orange/30">
              <Pencil className="h-5 w-5 text-primary-orange" />
            </div>
            Edit User Access
          </DialogTitle>
          <DialogDescription>
            Update user role and status. Changes will take effect immediately.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* User Info */}
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="text-sm font-medium text-gray-900">{user.name}</div>
            <div className="text-xs text-muted-foreground">{user.email}</div>
          </div>

          {/* Role */}
          <div className="space-y-2">
            <Label htmlFor="edit-role">
              Role <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.role}
              onValueChange={(value) =>
                setFormData({ ...formData, role: value as UserRole })
              }
            >
              <SelectTrigger id="edit-role">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {formData.role === "super_admin"
                ? "Super Admins can send quotes and edit all user access"
                : "Admins have full system access"}
            </p>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="edit-status">
              Status <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                setFormData({ ...formData, status: value as UserStatus })
              }
            >
              <SelectTrigger id="edit-status">
                <SelectValue placeholder="Select a status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {formData.status === "active"
                ? "User can access the system"
                : formData.status === "pending"
                  ? "User hasn't accepted invitation yet"
                  : formData.status === "inactive"
                    ? "User is temporarily disabled"
                    : "User is permanently blocked"}
            </p>
          </div>

          {/* Permission Info */}
          {formData.role === "super_admin" && (
            <div className="p-3 bg-primary-orange/10 border border-primary-orange/20 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Super Admin Permissions:</strong>
                <br />• Send quotes to device requests
                <br />• Edit user access from settings
                <br />• Manage all system features
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !hasChanges}
              className="flex-1 bg-primary-orange hover:bg-action-hover text-white"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  Save Changes
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

