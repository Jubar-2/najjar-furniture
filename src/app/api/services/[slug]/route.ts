import { ApiResponse } from "@/lib/apiResponse";
import { getPublishedServiceBySlug } from "@/lib/serviceRepository";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const service = await getPublishedServiceBySlug(slug);
    if (!service) return ApiResponse.error("Service not found.", 404);
    return ApiResponse.success(service);
  } catch (error) {
    console.error("GET /api/services/[slug] failed:", error);
    return ApiResponse.fatal("Service is temporarily unavailable.");
  }
}
