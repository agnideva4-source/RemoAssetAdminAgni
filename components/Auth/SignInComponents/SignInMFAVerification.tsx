"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa6";
import { GoPencil } from "react-icons/go";
import { PiKeyLight } from "react-icons/pi";
import { TbReload } from "react-icons/tb";
import { toast } from "sonner";
import { useAuth } from "@/app/Providers/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { cognitoConfirmSignIn } from "@/lib/auth/cognito";
import type { SignInMFAVerificationProps } from "@/lib/interface/auth";
import { useSignInStore } from "@/lib/stores/useSignInStore";
import { cn } from "@/lib/utils";

export default function SignInMFAVerification({
  email,
  onBackToSignIn,
}: Omit<SignInMFAVerificationProps, "onVerificationSuccess">) {
  const { setIsResending, isResending } = useSignInStore();
  const { refreshUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl =
    decodeURIComponent(searchParams.get("returnUrl") || "") ||
    "/requested-devices";
  const [isLoading, setIsLoading] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [error, setError] = useState("");

  const onVerify = useCallback(async () => {
    if (otpValue.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      const result = await cognitoConfirmSignIn(otpValue);

      if (result.isSignedIn) {
        toast.success("Successfully signed in!");
        // Refresh authentication state before redirecting
        await refreshUser();
        // Longer delay to ensure auth state and cookies are properly set
        setTimeout(() => {
          router.push(returnUrl);
        }, 500);
      } else if (result.nextStep) {
        console.warn("Additional step required:", result.nextStep);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Verification failed";
      setError(message);
      console.error("MFA Verification error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [otpValue, router, returnUrl, refreshUser]);

  useEffect(() => {
    if (otpValue.length === 6 && !isLoading && !isResending) {
      const timer = setTimeout(() => {
        onVerify();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [otpValue, isLoading, isResending, onVerify]);

  const onResendCode = async () => {
    try {
      setIsResending(true);
      setError("");
      toast.info("Please restart the sign-in process to receive a new code.");
      onBackToSignIn();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to resend code";
      setError(message);
      console.error("Resend error:", error);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div>
      <div className="space-y-2.5 flex flex-col items-center justify-center">
        <h6 className="text-[20px] leading-[28px] font-semibold text-dark-text-inverse mb-2">
          Verify your identity
        </h6>
        <p className="text-gray-graphite text-[16px] leading-[24px] w-[548px] text-center">
          We sent a verification code to <strong>{email}</strong>. Enter the
          code to complete your sign in.
        </p>
      </div>

      <div className="mt-12">
        <div className="space-y-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-50 rounded-full">
              <PiKeyLight className="w-8 h-8 text-blue-600" />
            </div>

            <div className="space-y-2">
              <div className="block text-sm font-medium text-gray-700 text-center">
                Enter verification code
              </div>
              <InputOTP
                maxLength={6}
                value={otpValue}
                onChange={(value) => {
                  setOtpValue(value);
                  if (error) setError("");
                }}
                disabled={isLoading || isResending}
              >
                <InputOTPGroup className="gap-2">
                  <InputOTPSlot
                    index={0}
                    className={cn(
                      "w-12 h-12 text-lg font-semibold border-2",
                      error
                        ? "border-red-300 focus:border-red-500"
                        : "border-gray-300 focus:border-blue-500",
                    )}
                  />
                  <InputOTPSlot
                    index={1}
                    className={cn(
                      "w-12 h-12 text-lg font-semibold border-2",
                      error
                        ? "border-red-300 focus:border-red-500"
                        : "border-gray-300 focus:border-blue-500",
                    )}
                  />
                  <InputOTPSlot
                    index={2}
                    className={cn(
                      "w-12 h-12 text-lg font-semibold border-2",
                      error
                        ? "border-red-300 focus:border-red-500"
                        : "border-gray-300 focus:border-blue-500",
                    )}
                  />
                  <InputOTPSlot
                    index={3}
                    className={cn(
                      "w-12 h-12 text-lg font-semibold border-2",
                      error
                        ? "border-red-300 focus:border-red-500"
                        : "border-gray-300 focus:border-blue-500",
                    )}
                  />
                  <InputOTPSlot
                    index={4}
                    className={cn(
                      "w-12 h-12 text-lg font-semibold border-2",
                      error
                        ? "border-red-300 focus:border-red-500"
                        : "border-gray-300 focus:border-blue-500",
                    )}
                  />
                  <InputOTPSlot
                    index={5}
                    className={cn(
                      "w-12 h-12 text-lg font-semibold border-2",
                      error
                        ? "border-red-300 focus:border-red-500"
                        : "border-gray-300 focus:border-blue-500",
                    )}
                  />
                </InputOTPGroup>
              </InputOTP>

              {error && (
                <p className="text-sm text-red-600 text-center mt-2">{error}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <Button
              onClick={onVerify}
              disabled={otpValue.length !== 6 || isLoading || isResending}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              {isLoading ? "Verifying..." : "Verify"}
            </Button>

            <div className="flex items-center justify-center space-x-4 text-sm">
              <Button
                variant="ghost"
                onClick={onResendCode}
                disabled={isResending || isLoading}
                className={cn(
                  "flex items-center space-x-2 px-4 py-2 rounded-md transition-colors",
                  isResending || isLoading
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-blue-600 hover:text-blue-700 hover:bg-blue-50",
                )}
              >
                <TbReload
                  className={cn("w-4 h-4", isResending ? "animate-spin" : "")}
                />
                <span>
                  {isResending ? "Restarting..." : "Didn't receive code?"}
                </span>
              </Button>

              <div className="w-px h-4 bg-gray-300" />

              <Button
                variant="ghost"
                onClick={onBackToSignIn}
                disabled={isLoading || isResending}
                className={cn(
                  "flex items-center space-x-2 px-4 py-2 rounded-md transition-colors",
                  isLoading || isResending
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-600 hover:text-gray-700 hover:bg-gray-50",
                )}
              >
                <FaArrowLeft className="w-3 h-3" />
                <span>Back to sign in</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="flex items-center justify-center w-6 h-6 bg-blue-100 rounded-full">
              <PiKeyLight className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-blue-900">Security tip</h3>
            <p className="mt-1 text-sm text-blue-700">
              This verification code helps protect your account. Never share it
              with anyone, and it will expire in a few minutes.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-2">
          <GoPencil className="w-4 h-4" />
          <span>Wrong email?</span>
        </div>
        <button
          type="button"
          onClick={onBackToSignIn}
          className="text-blue-600 hover:text-blue-700 font-medium"
          disabled={isLoading || isResending}
        >
          Change email
        </button>
      </div>
    </div>
  );
}
