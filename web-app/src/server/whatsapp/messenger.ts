export type WhatsAppState = "connecting" | "waiting-for-scan" | "connected" | "disconnected";

export type WhatsAppStatus = {
  state: WhatsAppState;
  /** Raw QR payload to show to the admin while state is "waiting-for-scan". */
  qr?: string;
};

export type WhatsAppGroup = { id: string; name: string };

/** What the rest of the server needs from WhatsApp. The Baileys client implements it; tests use a fake. */
export interface Messenger {
  status(): WhatsAppStatus;
  listGroups(): Promise<WhatsAppGroup[]>;
  sendImage(groupId: string, jpeg: Buffer, caption: string): Promise<void>;
  sendText(groupId: string, text: string): Promise<void>;
}
