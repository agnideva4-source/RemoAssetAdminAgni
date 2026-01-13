"use client";

import { Mail, MoreVertical, Pencil, Search, Trash2, UserPlus, Users, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/app/Providers/AuthProvider";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEnableUser,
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
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserWithPermissions | null>(null);
  const [deleteUser, setDeleteUser] = useState<UserWithPermissions | null>(
    null,
  );
  const [confirmationEmail, setConfirmationEmail] = useState("");

  const { isSuperAdmin } = useAuth();
  const { data: users, isLoading } = useUserManagement();
  const inviteUser = useInviteUser();
  const updateUserPermissions = useUpdateUserPermissions();
  const resendInvite = useResendInvite();
  const removeUser = useRemoveUser();
  const enableUser = useEnableUser();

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

      return matchesSearch && matchesRole && matchesStatus;
    }) || [];


  const handleResendInvite = (userId: string) => {
    resendInvite.mutate({ userId });
  };

  const handleDeleteUser = () => {
    if (!deleteUser) return;

    // Validate confirmation email
    if (!confirmationEmail.trim()) {
      toast.error("Please enter the user's email to confirm deletion");
      return;
    }

    if (confirmationEmail.toLowerCase() !== deleteUser.email.toLowerCase()) {
      toast.error("Confirmation email does not match the user email");
      return;
    }

    removeUser.mutate(
      { userId: deleteUser.id, confirmationEmail: confirmationEmail.trim() },
      {
        onSuccess: () => {
          setDeleteUser(null);
          setConfirmationEmail("");
          toast.success("User removed successfully");
        },
        onError: (error: unknown) => {
          const errorMessage = (error as { message?: string; response?: { data?: { message?: string } } })?.message || 
                               (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 
                               "Failed to remove user";
          toast.error(errorMessage);
        },
      },
    );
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
          <Badge className="bg-primary-orange text-white border-0 text-[8px] sm:text-[10px] md:text-xs px-1.5 sm:px-2 whitespace-nowrap">
            Super Admin
          </Badge>
        );
      case "admin":
        return (
          <Badge
            variant="outline"
            className="border-primary-orange text-primary-orange text-[8px] sm:text-[10px] md:text-xs px-1.5 sm:px-2"
          >
            Admin
          </Badge>
        );
      default:
        return <Badge variant="outline" className="text-[8px] sm:text-[10px] md:text-xs px-1.5 sm:px-2">{role}</Badge>;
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
      {/* Search, Filters and Invite button row */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-9 text-sm border border-gray-200 focus:border-primary transition-all duration-200 bg-white"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-1 sm:gap-1.5 md:gap-2 flex-wrap md:flex-nowrap items-center">
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as "all" | UserStatus)
            }
          >
            <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[100px] sm:w-[110px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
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
            <SelectTrigger className="h-7 sm:h-8 md:h-8 w-[100px] sm:w-[110px] md:w-[110px] border-gray-200 bg-white hover:bg-gray-50 text-[10px] sm:text-xs md:text-[12px]">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="super_admin">Super Admin</SelectItem>
            </SelectContent>
          </Select>

          {isSuperAdmin && (
            <Button
              onClick={() => setInviteDialogOpen(true)}
              className="bg-primary-orange hover:bg-action-hover text-white h-9"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Invite User
            </Button>
          )}
        </div>
      </div>


      {/* Users Table */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full table-fixed">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 w-[25%] md:w-auto">
                      Name
                    </th>
                    <th className="text-left p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 w-[25%] md:w-auto">
                      Email
                    </th>
                    <th className="text-left p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 w-[15%] md:w-auto">
                      Role
                    </th>
                    <th className="text-left p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 w-[12%] md:w-auto">
                      Status
                    </th>
                    <th className="text-left p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 hidden lg:table-cell">
                      Last Active
                    </th>
                    <th className="text-left p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 w-[8%] md:w-auto">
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
                      <td className="p-2 sm:p-3 md:p-4">
                        <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full bg-primary-orange/20 flex items-center justify-center flex-shrink-0">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-primary-orange" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-gray-900 text-[10px] sm:text-xs md:text-sm truncate">
                              {user.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-2 sm:p-3 md:p-4">
                        <div className="text-[10px] sm:text-xs md:text-sm text-muted-foreground truncate">
                          {user.email}
                        </div>
                      </td>
                      <td className="p-2 sm:p-3 md:p-4">{getRoleBadge(user.role)}</td>
                      <td className="p-2 sm:p-3 md:p-4">
                        <Badge className={`${getStatusColor(user.status)} text-[8px] sm:text-[10px] md:text-xs px-1.5 sm:px-2`}>
                          {user.status}
                        </Badge>
                      </td>
                      <td className="p-2 sm:p-3 md:p-4 hidden lg:table-cell">
                        <div className="text-xs md:text-sm text-muted-foreground">
                          {user.lastActive || "-"}
                        </div>
                      </td>
                      <td className="p-2 sm:p-3 md:p-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 p-0"
                            >
                              <MoreVertical className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {user.status === "inactive" ? (
                              // Show only Activate button for inactive users
                              <>
                                <DropdownMenuItem
                                  onClick={() => {
                                    enableUser.mutate(user.id, {
                                      onSuccess: () => {
                                        toast.success("User activated successfully");
                                      },
                                      onError: (error: unknown) => {
                                        const errorMessage = (error as { message?: string; response?: { data?: { message?: string } } })?.message || 
                                                             (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 
                                                             "Failed to activate user";
                                        toast.error(errorMessage);
                                      },
                                    });
                                  }}
                                  disabled={enableUser.isPending}
                                  className="cursor-pointer text-green-600"
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-2" />
                                  Activate
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  disabled
                                  className="cursor-not-allowed opacity-50"
                                >
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Edit (Disabled)
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  disabled
                                  className="cursor-not-allowed opacity-50"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete (Disabled)
                                </DropdownMenuItem>
                              </>
                            ) : (
                              // Show normal actions for active/pending users
                              <>
                                <DropdownMenuItem
                                  onClick={() => setEditUser(user)}
                                  className="cursor-pointer"
                                >
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                {user.status === "pending" && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => handleResendInvite(user.id)}
                                      disabled={resendInvite.isPending}
                                      className="cursor-pointer"
                                    >
                                      <Mail className="h-4 w-4 mr-2" />
                                      Resend Invite
                                    </DropdownMenuItem>
                                  </>
                                )}
                                {isSuperAdmin && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setDeleteUser(user);
                                        setConfirmationEmail("");
                                      }}
                                      className="cursor-pointer text-red-600"
                                    >
                                      <Trash2 className="h-4 w-4 mr-2" />
                                      Delete
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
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

      {/* Invite User Dialog */}
      <InviteUserDialog
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
        onInvite={(data) => {
          inviteUser.mutate(data, {
            onSuccess: () => {
              setInviteDialogOpen(false);
              toast.success("User invited successfully");
            },
            onError: (error: unknown) => {
              const errorMessage = (error as { message?: string; response?: { data?: { message?: string } } })?.message || 
                                   (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 
                                   "Failed to invite user";
              toast.error(errorMessage);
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
                toast.success("User permissions updated successfully");
              },
              onError: (error: unknown) => {
                const errorMessage = (error as { message?: string; response?: { data?: { message?: string } } })?.message || 
                                     (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 
                                     "Failed to update user permissions";
                toast.error(errorMessage);
              },
            });
          }}
          isLoading={updateUserPermissions.isPending}
        />
      )}

      {/* Delete User Dialog */}
      <Dialog
        open={!!deleteUser}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteUser(null);
            setConfirmationEmail("");
          }
        }}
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
              To confirm deletion, please enter the user's email address below.
              This action cannot be undone.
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

              <div className="space-y-2">
                <Label htmlFor="confirmation-email">
                  Enter user email to confirm deletion
                </Label>
                <Input
                  id="confirmation-email"
                  type="email"
                  placeholder={deleteUser.email}
                  value={confirmationEmail}
                  onChange={(e) => setConfirmationEmail(e.target.value)}
                  disabled={removeUser.isPending}
                  className="w-full"
                />
                {confirmationEmail &&
                  confirmationEmail.toLowerCase() !== deleteUser.email.toLowerCase() && (
                    <p className="text-xs text-red-600">
                      Email does not match. Please enter the exact email address.
                    </p>
                  )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDeleteUser(null);
                    setConfirmationEmail("");
                  }}
                  className="flex-1"
                  disabled={removeUser.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeleteUser}
                  disabled={
                    removeUser.isPending ||
                    !confirmationEmail ||
                    confirmationEmail.toLowerCase() !== deleteUser.email.toLowerCase()
                  }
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
