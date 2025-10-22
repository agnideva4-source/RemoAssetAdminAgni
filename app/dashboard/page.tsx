"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { toast } from "sonner";

function DashboardContent() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is authenticated by checking session
    const authToken = sessionStorage.getItem("adminAuth");

    if (authToken === "true") {
      setIsAuthenticated(true);
    } else {
      // Redirect to signin if not authenticated
      router.push("/signin?error=unauthorized");
    }
  }, [router]);

  const handleSignOut = async () => {
    try {
      setIsLoading(true);

      // Clear session authentication
      sessionStorage.removeItem("adminAuth");

      toast.success("Successfully signed out!");
      router.push("/signin");
    } catch (error) {
      console.error("Sign out error:", error);
      toast.error("Failed to sign out");
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking authentication
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-orange mx-auto"></div>
          <p className="mt-4 text-gray-graphite">Verifying access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-primary-dark">Dashboard</h1>
            <Button
              onClick={handleSignOut}
              disabled={isLoading}
              variant="outline"
              className="border-primary-orange text-primary-orange hover:bg-primary-orange hover:text-white"
            >
              {isLoading ? "Signing out..." : "Sign Out"}
            </Button>
          </div>

          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-blue-900 mb-2">
                Welcome back, Admin!
              </h2>
              <p className="text-blue-700">
                You are successfully signed in to the RemoAsset Admin Panel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-primary-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-primary-dark mb-2">
                  Admin Access
                </h3>
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Status:</strong> Administrator
                  </p>
                  <p>
                    <strong>Access Level:</strong> Full Access
                  </p>
                  <p>
                    <strong>Session:</strong> Active
                  </p>
                </div>
              </div>

              <div className="bg-white border border-primary-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-primary-dark mb-2">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <Button
                    className="w-full bg-primary-orange hover:bg-action-hover text-white font-semibold"
                    variant="outline"
                  >
                    Manage Devices
                  </Button>
                  <Button
                    className="w-full bg-primary-orange hover:bg-action-hover text-white font-semibold"
                    variant="outline"
                  >
                    View Reports
                  </Button>
                  <Button
                    className="w-full bg-primary-orange hover:bg-action-hover text-white font-semibold"
                    variant="outline"
                  >
                    User Settings
                  </Button>
                </div>
              </div>

              <div className="bg-white border border-primary-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-primary-dark mb-2">
                  Recent Activity
                </h3>
                <div className="space-y-2 text-sm text-gray-graphite">
                  <p>• Signed in successfully</p>
                  <p>• Dashboard accessed</p>
                  <p>• No recent device changes</p>
                </div>
              </div>
            </div>

            <div className="bg-primary-light border border-primary-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-primary-dark mb-4">
                System Overview
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary-orange">
                    127
                  </div>
                  <div className="text-sm text-gray-graphite">
                    Total Devices
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary-orange">
                    89
                  </div>
                  <div className="text-sm text-gray-graphite">Active Users</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary-orange">
                    12
                  </div>
                  <div className="text-sm text-gray-graphite">
                    Pending Requests
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary-orange">
                    98%
                  </div>
                  <div className="text-sm text-gray-graphite">
                    System Health
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-orange mx-auto"></div>
            <p className="mt-4 text-gray-graphite">Loading...</p>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
