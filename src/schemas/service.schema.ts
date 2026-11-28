import { z } from "zod";

const imageSchema = z.object({
  src: z.string().trim().default(""),
  publicId: z.string().trim().default(""),
  alt: z.string().trim().default(""),
  caption: z.string().trim().default(""),
});

const iconNames = [
  "hammer", "ruler", "sparkles", "shield", "leaf", "palette", "layers",
  "truck", "clock", "award", "heart",
] as const;

const serviceSectionSchema = z.object({
  id: z.string().trim().default(() => crypto.randomUUID()),
  heading: z.string().trim().default(""),
  body: z.string().default(""),
  image: imageSchema.optional(),
  imagePosition: z.enum(["left", "right"]).default("right"),
  layout: z.enum(["split", "stacked", "text"]).default("split"),
  bullets: z.array(z.string().trim()).default([]),
});

const benefitSchema = z.object({
  title: z.string().trim().default(""),
  description: z.string().trim().default(""),
  iconName: z.enum(iconNames).optional(),
  image: imageSchema.optional(),
});

const faqSchema = z.object({
  question: z.string().trim().default(""),
  answer: z.string().default(""),
});

export const ServiceContentSchema = z.object({
  title: z.string().trim().min(1, "Service title is required.").max(160),
  slug: z.string().trim().min(1, "Service slug is required.").max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens for the slug."),
  shortDescription: z.string().trim().max(500).default(""),
  mainDescription: z.string().default(""),
  badge: z.string().trim().max(100).default(""),
  heroHeading: z.string().trim().max(180).default(""),
  heroIntro: z.string().default(""),
  heroCtaText: z.string().trim().max(80).default("Get a Quote"),
  image: z.string().trim().default(""),
  imagePublicId: z.string().trim().default(""),
  imageAlt: z.string().trim().max(250).default(""),
  heroImage: z.string().trim().default(""),
  heroImagePublicId: z.string().trim().default(""),
  supportingImages: z.array(imageSchema).max(12).default([]),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).default("DRAFT"),
  displayOrder: z.number().int().min(0).default(0),
  featured: z.boolean().default(false),
  editorial: z.object({
    overviewHeading: z.string().trim().default(""),
    overviewParagraphs: z.array(z.string()).default([]),
    sections: z.array(serviceSectionSchema).default([]),
    highlightsHeading: z.string().trim().default(""),
    highlights: z.array(z.string().trim()).default([]),
    benefitsHeading: z.string().trim().default("Benefits"),
    benefits: z.array(benefitSchema).default([]),
    featuresHeading: z.string().trim().default("Features"),
    features: z.array(benefitSchema).default([]),
    customSections: z.array(serviceSectionSchema).default([]),
    sectionOrder: z.array(z.string()).default(["overview", "sections", "highlights", "benefits", "features", "faqs"]),
  }).default({
    overviewHeading: "",
    overviewParagraphs: [],
    sections: [],
    highlightsHeading: "",
    highlights: [],
    benefitsHeading: "Benefits",
    benefits: [],
    featuresHeading: "Features",
    features: [],
    customSections: [],
    sectionOrder: ["overview", "sections", "highlights", "benefits", "features", "faqs"],
  }),
  faqs: z.array(faqSchema).default([]),
  seo: z.object({
    title: z.string().trim().max(255).default(""),
    description: z.string().trim().max(1000).default(""),
    keywords: z.array(z.string().trim()).default([]),
    canonicalUrl: z.string().trim().default("").refine((value) => !value || z.url().safeParse(value).success, "Enter a valid canonical URL."),
    ogTitle: z.string().trim().max(255).default(""),
    ogDescription: z.string().trim().max(1000).default(""),
    ogImage: z.string().trim().default(""),
    ogImagePublicId: z.string().trim().default(""),
  }).default({
    title: "",
    description: "",
    keywords: [],
    canonicalUrl: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    ogImagePublicId: "",
  }),
}).superRefine((service, ctx) => {
  if (service.status === "PUBLISHED") {
    if (!service.shortDescription) {
      ctx.addIssue({ code: "custom", path: ["shortDescription"], message: "A short description is required to publish." });
    }
    if (!service.image) {
      ctx.addIssue({ code: "custom", path: ["image"], message: "A featured image is required to publish." });
    }
  }
});

export type ServiceContent = z.infer<typeof ServiceContentSchema>;
export type ServiceSection = ServiceContent["editorial"]["sections"][number];
export type ServiceBenefit = ServiceContent["editorial"]["benefits"][number];
export type ServiceFaq = ServiceContent["faqs"][number];
export type ServiceRecord = ServiceContent & {
  _id: string;
  createdAt: string;
  updatedAt: string;
};

export const ServiceStatusSchema = z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]);
