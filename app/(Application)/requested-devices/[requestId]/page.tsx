import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDeviceRequestById } from "@/lib/api/device-requests.server";
import { getCheckoutByRequestId } from "@/lib/api/checkout.server";
import { getOwnedDevicesByUserId } from "@/lib/api/owned-devices.server";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import type { Checkout } from "@/lib/api/checkout.server";
import type { OwnedDevicesCollection } from "@/lib/api/owned-devices.server";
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
  let checkout: Checkout | null = null;
  let ownedDevices: OwnedDevicesCollection | null = null;
  
  try {
    request = await getDeviceRequestById(requestId, cookieStore);

    if (!request) {
      console.error(`Request not found: ${requestId}`);
      notFound();
    }

    // Fetch checkout data and owned devices for all statuses (always show actual assignment info)
    // Fetch checkout and owned devices in parallel
    const [checkoutData, ownedDevicesData] = await Promise.all([
      getCheckoutByRequestId(requestId, cookieStore),
      // Fetch owned devices using the request's userId (the person who made the request)
      getOwnedDevicesByUserId(request.userId, cookieStore),
    ]);
    checkout = checkoutData;
    ownedDevices = ownedDevicesData;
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
      <RequestDetailsClient request={request} checkout={checkout} ownedDevices={ownedDevices} />
    </ProtectedRoute>
  );
}
