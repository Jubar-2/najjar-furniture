import { deleteUploadedFileOnCloudinary, uploadOnCloudinary } from "@/services/Cloudinary";

const UPLOAD_TOKEN = /^__SERVICE_UPLOAD_(URL|ID)__:(.+)$/;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

export async function resolveServiceUploads(content: unknown, formData: FormData) {
  const uploaded = new Map<string, { url: string; publicId: string }>();
  const createdPublicIds: string[] = [];

  async function upload(key: string) {
    const existing = uploaded.get(key);
    if (existing) return existing;

    const file = formData.get(key);
    if (!(file instanceof File) || file.size === 0) {
      throw new Error(`The image upload for ${key} is missing.`);
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Each service image must be 12 MB or smaller.");
    }
    const result = await uploadOnCloudinary(file);
    if (!result?.secure_url || !result.public_id) {
      throw new Error("An image could not be uploaded.");
    }

    const image = { url: result.secure_url, publicId: result.public_id };
    uploaded.set(key, image);
    createdPublicIds.push(image.publicId);
    return image;
  }

  async function visit(value: unknown): Promise<unknown> {
    if (typeof value === "string") {
      const match = value.match(UPLOAD_TOKEN);
      if (!match) return value;
      const image = await upload(match[2]);
      return match[1] === "URL" ? image.url : image.publicId;
    }
    if (Array.isArray(value)) {
      return Promise.all(value.map(visit));
    }
    if (value && typeof value === "object") {
      const entries = await Promise.all(
        Object.entries(value).map(async ([key, entry]) => [key, await visit(entry)] as const),
      );
      return Object.fromEntries(entries);
    }
    return value;
  }

  try {
    return {
      content: await visit(content),
      createdPublicIds,
    };
  } catch (error) {
    await Promise.all(createdPublicIds.map((publicId) => deleteUploadedFileOnCloudinary(publicId)));
    throw error;
  }
}

export function collectServicePublicIds(value: unknown): Set<string> {
  const ids = new Set<string>();
  function visit(node: unknown) {
    if (Array.isArray(node)) {
      node.forEach(visit);
    } else if (node && typeof node === "object") {
      for (const [key, child] of Object.entries(node)) {
        if (key.toLowerCase().includes("publicid") && typeof child === "string" && child) {
          ids.add(child);
        }
        visit(child);
      }
    }
  }
  visit(value);
  return ids;
}
