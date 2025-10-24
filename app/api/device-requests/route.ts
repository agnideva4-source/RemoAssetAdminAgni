import { type NextRequest, NextResponse } from "next/server";
import { getAllDeviceRequests } from "@/lib/services/deviceRequests";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse query parameters
    const status = searchParams.get("status") as
      | "pending"
      | "approved"
      | "rejected"
      | "fulfilled"
      | null;
    const organizationId = searchParams.get("organizationId");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");
    const sortBy = searchParams.get("sortBy") as
      | "createdAt"
      | "updatedAt"
      | "urgency"
      | null;
    const order = searchParams.get("order") as "asc" | "desc" | null;

    // Build params object
    const params: {
      status?: "pending" | "approved" | "rejected" | "fulfilled";
      organizationId?: string;
      limit?: number;
      offset?: number;
      sortBy?: "createdAt" | "updatedAt" | "urgency";
      order?: "asc" | "desc";
    } = {};

    if (status) params.status = status;
    if (organizationId) params.organizationId = organizationId;
    if (limit) params.limit = Number.parseInt(limit, 10);
    if (offset) params.offset = Number.parseInt(offset, 10);
    if (sortBy) params.sortBy = sortBy;
    if (order) params.order = order;

    const data = await getAllDeviceRequests(params);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error in device-requests API route:", error);
    return NextResponse.json(
      {
        success: false,
        data: [],
        pagination: {
          total: 0,
          limit: 20,
          offset: 0,
          hasMore: false,
        },
      },
      { status: 500 },
    );
  }
}
