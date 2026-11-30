import { verify } from "@node-rs/argon2";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { isAdmin } from "../auth/adminSession.js";

const loginBody = z.object({ password: z.string().min(1).max(1024) });

export function authRoutes(adminPasswordHash: string): Router {
  const router = Router();

  // Slows down password guessing: 10 attempts per 15 minutes per IP address.
  const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: "draft-8", legacyHeaders: false });

  router.get("/session", (request, response) => {
    response.json({ signedIn: isAdmin(request) });
  });

  router.post("/login", loginLimiter, async (request, response) => {
    const body = loginBody.safeParse(request.body);
    if (!body.success || !(await verify(adminPasswordHash, body.data.password))) {
      response.status(401).json({ error: "Wrong password" });
      return;
    }
    request.session = { admin: true };
    response.status(204).end();
  });

  router.post("/logout", (request, response) => {
    request.session = null;
    response.status(204).end();
  });

  return router;
}
