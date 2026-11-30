import { createHash, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** Accepts only requests carrying "Authorization: Bearer <DEVICE_TOKEN>". */
export function requireDeviceToken(deviceToken: string): RequestHandler {
  const expected = sha256(deviceToken);
  return (request, response, next) => {
    const header = request.get("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
    // Hashing first gives equal lengths, so the comparison time leaks nothing about the token.
    if (token && timingSafeEqual(sha256(token), expected)) {
      next();
      return;
    }
    response.status(401).json({ error: "Invalid or missing device token" });
  };
}
