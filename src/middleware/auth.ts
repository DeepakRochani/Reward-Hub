import { Request, Response, NextFunction } from "express";
import { adminAuth } from "../lib/firebase-admin.ts";
import { getOrCreateUser } from "../db/users.ts";

export interface AuthRequest extends Request {
  user?: any; // The authenticated user object from PostgreSQL (with uid, role, etc.)
  firebaseUser?: any; // The raw decoded Firebase Token
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing authentication token." });
  }

  const token = authHeader.split("Bearer ")[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decodedToken;

    // Get device ID and referral code from custom headers if present (during registration/login)
    const deviceId = req.headers["x-device-id"] as string | undefined;
    const referredBy = req.headers["x-referral-code"] as string | undefined;

    // Synchronize or fetch user record from database
    const dbUser = await getOrCreateUser(
      decodedToken.uid,
      decodedToken.email || "",
      decodedToken.name || (decodedToken.email ? decodedToken.email.split("@")[0] : "User"),
      referredBy,
      deviceId
    );

    if (dbUser.isBanned) {
      return res.status(403).json({ error: "Access denied. Your account is banned." });
    }

    req.user = dbUser;
    next();
  } catch (error: any) {
    console.error("Error verifying Firebase ID token:", error);
    return res.status(401).json({ error: "Unauthorized: Invalid or expired token." });
  }
};

// Optional admin-only guard
export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, () => {
    if (!req.user || !["admin", "super_admin", "moderator"].includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: Admin privileges required." });
    }
    next();
  });
};

// Super Admin-only guard
export const requireSuperAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, () => {
    if (!req.user || req.user.role !== "super_admin") {
      return res.status(403).json({ error: "Forbidden: Super Admin privileges required." });
    }
    next();
  });
};
