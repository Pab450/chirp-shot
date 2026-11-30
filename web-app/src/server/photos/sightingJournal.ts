import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const resultSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("sent"), birdScore: z.number().nullable() }),
  z.object({ status: z.literal("skipped"), reason: z.enum(["cooldown", "no-bird", "no-group", "whatsapp-offline"]) }),
  z.object({ status: z.literal("failed"), error: z.string() }),
]);

const sightingSchema = z.object({
  receivedAt: z.iso.datetime(),
  photoCount: z.number().int().min(1),
  testMode: z.boolean(),
  result: resultSchema,
});

export type SightingResult = z.infer<typeof resultSchema>;
export type Sighting = z.infer<typeof sightingSchema>;

/** Remembers the last burst the feeder sent and its sharpest photo, so the owner can check the feeder works. */
export class SightingJournal {
  private last: Sighting | null = null;
  private readonly recordPath: string;
  private readonly photoPath: string;

  constructor(private readonly dataDir: string) {
    this.recordPath = path.join(dataDir, "last-sighting.json");
    this.photoPath = path.join(dataDir, "last-photo.jpg");
  }

  async load(): Promise<void> {
    try {
      const parsed = sightingSchema.safeParse(JSON.parse(await readFile(this.recordPath, "utf8")));
      // A damaged journal is only a convenience lost: start empty instead of refusing to boot.
      this.last = parsed.success ? parsed.data : null;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
    }
  }

  latest(): Sighting | null {
    return this.last;
  }

  async latestPhoto(): Promise<Buffer | null> {
    try {
      return await readFile(this.photoPath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async record(sighting: Sighting, photo: Buffer | null): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });
    if (photo) await writeAtomically(this.photoPath, photo);
    await writeAtomically(this.recordPath, `${JSON.stringify(sighting, null, 2)}\n`);
    this.last = sighting;
  }
}

async function writeAtomically(filePath: string, data: string | Buffer): Promise<void> {
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, data, { mode: 0o600 });
  await rename(temporaryPath, filePath);
}
