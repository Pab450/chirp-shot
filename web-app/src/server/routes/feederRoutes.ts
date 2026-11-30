import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { isAdmin, requireAdmin } from "../auth/adminSession.js";
import type { SightingJournal } from "../photos/sightingJournal.js";
import type { SightingProcessor } from "../photos/sightingProcessor.js";

/**
 * Feeder status and test mode.
 * The status and the test button are public on purpose: the person who owns the feeder follows the
 * setup guide without an admin password. Test mode only changes how photos coming from the feeder
 * itself are filtered, for 10 minutes, so a stranger can do little with it. The photo stays admin-only.
 */
export function feederRoutes(processor: SightingProcessor, journal: SightingJournal): Router {
  const router = Router();
  const testModeLimiter = rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: "draft-8", legacyHeaders: false });

  router.get("/status", (request, response) => {
    const last = journal.latest();
    response.json({
      lastHeardAt: last?.receivedAt ?? null,
      testModeUntil: processor.testModeUntil()?.toISOString() ?? null,
      // Details of the last burst only for the admin: they reveal when the garden is visited.
      lastSighting: isAdmin(request) ? last : undefined,
    });
  });

  router.post("/test-mode", testModeLimiter, (_request, response) => {
    response.json({ testModeUntil: processor.startTestMode().toISOString() });
  });

  router.delete("/test-mode", testModeLimiter, (_request, response) => {
    processor.stopTestMode();
    response.status(204).end();
  });

  router.get("/last-photo", requireAdmin, async (_request, response) => {
    const photo = await journal.latestPhoto();
    if (!photo) {
      response.status(404).json({ error: "No photo received yet" });
      return;
    }
    response.type("image/jpeg").set("Cache-Control", "no-store").send(photo);
  });

  return router;
}
