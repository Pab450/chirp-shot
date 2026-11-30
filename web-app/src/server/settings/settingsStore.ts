import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultSettings, settingsSchema, type Settings } from "./settings.js";

/** Settings kept in one JSON file. Reads once at startup, writes atomically on every change. */
export class SettingsStore {
  private current: Settings = defaultSettings;
  private readonly filePath: string;

  constructor(dataDir: string) {
    this.filePath = path.join(dataDir, "settings.json");
  }

  async load(): Promise<void> {
    let raw: string;
    try {
      raw = await readFile(this.filePath, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
      throw error;
    }
    // A corrupt file must stop the server: silently resetting would lose the admin's choices.
    const parsed = settingsSchema.safeParse({ ...defaultSettings, ...JSON.parse(raw) });
    if (!parsed.success) {
      throw new Error(`Invalid settings file ${this.filePath}: ${parsed.error.message}`);
    }
    this.current = parsed.data;
  }

  get(): Settings {
    return this.current;
  }

  async save(next: Settings): Promise<Settings> {
    const valid = settingsSchema.parse(next);
    await mkdir(path.dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.${process.pid}.tmp`;
    await writeFile(temporaryPath, `${JSON.stringify(valid, null, 2)}\n`, { mode: 0o600 });
    await rename(temporaryPath, this.filePath);
    this.current = valid;
    return valid;
  }
}
