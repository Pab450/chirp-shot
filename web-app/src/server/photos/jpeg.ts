const JPEG_START = Buffer.from([0xff, 0xd8, 0xff]);
const JPEG_END = Buffer.from([0xff, 0xd9]);

/** Checks the JPEG start and end markers. Cheap guard against non-image uploads before any decoding. */
export function looksLikeJpeg(data: Buffer): boolean {
  if (data.length < JPEG_START.length + JPEG_END.length) return false;
  // Some encoders pad the file after the end marker, so search the last bytes instead of the exact end.
  const tail = data.subarray(Math.max(0, data.length - 64));
  return data.subarray(0, JPEG_START.length).equals(JPEG_START) && tail.includes(JPEG_END);
}
