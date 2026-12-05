import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";

export const requireSession: RequestHandler = async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("Origin") !== process.env.FRONTEND_URL) {
    res.status(403).json({ error: "Request origin is not allowed." });
    return;
  }

  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
    query: { disableRefresh: true },
  });
  const actor = session?.user;
  if (!actor || (actor.role !== "admin" && actor.role !== "teacher" && actor.role !== "student")) {
    res.status(401).json({ error: "Sign in to continue." });
    return;
  }
  req.user = { id: actor.id, role: actor.role };
  next();
};

export const requireStaff: RequestHandler = (req, res, next) => {
  if (req.user?.role !== "admin" && req.user?.role !== "teacher") {
    res.status(403).json({ error: "This action is restricted to teachers and administrators." });
    return;
  }
  next();
};
