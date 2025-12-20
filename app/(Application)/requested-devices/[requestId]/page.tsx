import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDeviceRequestById } from "@/lib/api/device-requests.server";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import RequestDetailsClient from "@/components/RequestedDevices/RequestDetailsClient";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

interface RequestDetailsPageProps {
  params: Promise<{
    requestId: string;
  }>;
}

// Force dynamic rendering to ensure cookies are available for authentication
export const dynamic = "force-dynamic";

export default async function RequestDetailsPage({
  params,
}: RequestDetailsPageProps) {
  const { requestId } = await params;

  if (!requestId) {
    notFound();
  }

  const cookieStore = await cookies();
  let request: DeviceRequestWithUser | null;
  try {
    request = await getDeviceRequestById(requestId, cookieStore);

    if (!request) {
      console.error(`Request not found: ${requestId}`);
      notFound();
    }
  } catch (error) {
    console.error("Error fetching request:", error);
    console.error("Request ID:", requestId);
    console.error(
      "Error details:",
      error instanceof Error ? error.message : String(error)
    );

    // If auth error, redirect to signin
    if (error instanceof Error && error.message.includes("Authentication")) {
      redirect("/signin");
    }

    // Log the error but still show notFound for security
    notFound();
  }

  return (
    <ProtectedRoute>
      <RequestDetailsClient request={request} />
    </ProtectedRoute>
  );
}
