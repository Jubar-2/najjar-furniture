import mongoose, { Schema } from "mongoose";

const AnnouncementMessageSchema = new Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 180 },
    href: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { _id: false },
);

const AnnouncementSettingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: "site-announcements" },
    enabled: { type: Boolean, default: false },
    messages: { type: [AnnouncementMessageSchema], default: [] },
    speed: { type: Number, min: 15, max: 100, default: 35 },
    direction: { type: String, enum: ["left", "right"], default: "left" },
  },
  { timestamps: true },
);

const AnnouncementSettings =
  mongoose.models.AnnouncementSettings ||
  mongoose.model("AnnouncementSettings", AnnouncementSettingsSchema);

export default AnnouncementSettings;
