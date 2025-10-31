"use client";

import {
  Loader2,
  LogOut,
  Mail,
  Settings,
  User,
  UserCheck,
  UserCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaUserEdit } from "react-icons/fa";
import { toast } from "sonner";
import { useAuth } from "@/app/Providers/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cognitoSignOut } from "@/lib/auth/cognito";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";
import { useSignInStore } from "@/lib/stores/useSignInStore";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { user: currentUser, isLoading: userLoading } = useCurrentUser();
  const { resetAll } = useSignInStore();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const displayUser = currentUser || user;
  const displayName = displayUser
    ? `${displayUser.firstName || ""} ${displayUser.lastName || ""}`.trim() ||
      "User"
    : "User";
  const displayEmail = displayUser?.email || "user@company.com";

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await cognitoSignOut();

      resetAll();

      await refreshUser();

      setSheetOpen(false);

      toast.success("Successfully signed out");

      router.push("/signin");
    } catch (error) {
      console.error("Sign out error:", error);
      const message =
        error instanceof Error ? error.message : "Failed to sign out";
      toast.error(message);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="w-10 h-10 rounded-[10px] opacity-100"
        >
          <User className="opacity-100 w-[16px] h-[16px]" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80 p-0">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100">
            <SheetHeader>
              <SheetTitle className="text-left text-lg font-semibold text-gray-900">
                Profile
              </SheetTitle>
            </SheetHeader>
          </div>

          {/* Content */}
          <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">
            {/* User Info */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-primary-orange rounded-full flex items-center justify-center">
                  <UserCircle className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-feedback-success rounded-full border-2 border-white">
                  <UserCheck className="w-2 h-2 text-white ml-0.5 mt-0.5" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                {userLoading ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-24" />
                    </div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-32" />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {displayName}
                    </h3>
                    <p className="text-sm text-gray-600 truncate flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {displayEmail}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 h-11 px-3 hover:bg-gray-50"
                disabled={isSigningOut}
                onClick={() => {
                  setSheetOpen(false);
                  router.push("/settings");
                }}
              >
                <Settings className="w-4 h-4 text-gray-600" />
                <span className="text-gray-900">Settings</span>
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start gap-3 h-11 px-3 hover:bg-gray-50"
                disabled={isSigningOut}
              >
                <FaUserEdit className="w-4 h-4 text-gray-600" />
                <span className="text-gray-900">Edit Profile</span>
              </Button>
            </div>

            {/* Account Details */}
            {displayUser && (
              <div className="pt-4 border-t border-gray-100">
                <div className="space-y-3">
                  {displayUser.firstName && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">First Name</span>
                      <span className="text-sm font-medium text-gray-900">
                        {displayUser.firstName}
                      </span>
                    </div>
                  )}
                  {displayUser.lastName && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Last Name</span>
                      <span className="text-sm font-medium text-gray-900">
                        {displayUser.lastName}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Email</span>
                    <span className="text-sm font-medium text-gray-900 truncate ml-2">
                      {displayEmail}
                    </span>
                  </div>
                  {displayUser.userId && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">User ID</span>
                      <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {displayUser.userId.slice(0, 8)}...
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sign Out Button */}
          <div className="px-6 py-4 border-t border-gray-100">
            <Button
              variant="ghost"
              className="w-full justify-center h-11 text-primary-orange hover:text-action-hover hover:bg-primary-orange/5"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing Out...
                </>
              ) : (
                <>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </>
              )}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
