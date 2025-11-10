"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeClosed } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/app/Providers/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cognitoRespondToNewPasswordRequired } from "@/lib/auth/cognito";
import type { SignInNewPasswordRequiredProps } from "@/lib/interface/auth";
import {
  type NewPasswordFormData,
  newPasswordSchema,
} from "@/lib/schemas/auth";

export default function SignInNewPasswordRequired({
  email,
  onBackToSignIn,
}: SignInNewPasswordRequiredProps) {
  const { refreshUser } = useAuth();
  const router = useRouter();
  const returnUrl = "/requested-devices";
  const [isLoading, setIsLoadingLocal] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const newPasswordForm = useForm<NewPasswordFormData>({
    resolver: zodResolver(newPasswordSchema),
    mode: "onSubmit",
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSetNewPassword = async (data: NewPasswordFormData) => {
    try {
      setIsLoadingLocal(true);

      const result = await cognitoRespondToNewPasswordRequired(
        data.newPassword,
      );

      if (result.success && result.isSignedIn) {
        toast.success(
          "New password set successfully! Welcome to the admin portal.",
        );
        // Refresh authentication state before redirecting
        await refreshUser();
        // Longer delay to ensure auth state and cookies are properly set
        setTimeout(() => {
          router.replace(returnUrl);
        }, 500);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to set new password";
      toast.error(message);
      console.error("New password error:", error);
    } finally {
      setIsLoadingLocal(false);
    }
  };

  return (
    <div className="text-center space-y-6">
      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full">
          <svg
            className="w-10 h-10 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            role="img"
          >
            <title>New password required</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 7a2 2 0 012 2m0 0a2 2 0 012 2m-2-2a2 2 0 00-2-2m2 2a2 2 0 012 2m-6-6a2 2 0 012 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2V9a2 2 0 012-2z"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <h2 className="text-[24px] leading-[32px] font-bold text-dark-text-inverse">
            Set New Admin Password
          </h2>
          <p className="text-gray-graphite text-[16px] leading-[24px] max-w-md">
            Your admin account requires a new password. Please set a secure
            password for your admin access.
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-center space-x-2">
          <svg
            className="w-5 h-5 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            role="img"
          >
            <title>Information</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-blue-800 font-medium">Admin Account: {email}</p>
        </div>
      </div>

      <Form {...newPasswordForm}>
        <form
          onSubmit={newPasswordForm.handleSubmit(onSetNewPassword)}
          className="space-y-6"
        >
          <FormField
            control={newPasswordForm.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  New Admin Password
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter a secure admin password"
                      className="h-12 pr-10"
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      disabled={isLoading}
                    >
                      {showNewPassword ? (
                        <EyeClosed className="h-4 w-4 text-gray-500" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={newPasswordForm.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Confirm New Password
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your new admin password"
                      className="h-12 pr-10"
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? (
                        <EyeClosed className="h-4 w-4 text-gray-500" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-4">
            <Button
              type="submit"
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium"
              disabled={isLoading}
            >
              {isLoading ? "Setting New Password..." : "Set New Password"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={onBackToSignIn}
              className="w-full h-12"
              disabled={isLoading}
            >
              Back to Sign In
            </Button>
          </div>
        </form>
      </Form>

      <div className="pt-6 border-t border-gray-200">
        <p className="text-sm text-gray-600">Password Requirements:</p>
        <ul className="text-sm text-gray-600 mt-2 space-y-1">
          <li>• At least 8 characters long</li>
          <li>• Contains uppercase and lowercase letters</li>
          <li>• Contains at least one number</li>
        </ul>
      </div>
    </div>
  );
}
