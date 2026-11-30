import { Router } from "express";
import QRCode from "qrcode";
import { requireAdmin } from "../auth/adminSession.js";
import { GROUP_MESSAGES } from "../../shared/groupMessages.js";
import { settingsSchema } from "../settings/settings.js";
import type { SettingsStore } from "../settings/settingsStore.js";
import type { Messenger } from "../whatsapp/messenger.js";

export function settingsRoutes(store: SettingsStore, messenger: Messenger): Router {
  const router = Router();
  router.use(requireAdmin);

  router.get("/settings", (_request, response) => {
    response.json(store.get());
  });

  router.put("/settings", async (request, response) => {
    const parsed = settingsSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Invalid settings", issues: parsed.error.issues.map(({ path, message }) => ({ field: path.join("."), message })) });
      return;
    }
    response.json(await store.save(parsed.data));
  });

  router.get("/whatsapp", async (_request, response) => {
    const { state, qr } = messenger.status();
    response.json({ state, qrImage: qr ? await QRCode.toDataURL(qr, { margin: 1, width: 320 }) : null });
  });

  router.get("/whatsapp/groups", async (_request, response) => {
    if (messenger.status().state !== "connected") {
      response.status(409).json({ error: "Link WhatsApp first" });
      return;
    }
    response.json(await messenger.listGroups());
  });

  router.post("/whatsapp/test", async (_request, response) => {
    const { whatsappGroupId, messageLanguage } = store.get();
    if (!whatsappGroupId || messenger.status().state !== "connected") {
      response.status(409).json({ error: "Link WhatsApp and pick a group first" });
      return;
    }
    await messenger.sendText(whatsappGroupId, GROUP_MESSAGES[messageLanguage].testText);
    response.status(204).end();
  });

  return router;
}
