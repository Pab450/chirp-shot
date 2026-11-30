import type { Request, RequestHandler } from "express";

export function isAdmin(request: Request): boolean {
  return request.session?.["admin"] === true;
}

export const requireAdmin: RequestHandler = (request, response, next) => {
  if (isAdmin(request)) {
    next();
    return;
  }
  response.status(401).json({ error: "Sign in required" });
};
