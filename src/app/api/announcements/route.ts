import dbConnect from "@/db/dbConnect";
import AnnouncementSettings from "@/models/announcementSettings.model";
import { ApiResponse } from "@/lib/apiResponse";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();
    const settings = await AnnouncementSettings.findOne({ key: "site-announcements" }).lean();
    return ApiResponse.success({
      enabled: Boolean(settings?.enabled && settings.messages?.length),
      messages: settings?.enabled ? settings.messages : [],
      speed: settings?.speed ?? 35,
      direction: settings?.direction ?? "left",
    });
  } catch (error) {
    console.error("GET /api/announcements failed:", error);
    return ApiResponse.fatal("Failed to load announcements.");
  }
}
