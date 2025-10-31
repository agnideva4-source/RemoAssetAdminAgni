"use client";

import { useEffect, useState } from "react";
import { getUserFromCookies } from "@/lib/utils/cognitoTokens";

export interface UserInfo {
  userId: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
}

/**
 * React hook to get current user information from Cognito cookies
 */
export function useCurrentUser() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const getUserInfo = () => {
      try {
        const userInfo = getUserFromCookies();
        setUser(userInfo);
      } catch (error) {
        console.error("Error getting user from cookies:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    getUserInfo();

    const handleStorageChange = () => {
      getUserInfo();
    };

    window.addEventListener("storage", handleStorageChange);

    const interval = setInterval(getUserInfo, 30000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
