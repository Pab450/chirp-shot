import sharp from "sharp";

// Laplacian kernel: strong response on edges, zero on flat areas.
const LAPLACIAN = [0, 1, 0, 1, -4, 1, 0, 1, 0];

/**
 * Returns a sharpness score: the standard deviation of the Laplacian of the grey image.
 * Higher means more edges in focus. Only meaningful to compare photos of the same scene.
 */
export async function measureSharpness(jpeg: Buffer): Promise<number> {
  const stats = await sharp(jpeg)
    .greyscale()
    // The offset keeps negative edge responses visible instead of clipping them to 0.
    .convolve({ width: 3, height: 3, kernel: LAPLACIAN, offset: 128 })
    .stats();
  const grey = stats.channels[0];
  if (!grey) throw new Error("Sharpness: image has no channel");
  return grey.stdev;
}

/** Returns the sharpest photo. Throws on an empty list. */
export async function pickSharpest(photos: readonly Buffer[]): Promise<Buffer> {
  if (photos.length === 0) throw new Error("pickSharpest needs at least one photo");
  const scores = await Promise.all(photos.map(measureSharpness));
  let bestIndex = 0;
  scores.forEach((score, index) => {
    if (score > (scores[bestIndex] ?? -1)) bestIndex = index;
  });
  return photos[bestIndex] as Buffer;
}
