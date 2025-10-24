import { NextResponse } from "next/server";
import { getAllDeviceRequests } from "@/lib/services/deviceRequests";

export async function GET() {
  try {
    const data = await getAllDeviceRequests();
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
