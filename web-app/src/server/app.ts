import cookieSession from "cookie-session";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import multer from "multer";
import type { Logger } from "pino";
import type { AppConfig } from "./config.js";
import type { SightingJournal } from "./photos/sightingJournal.js";
import type { SightingProcessor } from "./photos/sightingProcessor.js";
import { feederRoutes } from "./routes/feederRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { photoRoutes } from "./routes/photoRoutes.js";
import { settingsRoutes } from "./routes/settingsRoutes.js";
import type { SettingsStore } from "./settings/settingsStore.js";
import type { Messenger } from "./whatsapp/messenger.js";

export type AppDependencies = {
  config: AppConfig;
  logger: Logger;
  settings: SettingsStore;
  messenger: Messenger;
  processor: SightingProcessor;
  journal: SightingJournal;
};

/** Builds the Express app without listening, so tests can drive it with supertest. */
export function createApp({ config, logger, settings, messenger, processor, journal }: AppDependencies): express.Express {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);

  app.use(
    helmet({
      // Vite injects inline scripts in development; the production build has none.
      contentSecurityPolicy:
        config.nodeEnv === "production"
          ? {
              directives: {
                "img-src": ["'self'", "data:", "blob:"],
                "connect-src": ["'self'", "blob:", "data:"],
                // On a plain-HTTP LAN (COOKIE_SECURE=false) this rule would load every file over HTTPS and blank the page.
                "upgrade-insecure-requests": config.cookieSecure ? [] : null,
              },
            }
          : false,
    }),
  );
  app.use(
    cookieSession({
      name: "chirp_session",
      keys: [config.sessionSecret],
      httpOnly: true,
      sameSite: "strict",
      secure: config.cookieSecure,
      maxAge: 7 * 24 * 60 * 60_000,
    }),
  );
  app.use("/api", express.json({ limit: "20kb" }));

  app.get("/api/health", (_request, response) => {
    response.json({ ok: true });
  });
  app.use("/api/photos", photoRoutes(config.deviceToken, processor, logger));
  app.use("/api/auth", authRoutes(config.adminPasswordHash));
  app.use("/api/feeder", feederRoutes(processor, journal));
  app.use("/api/admin", settingsRoutes(settings, messenger));
  app.use("/api", (_request, response) => {
    response.status(404).json({ error: "Not found" });
  });

  const errorHandler: ErrorRequestHandler = (error: unknown, request, response, _next) => {
    if (error instanceof multer.MulterError) {
      response.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ error: error.message });
      return;
    }
    if (error instanceof SyntaxError && "body" in error) {
      response.status(400).json({ error: "Malformed JSON body" });
      return;
    }
    logger.error({ err: error, path: request.path }, "Request failed");
    response.status(500).json({ error: "Internal error" });
  };
  app.use(errorHandler);

  return app;
}
