import { rm } from "node:fs/promises";
import path from "node:path";
import makeWASocket, { Browsers, DisconnectReason, useMultiFileAuthState, type WASocket } from "baileys";
import type { Logger } from "pino";
import type { Messenger, WhatsAppGroup, WhatsAppStatus } from "./messenger.js";

const RECONNECT_DELAY_MS = 5_000;
// Baileys sets no limit on media uploads: one stalled upload would block the sighting queue for good.
const MEDIA_UPLOAD_TIMEOUT_MS = 60_000;

/**
 * WhatsApp linked device through Baileys (unofficial WhatsApp Web API).
 * The session lives in DATA_DIR/whatsapp-auth. If WhatsApp logs the device out,
 * the session is deleted and a new QR code is offered on the settings page.
 */
export class BaileysMessenger implements Messenger {
  private socket: WASocket | undefined;
  private current: WhatsAppStatus = { state: "connecting" };
  private readonly authDir: string;

  constructor(
    dataDir: string,
    private readonly logger: Logger,
  ) {
    this.authDir = path.join(dataDir, "whatsapp-auth");
  }

  status(): WhatsAppStatus {
    return this.current;
  }

  async start(): Promise<void> {
    const { state, saveCreds } = await useMultiFileAuthState(this.authDir);
    const socket = makeWASocket({
      auth: state,
      browser: Browsers.ubuntu("chirp-shot"),
      logger: this.logger.child({ module: "baileys" }, { level: "warn" }),
    });
    this.socket = socket;
    this.current = { state: "connecting" };

    socket.ev.on("creds.update", () => {
      saveCreds().catch((error: unknown) => { this.logger.error({ err: error }, "Could not save WhatsApp credentials"); });
    });

    socket.ev.on("connection.update", (update) => {
      if (update.qr) this.current = { state: "waiting-for-scan", qr: update.qr };
      if (update.connection === "open") {
        this.current = { state: "connected" };
        this.logger.info("WhatsApp connected");
      }
      if (update.connection === "close") {
        const statusCode = (update.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode;
        this.current = { state: "disconnected" };
        this.handleClose(statusCode === DisconnectReason.loggedOut);
      }
    });
  }

  private handleClose(loggedOut: boolean): void {
    this.logger.warn({ loggedOut }, "WhatsApp connection closed, reconnecting");
    const restart = async () => {
      // Logged out: the stored keys are useless, so start a fresh pairing with a new QR code.
      if (loggedOut) await rm(this.authDir, { recursive: true, force: true });
      await this.start();
    };
    setTimeout(() => {
      restart().catch((error: unknown) => { this.logger.error({ err: error }, "WhatsApp reconnection failed"); });
    }, RECONNECT_DELAY_MS);
  }

  private connectedSocket(): WASocket {
    if (!this.socket || this.current.state !== "connected") {
      throw new Error(`WhatsApp is not connected (state: ${this.current.state})`);
    }
    return this.socket;
  }

  async listGroups(): Promise<WhatsAppGroup[]> {
    const groups = await this.connectedSocket().groupFetchAllParticipating();
    return Object.values(groups)
      .map((group) => ({ id: group.id, name: group.subject }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async sendImage(groupId: string, jpeg: Buffer, caption: string): Promise<void> {
    await this.connectedSocket().sendMessage(groupId, { image: jpeg, caption }, { mediaUploadTimeoutMs: MEDIA_UPLOAD_TIMEOUT_MS });
  }

  async sendText(groupId: string, text: string): Promise<void> {
    await this.connectedSocket().sendMessage(groupId, { text });
  }
}
