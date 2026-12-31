import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Router } from "express";
import { verifyFirebaseToken } from "../middleware/auth";

interface Post {
  _id: string;
  username: string;
  mediaUrl: string;
  caption: string;
  createdAt: string;
}

interface StoredPost {
  authorId: string;
  post: Post;
}

const router = Router();
const dataPath = resolve(process.cwd(), "evidence-posts.json");

function readPosts(): StoredPost[] {
  try {
    return JSON.parse(readFileSync(dataPath, "utf8")) as StoredPost[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

router.use("/posts", verifyFirebaseToken);

router.get("/posts", (_req, res) => {
  try {
    res.json(readPosts().map(({ post }) => post));
  } catch {
    res.status(500).json({ error: "Không đọc được bảng tin." });
  }
});

router.post("/posts", (req, res) => {
  const { mediaUrl, caption } = req.body ?? {};
  const text = typeof caption === "string" ? caption.trim() : "";
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const url = typeof mediaUrl === "string" ? URL.parse(mediaUrl) : null;
  if (
    !text || text.length > 500 || !cloudName ||
    url?.origin !== "https://res.cloudinary.com" ||
    !url.pathname.startsWith("/" + cloudName + "/image/upload/")
  ) {
    res.status(400).json({ error: "Ảnh hoặc chú thích không hợp lệ." });
    return;
  }

  const { uid, name, email } = res.locals.firebaseUser as {
    uid: string;
    name?: string;
    email?: string;
  };

  try {
    const posts = readPosts();
    const existing = posts.find(
      (entry) => entry.authorId === uid && entry.post.mediaUrl === url.href,
    );
    if (existing) {
      res.json(existing.post);
      return;
    }

    const post: Post = {
      _id: randomUUID(),
      username: name || email?.split("@")[0] || "Người đăng",
      mediaUrl: url.href,
      caption: text,
      createdAt: new Date().toISOString(),
    };
    const tempPath = dataPath + ".tmp";
    writeFileSync(tempPath, JSON.stringify([{ authorId: uid, post }, ...posts]), "utf8");
    renameSync(tempPath, dataPath);
    res.status(201).json(post);
  } catch {
    res.status(500).json({ error: "Không lưu được bài đăng." });
  }
});

export default router;
