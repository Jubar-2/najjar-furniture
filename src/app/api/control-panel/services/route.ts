import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/db/dbConnect";
import Service from "@/models/service.model";
import { ApiResponse } from "@/lib/apiResponse";
import { ServiceContentSchema } from "@/schemas/service.schema";
import { resolveServiceUploads } from "@/lib/serviceUploads";
import { deleteUploadedFileOnCloudinary } from "@/services/Cloudinary";

export const dynamic = "force-dynamic";

async function authorized() {
  return Boolean((await getServerSession(authOptions))?.user);
}

function revalidateServices() {
  revalidateTag("services", "max");
  revalidatePath("/services");
  revalidatePath("/sitemap.xml");
}

export async function GET(request: NextRequest) {
  if (!(await authorized())) return ApiResponse.error("Unauthorized.", 401);
  try {
    await dbConnect();
    const search = request.nextUrl.searchParams.get("search")?.trim();
    const status = request.nextUrl.searchParams.get("status");
    const filter: Record<string, unknown> = {};
    if (status && ["DRAFT", "PUBLISHED", "UNPUBLISHED"].includes(status)) {
      filter.status = status;
    }
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    const services = await Service.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return ApiResponse.success(JSON.parse(JSON.stringify(services)));
  } catch (error) {
    console.error("GET /api/control-panel/services failed:", error);
    return ApiResponse.fatal("Failed to load services.");
  }
}

export async function POST(request: NextRequest) {
  if (!(await authorized())) return ApiResponse.error("Unauthorized.", 401);
  let createdPublicIds: string[] = [];
  let committed = false;
  try {
    const formData = await request.formData();
    const contentField = formData.get("content");
    if (typeof contentField !== "string") {
      return ApiResponse.error("Service content is required.", 400);
    }
    const parsedJson: unknown = JSON.parse(contentField);
    const uploaded = await resolveServiceUploads(parsedJson, formData);
    createdPublicIds = uploaded.createdPublicIds;
    const parsed = ServiceContentSchema.safeParse(uploaded.content);
    if (!parsed.success) {
      await Promise.all(createdPublicIds.map((publicId) => deleteUploadedFileOnCloudinary(publicId)));
      createdPublicIds = [];
      return ApiResponse.error("Validation failed.", 422, z.treeifyError(parsed.error));
    }
    await dbConnect();
    const service = await Service.create(parsed.data);
    committed = true;
    revalidateServices();
    return ApiResponse.success(JSON.parse(JSON.stringify(service)), "Service created.", 201);
  } catch (error) {
    if (!committed) await Promise.all(createdPublicIds.map((publicId) => deleteUploadedFileOnCloudinary(publicId)));
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return ApiResponse.error("That service slug is already in use.", 409);
    }
    console.error("POST /api/control-panel/services failed:", error);
    return ApiResponse.fatal(error instanceof Error ? error.message : "Failed to create service.");
  }
}
