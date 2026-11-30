import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { silentLogger, temporaryDir } from "./helpers.js";

type Listener = (update: unknown) => void;

// A stand-in for the Baileys socket: records what is sent and lets the test fire connection events.
class FakeSocket {
  listeners = new Map<string, Listener>();
  sent: { jid: string; content: unknown; options: unknown }[] = [];
  ev = {
    on: (event: string, listener: Listener) => {
      this.listeners.set(event, listener);
    },
  };
  emit(event: string, update: unknown) {
    this.listeners.get(event)?.(update);
  }
  sendMessage(jid: string, content: unknown, options: unknown) {
    this.sent.push({ jid, content, options });
    return Promise.resolve(undefined);
  }
}

const sockets: FakeSocket[] = [];

vi.mock("baileys", () => ({
  default: () => {
    const socket = new FakeSocket();
    sockets.push(socket);
    return socket;
  },
  Browsers: { ubuntu: (name: string) => ["Ubuntu", name, "1"] },
  DisconnectReason: { loggedOut: 401 },
  useMultiFileAuthState: () => Promise.resolve({ state: {}, saveCreds: () => Promise.resolve() }),
}));

const { BaileysMessenger } = await import("../../src/server/whatsapp/baileysMessenger.js");

beforeEach(() => {
  sockets.length = 0;
});

afterEach(() => {
  vi.useRealTimers();
});

const lastSocket = () => {
  const socket = sockets.at(-1);
  if (!socket) throw new Error("no socket created");
  return socket;
};

describe("BaileysMessenger", () => {
  it("bounds the photo upload in time, so one stalled upload cannot block every later bird", async () => {
    const messenger = new BaileysMessenger(await temporaryDir(), silentLogger);
    await messenger.start();
    lastSocket().emit("connection.update", { connection: "open" });

    await messenger.sendImage("123-456@g.us", Buffer.from("jpeg"), "Bird at 10:42");

    expect(lastSocket().sent).toHaveLength(1);
    expect(lastSocket().sent[0]?.options).toMatchObject({ mediaUploadTimeoutMs: expect.any(Number) as number });
  });

  it("refuses to send while WhatsApp is not linked", async () => {
    const messenger = new BaileysMessenger(await temporaryDir(), silentLogger);
    await messenger.start();
    lastSocket().emit("connection.update", { qr: "QR-PAYLOAD" });

    expect(messenger.status()).toEqual({ state: "waiting-for-scan", qr: "QR-PAYLOAD" });
    await expect(messenger.sendText("123-456@g.us", "hello")).rejects.toThrow(/not connected/);
  });

  it("reconnects after a dropped connection and keeps the session", async () => {
    vi.useFakeTimers();
    const dataDir = await temporaryDir();
    await mkdir(path.join(dataDir, "whatsapp-auth"));
    const messenger = new BaileysMessenger(dataDir, silentLogger);
    await messenger.start();

    lastSocket().emit("connection.update", { connection: "close", lastDisconnect: { error: { output: { statusCode: 428 } } } });
    expect(messenger.status().state).toBe("disconnected");
    await vi.advanceTimersByTimeAsync(5_000);

    expect(sockets).toHaveLength(2);
    expect(messenger.status().state).toBe("connecting");
    expect((await stat(path.join(dataDir, "whatsapp-auth"))).isDirectory()).toBe(true);
  });

  it("deletes the session and asks for a new QR code when WhatsApp logs the device out", async () => {
    vi.useFakeTimers();
    const dataDir = await temporaryDir();
    await mkdir(path.join(dataDir, "whatsapp-auth"));
    const messenger = new BaileysMessenger(dataDir, silentLogger);
    await messenger.start();

    lastSocket().emit("connection.update", { connection: "close", lastDisconnect: { error: { output: { statusCode: 401 } } } });
    await vi.advanceTimersByTimeAsync(5_000);

    // Deleting the session is real disk work: wait for the new socket.
    await vi.waitFor(() => {
      expect(sockets).toHaveLength(2);
    });
    await expect(stat(path.join(dataDir, "whatsapp-auth"))).rejects.toMatchObject({ code: "ENOENT" });
  });
});
