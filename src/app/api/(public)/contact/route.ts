import { NextResponse } from "next/server";
import { ApiResponse } from "@/lib/apiResponse";
import { getContactSectionFresh } from "@/lib/contactSettings.server";

export const dynamic = "force-dynamic";

const noStoreHeaders = {
  "Cache-Control": "private, no-store, no-cache, max-age=0, must-revalidate",
};

// GET /api/contact
// Always reads the canonical contact settings and prevents intermediary caching.
export async function GET() {
  try {
    const content = await getContactSectionFresh();
    return ApiResponse.success({ content }, "Request successful", 200, {
      headers: noStoreHeaders,
    });
  } catch (error) {
    console.error("GET /contact failed:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
