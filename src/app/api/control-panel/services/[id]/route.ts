import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/db/dbConnect";
import Service from "@/models/service.model";
import { ApiResponse } from "@/lib/apiResponse";
import { ServiceContentSchema } from "@/schemas/service.schema";
import { collectServicePublicIds, resolveServiceUploads } from "@/lib/serviceUploads";
import { deleteUploadedFileOnCloudinary } from "@/services/Cloudinary";

export const dynamic = "force-dynamic";

async function authorized() {
  return Boolean((await getServerSession(authOptions))?.user);
}

function revalidateServices(slug?: string) {
  revalidateTag("services", "max");
  revalidatePath("/services");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/services/${slug}`);
}

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await authorized())) return ApiResponse.error("Unauthorized.", 401);
  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) return ApiResponse.error("Invalid service ID.", 400);
    await dbConnect();
    const service = await Service.findById(id).lean();
    if (!service) return ApiResponse.error("Service not found.", 404);
    return ApiResponse.success(JSON.parse(JSON.stringify(service)));
  } catch (error) {
    console.error("GET /api/control-panel/services/[id] failed:", error);
    return ApiResponse.fatal("Failed to load service.");
  }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await authorized())) return ApiResponse.error("Unauthorized.", 401);
  let createdPublicIds: string[] = [];
  let committed = false;
  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) return ApiResponse.error("Invalid service ID.", 400);
    await dbConnect();
    const formData = await request.formData();
    const contentField = formData.get("content");
    if (typeof contentField !== "string") return ApiResponse.error("Service content is required.", 400);
    const oldService = await Service.findById(id);
    if (!oldService) return ApiResponse.error("Service not found.", 404);
    const uploaded = await resolveServiceUploads(JSON.parse(contentField) as unknown, formData);
    createdPublicIds = uploaded.createdPublicIds;
    const parsed = ServiceContentSchema.safeParse(uploaded.content);
    if (!parsed.success) {
      await Promise.all(createdPublicIds.map((publicId) => deleteUploadedFileOnCloudinary(publicId)));
      createdPublicIds = [];
      return ApiResponse.error("Validation failed.", 422, z.treeifyError(parsed.error));
    }
    const oldIds = collectServicePublicIds(oldService.toObject());
    const saved = await Service.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    });
    if (!saved) {
      await Promise.all(createdPublicIds.map((publicId) => deleteUploadedFileOnCloudinary(publicId)));
      createdPublicIds = [];
      return ApiResponse.error("Service not found.", 404);
    }
    committed = true;
    const newIds = collectServicePublicIds(saved.toObject());
    await Promise.all(
      [...oldIds].filter((publicId) => !newIds.has(publicId)).map((publicId) => deleteUploadedFileOnCloudinary(publicId)),
    );
    revalidateServices(oldService.slug);
    if (saved.slug !== oldService.slug) revalidateServices(saved.slug);
    return ApiResponse.success(JSON.parse(JSON.stringify(saved)), "Service updated.");
  } catch (error) {
    if (!committed) await Promise.all(createdPublicIds.map((publicId) => deleteUploadedFileOnCloudinary(publicId)));
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return ApiResponse.error("That service slug is already in use.", 409);
    }
    console.error("PATCH /api/control-panel/services/[id] failed:", error);
    return ApiResponse.fatal(error instanceof Error ? error.message : "Failed to update service.");
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await authorized())) return ApiResponse.error("Unauthorized.", 401);
  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) return ApiResponse.error("Invalid service ID.", 400);
    await dbConnect();
    const service = await Service.findByIdAndDelete(id);
    if (!service) return ApiResponse.error("Service not found.", 404);
    const publicIds = collectServicePublicIds(service.toObject());
    await Promise.all([...publicIds].map((publicId) => deleteUploadedFileOnCloudinary(publicId)));
    revalidateServices(service.slug);
    return ApiResponse.success({ id }, "Service deleted.");
  } catch (error) {
    console.error("DELETE /api/control-panel/services/[id] failed:", error);
    return ApiResponse.fatal("Failed to delete service.");
  }
}
