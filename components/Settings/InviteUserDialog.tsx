"use client";

import { Mail, UserPlus } from "lucide-react";
import { useState } from "react";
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
import { useRole } from "@/lib/hooks/useRole";
import type { InviteUserRequest, UserRole } from "@/lib/interface/settings";

interface InviteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvite: (data: InviteUserRequest) => void;
  isLoading?: boolean;
}

export default function InviteUserDialog({
  open,
  onOpenChange,
  onInvite,
  isLoading = false,
}: InviteUserDialogProps) {
  const { isSuperAdmin } = useRole();

  // Default role is always "admin" - only SUPER_ADMIN can select role
  const [formData, setFormData] = useState<InviteUserRequest>({
    email: "",
    name: "",
    role: "admin", // Always default to admin
    location: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!formData.name) {
      newErrors.name = "Name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onInvite(formData);
    }
  };

  const handleClose = () => {
    setFormData({
      email: "",
      name: "",
      role: "admin",
      location: "",
    });
    setErrors({});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary-orange/20 border border-primary-orange/30">
              <UserPlus className="h-5 w-5 text-primary-orange" />
            </div>
            Invite User
          </DialogTitle>
          <DialogDescription>
            Send an invitation to a new user. They'll receive an email with
            instructions to join.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">
              Email Address <span className="text-red-500">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Role - Only SUPER_ADMIN can select role */}
          {isSuperAdmin ? (
            <div className="space-y-2">
              <Label htmlFor="role">
                Role <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value) =>
                  setFormData({ ...formData, role: value as UserRole })
                }
              >
                <SelectTrigger id="role">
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
          ) : (
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm font-medium text-gray-900">Admin</p>
                <p className="text-xs text-muted-foreground mt-1">
                  All invited users are assigned the Admin role by default.
                  Only Super Admins can assign the Super Admin role.
                </p>
              </div>
            </div>
          )}

          {/* Location (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="location">Location (Optional)</Label>
            <Input
              id="location"
              type="text"
              placeholder="New York, USA"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
            />
          </div>

          {/* Permission Info - Only show if role selection is visible */}
          {isSuperAdmin && (
            <div className="p-3 bg-primary-orange/10 border border-primary-orange/20 rounded-lg">
              <p className="text-sm text-gray-700">
                {formData.role === "super_admin" ? (
                  <>
                    <strong>Super Admin Permissions:</strong>
                    <br />• Send quotes to device requests
                    <br />• Edit user access from settings
                    <br />• Manage all system features
                    <br />• Upgrade/downgrade user roles
                  </>
                ) : (
                  <>
                    <strong>Admin Permissions:</strong>
                    <br />• View and manage requests
                    <br />• Access system features
                    <br />• Cannot edit user permissions
                  </>
                )}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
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
                  Sending...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Send Invite
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
