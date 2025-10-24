import { type NextRequest, NextResponse } from "next/server";
import { updateDeviceRequestStatus } from "@/lib/services/deviceRequests";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ requestId: string }> },
) {
  try {
    const body = await request.json();
    const { status, reviewNotes, reviewedAt } = body;

    if (!status) {
      return NextResponse.json(
        { success: false, error: "Status is required" },
        { status: 400 },
      );
    }

    const { requestId } = await params;

    const data = await updateDeviceRequestStatus(
      requestId,
      status,
      reviewNotes,
      reviewedAt,
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error updating device request:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update device request" },
      { status: 500 },
    );
  }
}
