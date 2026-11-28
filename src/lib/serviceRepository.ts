import dbConnect from "@/db/dbConnect";
import Service from "@/models/service.model";
import type { ServiceContent, ServiceRecord } from "@/schemas/service.schema";

function serializeService(service: unknown): ServiceRecord {
  return JSON.parse(JSON.stringify(service)) as ServiceRecord;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getPublishedServices(options?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  await dbConnect();
  const requestedPage = Number(options?.page ?? 1);
  const requestedLimit = Number(options?.limit ?? 9);
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.floor(requestedPage)) : 1;
  const limit = Number.isFinite(requestedLimit) ? Math.min(50, Math.max(1, Math.floor(requestedLimit))) : 9;
  const search = options?.search?.trim();
  const filter = {
    status: "PUBLISHED" as ServiceContent["status"],
    ...(search
      ? { title: { $regex: escapeRegex(search), $options: "i" as const } }
      : {}),
  };

  const [documents, total] = await Promise.all([
    Service.find(filter)
      .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Service.countDocuments(filter),
  ]);

  return {
    services: documents.map(serializeService),
    pagination: { page, limit, total, pageCount: Math.ceil(total / limit) },
  };
}

export async function getServiceBySlug(slug: string, includeUnpublished = false) {
  await dbConnect();
  const service = await Service.findOne({
    slug: slug.trim().toLowerCase(),
    ...(includeUnpublished ? {} : { status: "PUBLISHED" }),
  }).lean();
  return service ? serializeService(service) : null;
}

export const getPublishedServiceBySlug = (slug: string) => getServiceBySlug(slug);

export async function getPublishedServiceTitles() {
  await dbConnect();
  const services = await Service.find({ status: "PUBLISHED" })
    .select("title")
    .sort({ displayOrder: 1, title: 1 })
    .lean();
  return services.map((service) => service.title);
}

export async function getRelatedServices(currentSlug: string, limit = 3) {
  await dbConnect();
  const services = await Service.find({
    status: "PUBLISHED",
    slug: { $ne: currentSlug },
  })
    .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
    .limit(Math.min(3, Math.max(0, limit)))
    .lean();
  return services.map(serializeService);
}
