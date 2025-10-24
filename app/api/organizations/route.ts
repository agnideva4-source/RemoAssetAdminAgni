import { type NextRequest, NextResponse } from "next/server";
import { getAllOrganizations } from "@/lib/services/organizations";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse query parameters
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");
    const sortBy = searchParams.get("sortBy") as
      | "name"
      | "totalRequests"
      | "pendingRequests"
      | "createdAt"
      | null;
    const order = searchParams.get("order") as "asc" | "desc" | null;

    // Build params object
    const params: {
      limit?: number;
      offset?: number;
      sortBy?: "name" | "totalRequests" | "pendingRequests" | "createdAt";
      order?: "asc" | "desc";
    } = {};

    if (limit) params.limit = Number.parseInt(limit, 10);
    if (offset) params.offset = Number.parseInt(offset, 10);
    if (sortBy) params.sortBy = sortBy;
    if (order) params.order = order;

    const data = await getAllOrganizations(params);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error in organizations API route:", error);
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
