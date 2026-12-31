import type { Request, Response, NextFunction } from "express";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

if (getApps().length === 0) {
  const keyPath = resolve(process.cwd(), "serviceAccountKey.json");
  const serviceAccount = JSON.parse(readFileSync(keyPath, "utf8"));
  initializeApp({ credential: cert(serviceAccount) });
}

export async function verifyFirebaseToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Thiếu token đăng nhập." });
    return;
  }

  try {
    res.locals.firebaseUser = await getAuth().verifyIdToken(authorization.slice("Bearer ".length));
    next();
  } catch {
    res.status(401).json({ error: "Token không hợp lệ hoặc đã hết hạn." });
  }
}