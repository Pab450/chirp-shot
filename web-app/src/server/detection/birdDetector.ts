import path from "node:path";
import { env, pipeline, RawImage } from "@huggingface/transformers";

export type BirdDetection = {
  /** Best "bird" score in the photo, 0 when no bird was found. */
  birdScore: number;
};

export interface BirdDetector {
  detect(jpeg: Buffer): Promise<BirdDetection>;
}

export type DetectedObject = { label: string; score: number };
export type DetectObjects = (jpeg: Buffer) => Promise<DetectedObject[]>;

/** Only "bird" counts: the motion sensor also fires for cats, hands and leaves. */
export function bestBirdScore(objects: readonly DetectedObject[]): number {
  return objects.filter((object) => object.label === "bird").reduce((best, object) => Math.max(best, object.score), 0);
}

export function createBirdDetector(detectObjects: DetectObjects): BirdDetector {
  return {
    async detect(jpeg) {
      return { birdScore: bestBirdScore(await detectObjects(jpeg)) };
    },
  };
}

// YOLOS-tiny: about 6.5 M parameters, Apache-2.0, trained on COCO (which has a "bird" class). Runs on CPU.
export const DETECTION_MODEL = "Xenova/yolos-tiny";
// Low threshold: the admin setting "minBirdScore" does the real filtering.
const RAW_THRESHOLD = 0.05;

/** Real detector backed by transformers.js. Downloads the model once into DATA_DIR/models. */
export function createTransformersObjectDetector(dataDir: string): { detectObjects: DetectObjects; warmUp: () => Promise<void> } {
  env.cacheDir = path.join(dataDir, "models");
  const getPipeline = loadOnceRetryingOnFailure(loadPipeline);

  return {
    warmUp: async () => {
      await getPipeline();
    },
    detectObjects: async (jpeg) => {
      const detector = await getPipeline();
      const image = await RawImage.fromBlob(new Blob([new Uint8Array(jpeg)], { type: "image/jpeg" }));
      const objects = await detector(image, { threshold: RAW_THRESHOLD });
      return objects.map(({ label, score }) => ({ label, score }));
    },
  };
}

/**
 * Runs `load` once and shares its result. A failed load is forgotten, so the next call tries
 * again: a server that starts before the internet box must not lose bird detection for good.
 */
export function loadOnceRetryingOnFailure<T>(load: () => Promise<T>): () => Promise<T> {
  let loading: Promise<T> | undefined;
  return () =>
    (loading ??= load().catch((error: unknown) => {
      loading = undefined;
      throw error;
    }));
}

function loadPipeline() {
  return pipeline("object-detection", DETECTION_MODEL);
}
