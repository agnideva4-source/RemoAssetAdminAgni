import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDeviceRequestById } from "@/lib/api/device-requests.server";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import QuotePageClient from "@/components/RequestedDevices/QuotePageClient";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

interface QuotePageProps {
  params: Promise<{
    requestId: string;
  }>;
}

// Force dynamic rendering to ensure cookies are available for authentication
export const dynamic = "force-dynamic";

export default async function QuotePage({ params }: QuotePageProps) {
  const { requestId } = await params;

  if (!requestId) {
    notFound();
  }

  const cookieStore = await cookies();
  let request: DeviceRequestWithUser | null;
  try {
    request = await getDeviceRequestById(requestId, cookieStore);
  } catch (error) {
    console.error("Error fetching request:", error);
    // If auth error, redirect to signin
    if (error instanceof Error && error.message.includes("Authentication")) {
      redirect("/signin");
    }
    notFound();
  }

  if (!request) {
    notFound();
  }

  return (
    <ProtectedRoute>
      <QuotePageClient request={request} />
    </ProtectedRoute>
  );
}
