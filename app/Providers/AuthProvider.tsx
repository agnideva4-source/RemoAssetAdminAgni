"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  type AdminRole,
  type CognitoUser,
  getCurrentAuthUser,
  isAuthenticated,
} from "@/lib/auth/cognito";
import "@/lib/config/amplify";

interface AuthContextType {
  user: CognitoUser | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  refreshUser: () => Promise<void>;
  setUser: (user: CognitoUser | null) => void;
  // Role-related utilities
  role: AdminRole | null;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  hasRole: (requiredRole: AdminRole) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<CognitoUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      setIsLoading(true);
      const authenticated = await isAuthenticated();

      if (authenticated) {
        const currentUser = await getCurrentAuthUser();
        setUser(currentUser);
        setIsLoggedIn(!!currentUser);
      } else {
        setUser(null);
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error("Error refreshing user:", error);
      setUser(null);
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Role-related computed values
  const role = user?.role || null;
  const isSuperAdmin = role === "SUPER_ADMIN";
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  /**
   * Check if user has the required role
   * SUPER_ADMIN can access everything ADMIN can access
   */
  const hasRole = useCallback(
    (requiredRole: AdminRole): boolean => {
      if (!role) return false;
      if (role === "SUPER_ADMIN") return true; // SUPER_ADMIN has all permissions
      return role === requiredRole;
    },
    [role],
  );

  const contextValue: AuthContextType = {
    user,
    isLoading,
    isLoggedIn,
    refreshUser,
    setUser,
    // Role-related utilities
    role,
    isSuperAdmin,
    isAdmin,
    hasRole,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
