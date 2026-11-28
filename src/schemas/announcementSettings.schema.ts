import { z } from "zod";

const messageSchema = z.object({
  id: z.string().min(1).max(80),
  text: z.string().trim().min(1, "Announcement text is required.").max(180),
  href: z.string().trim().max(500).default("").refine(
    (value) => !value || (value.startsWith("/") && !value.startsWith("//")) || z.url().safeParse(value).success,
    "Use a site path or a valid http(s) URL.",
  ).refine((value) => {
    if (!value || value.startsWith("/")) return true;
    const parsed = z.url().safeParse(value);
    return parsed.success && (parsed.data.startsWith("https://") || parsed.data.startsWith("http://"));
  }, "Links must use http or https."),
});

export const AnnouncementSettingsSchema = z.object({
  enabled: z.boolean().default(false),
  messages: z.array(messageSchema).max(12, "Use up to 12 announcements.").default([]),
  speed: z.number().int().min(15).max(100).default(35),
  direction: z.enum(["left", "right"]).default("left"),
});

export type AnnouncementSettingsInput = z.infer<typeof AnnouncementSettingsSchema>;
