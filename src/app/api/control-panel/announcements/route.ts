import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/db/dbConnect";
import AnnouncementSettings from "@/models/announcementSettings.model";
import { ApiResponse } from "@/lib/apiResponse";
import { AnnouncementSettingsSchema } from "@/schemas/announcementSettings.schema";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getServerSession(authOptions))?.user) return ApiResponse.error("Unauthorized.", 401);
  try {
    await dbConnect();
    const settings = await AnnouncementSettings.findOne({ key: "site-announcements" }).lean();
    return ApiResponse.success(settings ?? { enabled: false, messages: [], speed: 35, direction: "left" });
  } catch (error) {
    console.error("GET /api/control-panel/announcements failed:", error);
    return ApiResponse.fatal("Failed to load announcement settings.");
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await getServerSession(authOptions))?.user) return ApiResponse.error("Unauthorized.", 401);
  try {
    const parsed = AnnouncementSettingsSchema.safeParse(await request.json());
    if (!parsed.success) return ApiResponse.error("Validation failed.", 422, z.treeifyError(parsed.error));
    await dbConnect();
    const settings = await AnnouncementSettings.findOneAndUpdate(
      { key: "site-announcements" },
      { $set: parsed.data, $setOnInsert: { key: "site-announcements" } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    revalidatePath("/", "layout");
    return ApiResponse.success(settings, "Announcement settings saved.");
  } catch (error) {
    console.error("PATCH /api/control-panel/announcements failed:", error);
    return ApiResponse.fatal("Failed to save announcement settings.");
  }
}
