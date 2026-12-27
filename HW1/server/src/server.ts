import express from "express";
import mongoose from "mongoose";
import { Post } from "./models/post.js";
import { requireAuth } from "./require-auth.js";
import { signMediaUpload } from "./sign-media-upload.js";
import { createPost } from "./create-post.js";
const app = express();
const port = 3000;

app.get("/api/v2/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.get("/api/v2/posts", async (_req, res) => {
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  res.json({ posts });
});
app.get("/api/v2/auth/me", requireAuth, (_req, res) => {
  res.json({ uid: res.locals.uid });
});
app.post("/api/v2/media/sign", requireAuth, signMediaUpload);
app.post("/api/v2/posts", requireAuth, express.json({ limit: "16kb" }), createPost);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("Missing MONGODB_URI in server/.env");
}

await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
await Post.init();

console.log("MongoDB connected");
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
