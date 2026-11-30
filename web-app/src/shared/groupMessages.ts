/** Texts the server posts to the WhatsApp group, in the language chosen in the settings. */
export const MESSAGE_LANGUAGES = ["fr", "en"] as const;
export type MessageLanguage = (typeof MESSAGE_LANGUAGES)[number];

export const GROUP_MESSAGES: Record<MessageLanguage, { defaultCaption: string; testCaption: string; testText: string }> = {
  fr: {
    defaultCaption: "Nouveau visiteur à la mangeoire, {time}",
    testCaption: "Photo de test de la mangeoire, {time}",
    testText: "Message de test chirp-shot : la mangeoire peut écrire dans ce groupe.",
  },
  en: {
    defaultCaption: "New visitor at the feeder, {time}",
    testCaption: "Test photo from the feeder, {time}",
    testText: "chirp-shot test message: the feeder can post to this group.",
  },
};
