"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeClosed } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/app/Providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cognitoSignIn } from "@/lib/auth/cognito";
import { type SignInFormData, signInSchema } from "@/lib/schemas/auth";
import { useSignInStore } from "@/lib/stores/useSignInStore";

export default function SignInFormFields() {
  const {
    setSignInData,
    setShowMFAVerification,
    setShowNewPasswordRequired,
    setIsLoading,
    isLoading,
    signInData,
  } = useSignInStore();

  const { refreshUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl =
    decodeURIComponent(searchParams.get("returnUrl") || "") ||
    "/requested-devices";

  const [isClient, setIsClient] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Let middleware handle redirects for already authenticated users
  // Only redirect manually after successful login process

  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    mode: "onSubmit",
    defaultValues: {
      email: signInData.email || "",
      password: "",
      rememberMe: false,
    },
  });

  useEffect(() => {
    if (signInData.email) {
      signInForm.reset({
        email: signInData.email || "",
        password: "",
        rememberMe: false,
      });
    }
  }, [signInData, signInForm]);

  const onSignIn = async (data: SignInFormData) => {
    try {
      setIsLoading(true);

      const result = await cognitoSignIn(data.email, data.password);

      if (result.success) {
        setSignInData({
          email: data.email,
        });

        if (result.challengeName === "NEW_PASSWORD_REQUIRED") {
          setSignInData({
            email: data.email,
          });
          setShowNewPasswordRequired(true);
          toast.info("Please set a new password for your admin account.");
        } else if (
          result.nextStep?.signInStep === "CONFIRM_SIGN_IN_WITH_TOTP_CODE" ||
          result.nextStep?.signInStep === "CONFIRM_SIGN_IN_WITH_SMS_CODE" ||
          result.nextStep?.signInStep === "CONFIRM_SIGN_IN_WITH_EMAIL_CODE"
        ) {
          setShowMFAVerification(true);
          toast.success("Please check your email for the verification code.");
        } else if (result.isSignedIn) {
          toast.success("Admin access granted! Welcome to the admin portal.");
          // Refresh authentication state before redirecting
          await refreshUser();
          // Use replace instead of push to avoid back button issues
          router.replace(returnUrl);
        }
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.message === "EMAIL_NOT_VERIFIED") {
        toast.info(
          "Please verify your email address to continue. Check your inbox for the verification code.",
        );

        // Email not verified - handle appropriately
        console.error("Email not verified");
      } else if (
        error instanceof Error &&
        error.message.includes("already a signed in user")
      ) {
        toast.info(
          "Admin already signed in. Redirecting to admin dashboard...",
        );
        await refreshUser();
        router.replace(returnUrl);
      } else {
        const message =
          error instanceof Error ? error.message : "Sign in failed";
        toast.error(message);
        console.error("Sign in error:", error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isClient) {
    return (
      <div>
        <div className="text-center mb-8">
          <h1 className="text-[20px] leading-[28px] font-bold text-dark-text-inverse mb-2">
            Welcome back
          </h1>
          <p className="text-gray-graphite text-[16px] leading-[24px]">
            Sign in to your account to continue
          </p>
        </div>
        <div className="space-y-4">
          <div className="h-12 bg-gray-100 rounded-md animate-pulse"></div>
          <div className="h-12 bg-gray-100 rounded-md animate-pulse"></div>
          <div className="h-12 bg-gray-100 rounded-md animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-[20px] leading-[28px] font-bold text-dark-text-inverse mb-2">
          Admin Portal Access
        </h1>
        <p className="text-gray-graphite text-[16px] leading-[24px]">
          Sign in to your admin account to continue
        </p>
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center">
              <span className="text-amber-600 text-xs font-bold">!</span>
            </div>
            <div>
              <p className="text-amber-800 text-sm font-medium">
                Admin Access Only
              </p>
              <p className="text-amber-700 text-xs mt-1">
                This portal is restricted to authorized administrators only.
                Please use your AWS Cognito admin credentials.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Form {...signInForm}>
        <form
          onSubmit={signInForm.handleSubmit(onSignIn)}
          className="space-y-6"
        >
          <FormField
            control={signInForm.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Admin email
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    placeholder="Enter your admin email"
                    className="h-12"
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={signInForm.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Admin password
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your admin password"
                      className="h-12 pr-10"
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                    >
                      {showPassword ? (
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

          <div className="flex items-center justify-between">
            <FormField
              control={signInForm.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex items-center space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value || false}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                    />
                  </FormControl>
                  <FormLabel className="text-[13px] leading-[20px] font-normal text-dark-text-inverse">
                    Remember me
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="text-sm">
              <Link
                href="/forgot-password"
                className="font-medium text-primary-orange hover:text-orange-600"
              >
                Forgot your password?
              </Link>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-[56px] rounded-xl"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>

          <div className="text-sm text-gray-space text-center">
            Need help? Contact support.
          </div>
        </form>
      </Form>
    </div>
  );
}
