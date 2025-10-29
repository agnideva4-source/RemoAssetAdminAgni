"use client";

import { Mail, Pencil, Search, Trash2, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useInviteUser,
  useRemoveUser,
  useResendInvite,
  useUpdateUserPermissions,
  useUserManagement,
} from "@/lib/hooks/useUserManagement";
import type {
  UserRole,
  UserStatus,
  UserWithPermissions,
} from "@/lib/interface/settings";
import EditUserDialog from "./EditUserDialog";
import InviteUserDialog from "./InviteUserDialog";

export default function UserManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserWithPermissions | null>(null);
  const [deleteUser, setDeleteUser] = useState<UserWithPermissions | null>(
    null,
  );

  const { data: users, isLoading } = useUserManagement();
  const inviteUser = useInviteUser();
  const updateUserPermissions = useUpdateUserPermissions();
  const resendInvite = useResendInvite();
  const removeUser = useRemoveUser();

  // Filter users
  const filteredUsers =
    users?.filter((user) => {
      const matchesSearch =
        searchTerm === "" ||
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;
      const matchesLocation =
        locationFilter === "all" || user.location === locationFilter;

      return matchesSearch && matchesRole && matchesStatus && matchesLocation;
    }) || [];

  // Get role counts
  const roleCounts = {
    admin: users?.filter((u) => u.role === "admin").length || 0,
    super_admin: users?.filter((u) => u.role === "super_admin").length || 0,
  };

  const handleResendInvite = (userId: string) => {
    resendInvite.mutate({ userId });
  };

  const handleDeleteUser = () => {
    if (deleteUser) {
      removeUser.mutate(
        { userId: deleteUser.id },
        {
          onSuccess: () => {
            setDeleteUser(null);
          },
        },
      );
    }
  };

  const getStatusColor = (status: UserStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "inactive":
        return "bg-gray-100 text-gray-700 border-gray-200";
      case "suspended":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return (
          <Badge className="bg-primary-orange text-white border-0">
            Super Admin
          </Badge>
        );
      case "admin":
        return (
          <Badge
            variant="outline"
            className="border-primary-orange text-primary-orange"
          >
            Admin
          </Badge>
        );
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-20 w-full" />
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((num) => (
            <Skeleton key={`skeleton-${num}`} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Roles & Permissions Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Roles & Permissions
        </h2>
        <p className="text-muted-foreground mb-6">
          Manage user roles and access controls
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Admin Role Card */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    Admin
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Full system access
                  </p>
                </div>
                <Badge className="bg-primary-orange text-white border-0">
                  {roleCounts.admin} user{roleCounts.admin !== 1 ? "s" : ""}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Super Admin Role Card */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    Super Admin
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Complete system control
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="border-primary-orange text-primary-orange"
                >
                  {roleCounts.super_admin} user
                  {roleCounts.super_admin !== 1 ? "s" : ""}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* User Management Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              User Management
            </h2>
            <p className="text-muted-foreground">
              Add, invite, and manage user accounts
            </p>
          </div>
          <Button
            onClick={() => setInviteDialogOpen(true)}
            className="bg-primary-orange hover:bg-action-hover text-white"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Invite User
          </Button>
        </div>

        {/* Search and Filters */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-11 h-12 text-base border-2 border-gray-200 focus:border-primary transition-all duration-200 bg-white/50"
                />
              </div>

              {/* Filters */}
              <div className="flex gap-3 flex-wrap">
                <Select
                  value={statusFilter}
                  onValueChange={(value) =>
                    setStatusFilter(value as "all" | UserStatus)
                  }
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={roleFilter}
                  onValueChange={(value) =>
                    setRoleFilter(value as "all" | UserRole)
                  }
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={locationFilter}
                  onValueChange={setLocationFilter}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Name
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Email
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Role
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Last Active
                    </th>
                    <th className="text-left p-4 text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center">
                            <Users className="h-5 w-5 text-primary-orange" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {user.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-muted-foreground">
                          {user.email}
                        </div>
                      </td>
                      <td className="p-4">{getRoleBadge(user.role)}</td>
                      <td className="p-4">
                        <Badge className={getStatusColor(user.status)}>
                          {user.status}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-muted-foreground">
                          {user.lastActive || "-"}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditUser(user)}
                            className="hover:bg-primary-orange/10 hover:text-primary-orange"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {user.status === "pending" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleResendInvite(user.id)}
                              disabled={resendInvite.isPending}
                              className="hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Mail className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteUser(user)}
                            className="hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No users found
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm
                    ? "Try adjusting your search criteria"
                    : "Invite your first user to get started"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Invite User Dialog */}
      <InviteUserDialog
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
        onInvite={(data) => {
          inviteUser.mutate(data, {
            onSuccess: () => {
              setInviteDialogOpen(false);
            },
          });
        }}
        isLoading={inviteUser.isPending}
      />

      {/* Edit User Dialog */}
      {editUser && (
        <EditUserDialog
          user={editUser}
          open={!!editUser}
          onOpenChange={(open) => !open && setEditUser(null)}
          onUpdate={(data) => {
            updateUserPermissions.mutate(data, {
              onSuccess: () => {
                setEditUser(null);
              },
            });
          }}
          isLoading={updateUserPermissions.isPending}
        />
      )}

      {/* Delete User Dialog */}
      <Dialog
        open={!!deleteUser}
        onOpenChange={(open) => !open && setDeleteUser(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-red-50 border border-red-200">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              Remove User
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this user? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          {deleteUser && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="text-sm font-medium text-gray-900">
                  {deleteUser.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {deleteUser.email}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setDeleteUser(null)}
                  className="flex-1"
                  disabled={removeUser.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeleteUser}
                  disabled={removeUser.isPending}
                  className="flex-1"
                >
                  {removeUser.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Removing...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Trash2 className="h-4 w-4" />
                      Remove User
                    </div>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
