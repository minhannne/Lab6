import type { RequestHandler } from "express";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = process.env.FIREBASE_PROJECT_ID;

if (!projectId) {
  throw new Error("Missing FIREBASE_PROJECT_ID in server/.env");
}

const firebaseAuth = getAuth(initializeApp({ projectId }));

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = req.get("Authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];

  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const decoded = await firebaseAuth.verifyIdToken(token);
    res.locals.uid = decoded.uid;
  } catch {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
};