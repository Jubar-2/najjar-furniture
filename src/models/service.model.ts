import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ServiceContent } from "@/schemas/service.schema";

export interface IService extends Document, Omit<ServiceContent, "status"> {
  status: ServiceContent["status"];
  createdAt: Date;
  updatedAt: Date;
}

const imageSchema = new Schema(
  {
    src: { type: String, default: "" },
    publicId: { type: String, default: "" },
    alt: { type: String, default: "" },
    caption: { type: String, default: "" },
  },
  { _id: false },
);

const contentSectionSchema = new Schema(
  {
    id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
    heading: { type: String, default: "" },
    body: { type: String, default: "" },
    image: { type: imageSchema, default: undefined },
    imagePosition: { type: String, enum: ["left", "right"], default: "right" },
    layout: { type: String, enum: ["split", "stacked", "text"], default: "split" },
    bullets: { type: [String], default: [] },
  },
  { _id: false },
);

const contentItemSchema = new Schema(
  {
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    iconName: { type: String, default: "" },
    image: { type: imageSchema, default: undefined },
  },
  { _id: false },
);

const faqSchema = new Schema(
  {
    question: { type: String, default: "" },
    answer: { type: String, default: "" },
  },
  { _id: false },
);

const serviceSchema = new Schema<IService>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    shortDescription: { type: String, default: "", maxlength: 500 },
    mainDescription: { type: String, default: "" },
    badge: { type: String, default: "", maxlength: 100 },
    heroHeading: { type: String, default: "", maxlength: 180 },
    heroIntro: { type: String, default: "" },
    heroCtaText: { type: String, default: "Get a Quote", maxlength: 80 },
    image: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    imageAlt: { type: String, default: "", maxlength: 250 },
    heroImage: { type: String, default: "" },
    heroImagePublicId: { type: String, default: "" },
    supportingImages: { type: [imageSchema], default: [] },
    status: { type: String, enum: ["DRAFT", "PUBLISHED", "UNPUBLISHED"], default: "DRAFT", index: true },
    displayOrder: { type: Number, min: 0, default: 0, index: true },
    featured: { type: Boolean, default: false, index: true },
    editorial: {
      overviewHeading: { type: String, default: "" },
      overviewParagraphs: { type: [String], default: [] },
      sections: { type: [contentSectionSchema], default: [] },
      highlightsHeading: { type: String, default: "" },
      highlights: { type: [String], default: [] },
      benefitsHeading: { type: String, default: "Benefits" },
      benefits: { type: [contentItemSchema], default: [] },
      featuresHeading: { type: String, default: "Features" },
      features: { type: [contentItemSchema], default: [] },
      customSections: { type: [contentSectionSchema], default: [] },
      sectionOrder: { type: [String], default: ["overview", "sections", "highlights", "benefits", "features", "faqs"] },
    },
    faqs: { type: [faqSchema], default: [] },
    seo: {
      title: { type: String, default: "", maxlength: 255 },
      description: { type: String, default: "", maxlength: 1000 },
      keywords: { type: [String], default: [] },
      canonicalUrl: { type: String, default: "" },
      ogTitle: { type: String, default: "", maxlength: 255 },
      ogDescription: { type: String, default: "", maxlength: 1000 },
      ogImage: { type: String, default: "" },
      ogImagePublicId: { type: String, default: "" },
    },
  },
  { timestamps: true, minimize: false },
);

serviceSchema.index({ slug: 1 }, { unique: true });
serviceSchema.index({ status: 1, displayOrder: 1, createdAt: -1 });

const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", serviceSchema);

export default Service;
