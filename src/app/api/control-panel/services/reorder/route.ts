import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/db/dbConnect";
import Service from "@/models/service.model";
import { ApiResponse } from "@/lib/apiResponse";

const ReorderSchema = z.object({ ids: z.array(z.string().min(1)).max(500) });

export async function POST(request: NextRequest) {
  if (!(await getServerSession(authOptions))?.user) {
    return ApiResponse.error("Unauthorized.", 401);
  }
  try {
    const parsed = ReorderSchema.safeParse(await request.json());
    if (!parsed.success) return ApiResponse.error("Invalid service order.", 422, z.treeifyError(parsed.error));
    await dbConnect();
    await Service.bulkWrite(
      parsed.data.ids.map((id, displayOrder) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { displayOrder } },
        },
      })),
    );
    revalidateTag("services", "max");
    revalidatePath("/services");
    return ApiResponse.success(null, "Service order updated.");
  } catch (error) {
    console.error("POST /api/control-panel/services/reorder failed:", error);
    return ApiResponse.fatal("Failed to reorder services.");
  }
}
