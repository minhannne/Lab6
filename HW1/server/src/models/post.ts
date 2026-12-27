import { model, Schema } from "mongoose";

const postSchema = new Schema(
  {
    authorUid: { type: String, required: true },
    mediaUrl: { type: String, required: true },
    mediaType: { type: String, enum: ["image", "video"] },
mediaPublicId: { type: String, unique: true, sparse: true },
    caption: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

postSchema.index({ createdAt: -1 });

export const Post = model("Post", postSchema);