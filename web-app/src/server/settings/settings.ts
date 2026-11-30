import { z } from "zod";
import { GROUP_MESSAGES, MESSAGE_LANGUAGES } from "../../shared/groupMessages.js";

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export const settingsSchema = z.object({
  /** WhatsApp group id, e.g. "120363012345678901@g.us". Empty until the admin picks a group. */
  whatsappGroupId: z.union([z.literal(""), z.string().regex(/^[\d-]+@g\.us$/, "must be a WhatsApp group id ending in @g.us")]),
  /** Minimum time between two photos posted to the group. */
  cooldownMinutes: z.number().int().min(0).max(1440),
  detectionEnabled: z.boolean(),
  /** Minimum detector confidence (0 to 1) to accept a photo as a bird. */
  minBirdScore: z.number().min(0.05).max(1),
  /** Language of everything posted to the group. */
  messageLanguage: z.enum(MESSAGE_LANGUAGES),
  /** Caption sent with the photo. "{time}" is replaced by the local time of the visit. */
  captionTemplate: z.string().trim().min(1).max(200),
  timeZone: z.string().refine(isValidTimeZone, "must be an IANA time zone, e.g. Europe/Paris"),
});

export type Settings = z.infer<typeof settingsSchema>;

export const defaultSettings: Settings = {
  whatsappGroupId: "",
  cooldownMinutes: 10,
  detectionEnabled: true,
  minBirdScore: 0.6,
  messageLanguage: "en",
  captionTemplate: GROUP_MESSAGES.en.defaultCaption,
  timeZone: "UTC",
};
