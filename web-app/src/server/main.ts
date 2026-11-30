import { existsSync } from "node:fs";
import { pino } from "pino";
import ViteExpress from "vite-express";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { createBirdDetector, createTransformersObjectDetector } from "./detection/birdDetector.js";
import { SightingJournal } from "./photos/sightingJournal.js";
import { SightingProcessor } from "./photos/sightingProcessor.js";
import { SettingsStore } from "./settings/settingsStore.js";
import { BaileysMessenger } from "./whatsapp/baileysMessenger.js";

if (existsSync(".env")) process.loadEnvFile(".env");

const config = loadConfig(process.env);
const logger = pino({ level: config.logLevel });

const settings = new SettingsStore(config.dataDir);
await settings.load();

const objectDetector = createTransformersObjectDetector(config.dataDir);
// Load the model in the background: the first download takes a while and must not block startup.
objectDetector.warmUp().then(
  () => { logger.info("Bird detection model ready"); },
  (error: unknown) => { logger.error({ err: error }, "Could not load the bird detection model"); },
);

const messenger = new BaileysMessenger(config.dataDir, logger);
await messenger.start();

const journal = new SightingJournal(config.dataDir);
await journal.load();

const processor = new SightingProcessor({ detector: createBirdDetector(objectDetector.detectObjects), messenger, settings, journal, logger });
const app = createApp({ config, logger, settings, messenger, processor, journal });

const production = config.nodeEnv === "production";
ViteExpress.config({
  mode: production ? "production" : "development",
  ignorePaths: /^\/api(\/|$)/,
  // Production serves the built files from dist/ and does not need Vite installed.
  inlineViteConfig: production ? { base: "/", build: { outDir: "dist" } } : undefined,
});
const server = app.listen(config.port, config.host, () => {
  logger.info(`chirp-shot listening on http://${config.host === "0.0.0.0" ? "localhost" : config.host}:${config.port}`);
});
await ViteExpress.bind(app, server);
