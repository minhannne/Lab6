import type { RequestHandler } from "express";
import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { Post } from "./models/post.js";
import { pusher } from "./pusher.js";
import { uploadPrefix } from "./sign-media-upload.js";

const postInput = z.object({
  caption: z.string().trim().max(500),
  publicId: z.string().min(1).max(200),
  mediaType: z.enum(["image", "video"]),
});

const assetSchema = z.object({
  secure_url: z.string().url(),
  bytes: z.number().positive().max(20 * 1024 * 1024),
  format: z.enum(["jpg", "jpeg", "png", "webp", "mp4", "webm"]),
});

export const createPost: RequestHandler = async (req, res) => {
  const input = postInput.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: "Dữ liệu bài đăng không hợp lệ." });
    return;
  }

  const uid: string = res.locals.uid;
  const { caption, publicId, mediaType } = input.data;

  if (!publicId.startsWith(uploadPrefix(uid))) {
    res.status(403).json({ error: "File không thuộc tài khoản này." });
    return;
  }

  const asset = await cloudinary.api
    .resource(publicId, { resource_type: mediaType, type: "upload" })
    .catch(() => null);

  const media = assetSchema.safeParse(asset);
  if (!media.success) {
    res.status(422).json({ error: "Không xác nhận được file trên Cloudinary." });
    return;
  }

  const now = new Date();
  const result = await Post.findOneAndUpdate(
    { mediaPublicId: publicId },
    {
      $setOnInsert: {
        authorUid: uid,
        caption,
        mediaType,
        mediaUrl: media.data.secure_url,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true, new: true, runValidators: true, timestamps: false, includeResultMetadata: true },
  );

  const post = result.value;
  if (!post) {
    throw new Error("Post upsert did not return a document.");
  }

  if (result.lastErrorObject?.upserted) {
    try {
      await pusher.trigger("hw1-feed", "post-created", {
        _id: post.id,
        caption: post.caption,
        mediaUrl: post.mediaUrl,
        mediaType: post.mediaType,
        createdAt: post.createdAt,
      });
    } catch (error) {
      console.error("Could not publish post-created to Pusher:", error instanceof Error ? error.message : "Unknown error");
    }
  }

  res.json({ post });
};