"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { useAuth } from "@/app/Providers/AuthProvider";
import { Button } from "@/components/ui/button";
import type { SignInSuccessProps } from "@/lib/interface/auth";

export default function SignInSuccess({ email }: SignInSuccessProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const returnUrl =
    decodeURIComponent(searchParams.get("returnUrl") || "") ||
    "/requested-devices";

  useEffect(() => {
    const redirectUser = async () => {
      // Refresh authentication state before redirecting
      await refreshUser();
      // Use replace instead of push to avoid back button issues
      router.replace(returnUrl);
    };

    const timer = setTimeout(redirectUser, 2000);

    return () => clearTimeout(timer);
  }, [router, returnUrl, refreshUser]);

  const handleContinue = async () => {
    // Refresh authentication state before redirecting
    await refreshUser();
    router.replace(returnUrl);
  };

  return (
    <div className="text-center space-y-6">
      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center justify-center w-20 h-20 bg-green-100 rounded-full">
          <FaCheckCircle className="w-10 h-10 text-green-600" />
        </div>

        <div className="space-y-2">
          <h2 className="text-[24px] leading-[32px] font-bold text-dark-text-inverse">
            Admin Access Granted!
          </h2>
          <p className="text-gray-graphite text-[16px] leading-[24px] max-w-md">
            You have successfully signed in to your admin account. You'll be
            redirected to the admin dashboard shortly.
          </p>
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center justify-center space-x-2">
          <FaCheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-green-800 font-medium">
            Admin signed in as {email}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <Button
          onClick={handleContinue}
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium"
        >
          Continue to Admin Dashboard
        </Button>

        <div className="text-sm text-gray-500">
          Redirecting automatically in 3 seconds...
        </div>
      </div>

      <div className="pt-6 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Need help getting started?{" "}
          <Link
            href="/support"
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            Contact support
          </Link>
        </p>
      </div>
    </div>
  );
}
