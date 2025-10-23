"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/app/Providers/AuthProvider";

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
  fallback?: React.ReactNode;
}

export default function ProtectedRoute({
  children,
  redirectTo = "/signin",
  fallback = <div>Loading...</div>,
}: ProtectedRouteProps) {
  const { isLoggedIn, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Only redirect if we're not loading and not logged in
    // In development mode with mock auth, the middleware handles this
    if (!isLoading && !isLoggedIn) {
      const returnUrl = encodeURIComponent(pathname);
      router.replace(`${redirectTo}?returnUrl=${returnUrl}`);
    }
  }, [isLoggedIn, isLoading, router, redirectTo, pathname]);

  // Show loading state while checking authentication
  if (isLoading) {
    return fallback;
  }

  // Show fallback if not authenticated (but don't render children yet to avoid flash)
  if (!isLoggedIn) {
    return fallback;
  }

  return <>{children}</>;
}
