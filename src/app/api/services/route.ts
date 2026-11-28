import { NextRequest } from "next/server";
import { ApiResponse } from "@/lib/apiResponse";
import { getPublishedServices } from "@/lib/serviceRepository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const result = await getPublishedServices({
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 9),
      search: searchParams.get("search") || "",
    });
    return ApiResponse.success(result);
  } catch (error) {
    console.error("GET /api/services failed:", error);
    return ApiResponse.fatal("Services are temporarily unavailable.");
  }
}
