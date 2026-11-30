import { hash } from "@node-rs/argon2";
import type { Express } from "express";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/server/app.js";
import type { AppConfig } from "../../src/server/config.js";
import { SightingProcessor, type SightingResult } from "../../src/server/photos/sightingProcessor.js";
import { defaultSettings } from "../../src/server/settings/settings.js";
import { SettingsStore } from "../../src/server/settings/settingsStore.js";
import { SightingJournal } from "../../src/server/photos/sightingJournal.js";
import { FakeMessenger, fixedDetector, makeJpeg, silentLogger, temporaryDir } from "./helpers.js";

const DEVICE_TOKEN = "t".repeat(40);
const PASSWORD = "correct horse battery staple";

let adminPasswordHash: string;
beforeAll(async () => {
  adminPasswordHash = await hash(PASSWORD);
});

describe("HTTP API", () => {
  let app: Express;
  let settings: SettingsStore;
  let messenger: FakeMessenger;
  let processed: Promise<SightingResult>[];
  let jpeg: Buffer;

  beforeEach(async () => {
    const config: AppConfig = {
      nodeEnv: "test",
      host: "127.0.0.1",
      port: 0,
      dataDir: await temporaryDir(),
      logLevel: "silent",
      deviceToken: DEVICE_TOKEN,
      adminPasswordHash,
      sessionSecret: "s".repeat(32),
      cookieSecure: false,
      trustProxy: false,
    };
    settings = new SettingsStore(config.dataDir);
    await settings.save({ ...defaultSettings, whatsappGroupId: "123-456@g.us" });
    messenger = new FakeMessenger();
    const journal = new SightingJournal(config.dataDir);
    const processor = new SightingProcessor({ detector: fixedDetector(0.9), messenger, settings, journal, logger: silentLogger });
    processed = [];
    const enqueue = processor.enqueue.bind(processor);
    processor.enqueue = (photos) => {
      const result = enqueue(photos);
      processed.push(result);
      return result;
    };
    app = createApp({ config, logger: silentLogger, settings, messenger, processor, journal });
    jpeg = await makeJpeg();
  });

  const signIn = async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ password: PASSWORD }).expect(204);
    return agent;
  };

  it("answers the health check", async () => {
    await request(app).get("/api/health").expect(200, { ok: true });
  });

  it("returns JSON 404 for unknown API routes", async () => {
    await request(app).get("/api/nope").expect(404, { error: "Not found" });
  });

  describe("POST /api/photos", () => {
    const upload = (token = DEVICE_TOKEN) => request(app).post("/api/photos").set("Authorization", `Bearer ${token}`);

    it("accepts a burst and posts the photo to WhatsApp", async () => {
      await upload().attach("photo", jpeg, "photo-1.jpg").attach("photo", jpeg, "photo-2.jpg").expect(202, { status: "accepted", photos: 2 });
      expect(await Promise.all(processed)).toEqual([{ status: "sent", birdScore: 0.9 }]);
      expect(messenger.sentImages).toHaveLength(1);
    });

    it.each([
      ["no header", undefined],
      ["a wrong token", "Bearer wrong"],
      ["a token prefix", `Bearer ${DEVICE_TOKEN.slice(0, 10)}`],
      ["a basic auth header", `Basic ${DEVICE_TOKEN}`],
      ["an empty bearer", "Bearer "],
    ])("rejects %s with 401", async (_name, header) => {
      const call = request(app).post("/api/photos");
      if (header) call.set("Authorization", header);
      await call.attach("photo", jpeg, "photo-1.jpg").expect(401);
      expect(processed).toHaveLength(0);
    });

    it("rejects an upload without photos", async () => {
      await upload().expect(400);
      await upload().field("photo", "text").expect(400);
    });

    it("rejects files that are not JPEG", async () => {
      await upload().attach("photo", Buffer.from("<?php system($_GET['c']); ?>"), "photo-1.jpg").expect(400, { error: "Every photo must be a JPEG image" });
      expect(processed).toHaveLength(0);
    });

    it("rejects more than 5 photos", async () => {
      let call = upload();
      for (let index = 0; index < 6; index++) call = call.attach("photo", jpeg, `photo-${index}.jpg`);
      await call.expect(400);
    });

    it("rejects a photo above 2 MB with 413", async () => {
      const huge = Buffer.concat([jpeg.subarray(0, 3), Buffer.alloc(2 * 1024 * 1024 + 1), Buffer.from([0xff, 0xd9])]);
      await upload().attach("photo", huge, "photo-1.jpg").expect(413);
    });

    it("rejects an unexpected field name", async () => {
      await upload().attach("image", jpeg, "photo-1.jpg").expect(400);
    });
  });

  describe("admin session", () => {
    it("reports signed out by default", async () => {
      await request(app).get("/api/auth/session").expect(200, { signedIn: false });
    });

    it("signs in, then out", async () => {
      const agent = await signIn();
      await agent.get("/api/auth/session").expect(200, { signedIn: true });
      await agent.post("/api/auth/logout").expect(204);
      await agent.get("/api/auth/session").expect(200, { signedIn: false });
    });

    it("sets a hardened session cookie", async () => {
      const response = await request(app).post("/api/auth/login").send({ password: PASSWORD }).expect(204);
      const cookie = String(response.headers["set-cookie"]);
      expect(cookie).toMatch(/httponly/i);
      expect(cookie).toMatch(/samesite=strict/i);
    });

    it.each([
      ["a wrong password", { password: "wrong" }],
      ["an empty password", { password: "" }],
      ["a missing password", {}],
      ["a non-string password", { password: { $ne: null } }],
      ["a huge password", { password: "x".repeat(5000) }],
    ])("refuses %s", async (_name, body) => {
      await request(app).post("/api/auth/login").send(body).expect(401);
    });

    it("rejects malformed JSON with 400", async () => {
      await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{oops").expect(400, { error: "Malformed JSON body" });
    });

    it("rejects a forged session cookie", async () => {
      const forged = Buffer.from(JSON.stringify({ admin: true })).toString("base64");
      await request(app).get("/api/admin/settings").set("Cookie", `chirp_session=${forged}`).expect(401);
    });

    it("rate limits password guessing", async () => {
      for (let attempt = 0; attempt < 10; attempt++) {
        await request(app).post("/api/auth/login").send({ password: "guess" }).expect(401);
      }
      await request(app).post("/api/auth/login").send({ password: PASSWORD }).expect(429);
    });
  });

  describe("admin settings", () => {
    it.each(["get /api/admin/settings", "put /api/admin/settings", "get /api/admin/whatsapp", "get /api/admin/whatsapp/groups", "post /api/admin/whatsapp/test"])(
      "requires sign-in for %s",
      async (route) => {
        const [method, path] = route.split(" ") as ["get" | "put" | "post", string];
        await request(app)[method](path).expect(401);
      },
    );

    it("reads and updates settings", async () => {
      const agent = await signIn();
      const current = (await agent.get("/api/admin/settings").expect(200)).body as typeof defaultSettings;
      const updated = { ...current, cooldownMinutes: 30 };
      await agent.put("/api/admin/settings").send(updated).expect(200, updated);
      expect(settings.get().cooldownMinutes).toBe(30);
    });

    it("refuses invalid settings and says which field is wrong", async () => {
      const agent = await signIn();
      const response = await agent.put("/api/admin/settings").send({ ...defaultSettings, minBirdScore: 7 }).expect(400);
      expect(response.body).toMatchObject({ issues: [{ field: "minBirdScore" }] });
      expect(settings.get().minBirdScore).toBe(defaultSettings.minBirdScore);
    });

    it("shows the WhatsApp QR code while waiting for a scan", async () => {
      messenger.current = { state: "waiting-for-scan", qr: "2@abc,def" };
      const agent = await signIn();
      const response = await agent.get("/api/admin/whatsapp").expect(200);
      expect(response.body).toMatchObject({ state: "waiting-for-scan" });
      expect((response.body as { qrImage: string }).qrImage).toMatch(/^data:image\/png;base64,/);
    });

    it("lists groups only when connected", async () => {
      const agent = await signIn();
      await agent.get("/api/admin/whatsapp/groups").expect(200, messenger.groups);
      messenger.current = { state: "disconnected" };
      await agent.get("/api/admin/whatsapp/groups").expect(409);
    });

    it("sends a test message to the chosen group", async () => {
      const agent = await signIn();
      await agent.post("/api/admin/whatsapp/test").expect(204);
      expect(messenger.sentTexts).toEqual([{ groupId: "123-456@g.us", text: expect.stringContaining("test message") as string }]);
      await settings.save({ ...settings.get(), messageLanguage: "fr" });
      await agent.post("/api/admin/whatsapp/test").expect(204);
      expect(messenger.sentTexts[1]?.text).toBe("Message de test chirp-shot : la mangeoire peut écrire dans ce groupe.");
      await settings.save({ ...settings.get(), whatsappGroupId: "" });
      await agent.post("/api/admin/whatsapp/test").expect(409);
    });
  });

  describe("feeder status and test mode", () => {
    it("says when the feeder was last heard from, without details for visitors", async () => {
      await request(app).get("/api/feeder/status").expect(200, { lastHeardAt: null, testModeUntil: null });
      await request(app).post("/api/photos").set("Authorization", `Bearer ${DEVICE_TOKEN}`).attach("photo", jpeg, "photo-1.jpg").expect(202);
      await Promise.all(processed);
      const visitor = (await request(app).get("/api/feeder/status").expect(200)).body as Record<string, unknown>;
      expect(visitor["lastHeardAt"]).toEqual(expect.any(String));
      expect(visitor).not.toHaveProperty("lastSighting");
      const agent = await signIn();
      const admin = (await agent.get("/api/feeder/status").expect(200)).body as { lastSighting: { result: { status: string } } };
      expect(admin.lastSighting.result.status).toBe("sent");
    });

    it("serves the last photo to the admin only", async () => {
      await request(app).get("/api/feeder/last-photo").expect(401);
      const agent = await signIn();
      await agent.get("/api/feeder/last-photo").expect(404);
      await request(app).post("/api/photos").set("Authorization", `Bearer ${DEVICE_TOKEN}`).attach("photo", jpeg, "photo-1.jpg").expect(202);
      await Promise.all(processed);
      const photo = await agent.get("/api/feeder/last-photo").expect(200).expect("Content-Type", "image/jpeg");
      expect(Buffer.from(photo.body as Buffer).equals(jpeg)).toBe(true);
    });

    it("starts and stops test mode without signing in", async () => {
      const started = (await request(app).post("/api/feeder/test-mode").expect(200)).body as { testModeUntil: string };
      expect(Date.parse(started.testModeUntil)).toBeGreaterThan(Date.now());
      expect(((await request(app).get("/api/feeder/status")).body as { testModeUntil: string }).testModeUntil).toBe(started.testModeUntil);
      await request(app).delete("/api/feeder/test-mode").expect(204);
      expect(((await request(app).get("/api/feeder/status")).body as { testModeUntil: null }).testModeUntil).toBeNull();
    });

    it("rate limits the test button", async () => {
      for (let attempt = 0; attempt < 3; attempt++) await request(app).post("/api/feeder/test-mode").expect(200);
      await request(app).post("/api/feeder/test-mode").expect(429);
    });
  });
});

describe("content security policy in production", () => {
  const productionApp = async (cookieSecure: boolean) => {
    const dataDir = await temporaryDir();
    const settings = new SettingsStore(dataDir);
    const messenger = new FakeMessenger();
    const journal = new SightingJournal(dataDir);
    const processor = new SightingProcessor({ detector: fixedDetector(0.9), messenger, settings, journal, logger: silentLogger });
    const config: AppConfig = {
      nodeEnv: "production",
      host: "127.0.0.1",
      port: 0,
      dataDir,
      logLevel: "silent",
      deviceToken: DEVICE_TOKEN,
      adminPasswordHash,
      sessionSecret: "s".repeat(32),
      cookieSecure,
      trustProxy: false,
    };
    return createApp({ config, logger: silentLogger, settings, messenger, processor, journal });
  };

  it("forces HTTPS for scripts and styles when the site runs over HTTPS", async () => {
    const response = await request(await productionApp(true)).get("/api/health");
    expect(response.headers["content-security-policy"]).toContain("upgrade-insecure-requests");
  });

  it("does not force HTTPS on a plain-HTTP LAN, or the page stays blank", async () => {
    const response = await request(await productionApp(false)).get("/api/health");
    expect(response.headers["content-security-policy"]).toContain("script-src 'self'");
    expect(response.headers["content-security-policy"]).not.toContain("upgrade-insecure-requests");
  });
});
