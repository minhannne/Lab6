import { createHash, randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import type { RequestHandler } from "express";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  throw new Error("Missing Cloudinary configuration in server/.env");
}

const config = { cloudName, apiKey, apiSecret };
cloudinary.config({
  cloud_name: config.cloudName,
  api_key: config.apiKey,
  api_secret: config.apiSecret,
  secure: true,
});

export function uploadPrefix(uid: string) {
  const owner = createHash("sha256").update(uid).digest("hex");
  return `hw1/${owner}/`;
}

export const signMediaUpload: RequestHandler = (_req, res) => {
  const params = {
    timestamp: Math.floor(Date.now() / 1000),
    public_id: `${uploadPrefix(res.locals.uid)}${randomUUID()}`,
    overwrite: false,
    allowed_formats: "jpg,jpeg,png,webp,mp4,webm",
  };

  const signature = cloudinary.utils.api_sign_request(params, config.apiSecret);

  res.json({
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/auto/upload`,
    apiKey: config.apiKey,
    params,
    signature,
  });
};