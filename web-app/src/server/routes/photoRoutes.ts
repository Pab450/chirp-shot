import { Router } from "express";
import multer from "multer";
import type { Logger } from "pino";
import { requireDeviceToken } from "../auth/deviceAuth.js";
import { looksLikeJpeg } from "../photos/jpeg.js";
import type { SightingProcessor } from "../photos/sightingProcessor.js";

export const MAX_PHOTOS_PER_UPLOAD = 5;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export function photoRoutes(deviceToken: string, processor: SightingProcessor, logger: Logger): Router {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { files: MAX_PHOTOS_PER_UPLOAD, fileSize: MAX_PHOTO_BYTES, fields: 0, parts: MAX_PHOTOS_PER_UPLOAD },
  });

  // Token check comes first, so strangers cannot make the server buffer uploads.
  router.post("/", requireDeviceToken(deviceToken), upload.array("photo", MAX_PHOTOS_PER_UPLOAD), (request, response) => {
    const files = Array.isArray(request.files) ? request.files : [];
    if (files.length === 0) {
      response.status(400).json({ error: 'Send 1 to 5 JPEG files in the "photo" field' });
      return;
    }
    const photos = files.map((file) => file.buffer);
    if (!photos.every(looksLikeJpeg)) {
      response.status(400).json({ error: "Every photo must be a JPEG image" });
      return;
    }
    // Answer at once: the camera runs on battery and must go back to sleep quickly.
    processor.enqueue(photos).catch((error: unknown) => { logger.error({ err: error }, "Unexpected sighting error"); });
    response.status(202).json({ status: "accepted", photos: photos.length });
  });

  return router;
}
