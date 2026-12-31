import { Router } from "express";
import { v2 as cloudinary } from "cloudinary";
import { verifyFirebaseToken } from "../middleware/auth";

const router = Router();

router.post("/sign-cloudinary", verifyFirebaseToken, (_req, res) => {
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

  if (!apiSecret || !apiKey || !cloudName) {
    res.status(500).json({ error: "Thiếu cấu hình Cloudinary trên server." });
    return;
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "evidence-feed";
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, apiSecret);
  res.json({ signature, timestamp, folder, apiKey, cloudName, ttl: 3600 });
});

export default router;