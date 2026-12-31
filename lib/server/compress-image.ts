import sharp, { type OutputInfo } from "sharp";
import { MAX_PIXELS } from "../constants/limits.ts";
import { RequestError, type EncodeOptions } from "./parse-options.ts";

const MIN_QUALITY = 10;
const SEARCH_BUDGET_MS = 35_000;

function encode(input: Buffer, o: EncodeOptions, quality: number) {
  let image = sharp(input, { failOn: "none", limitInputPixels: MAX_PIXELS })
    // Metadata is dropped on output, so turn the pixels the way the camera was held.
    .rotate();

  if (o.width || o.height) {
    image = image.resize({
      width: o.width,
      height: o.height,
      fit: o.maintainAspectRatio ? "inside" : "fill",
      withoutEnlargement: true,
    });
  }

  switch (o.format) {
    case "jpeg":
      // JPEG has no transparency. Without this, clear areas turn black.
      return image.flatten({ background: "#ffffff" }).jpeg({ quality, mozjpeg: true });
    case "png":
      // sharp switches to a reduced palette as soon as `quality` is passed.
      return quality >= 90
        ? image.png({ compressionLevel: 9 })
        : image.png({ palette: true, quality, effort: 7, compressionLevel: 9 });
    case "webp":
      return image.webp({ quality, effort: 5 });
    case "avif":
      return image.avif({ quality, effort: 3 });
  }
}

export async function compressBuffer(input: Buffer, options: EncodeOptions) {
  const { autoOrient, pages, format } = await sharp(input, {
    failOn: "none",
    limitInputPixels: MAX_PIXELS,
  }).metadata();
  // Only the first frame would survive, so say no instead of quietly breaking it.
  if (format === "webp" && (pages ?? 1) > 1) throw new RequestError("Animated images aren't supported.", 415);
  const isResized = (info: OutputInfo) =>
    info.width !== autoOrient.width || info.height !== autoOrient.height;

  const run = (quality: number) =>
    encode(input, options, quality).toBuffer({ resolveWithObject: true });

  if (!options.targetBytes) {
    const output = await run(options.quality);
    return { ...output, targetMet: true, resized: isResized(output.info) };
  }

  const deadline = Date.now() + SEARCH_BUDGET_MS;
  const search = async (limit: number) => {
    let best: Awaited<ReturnType<typeof run>> | undefined;
    let low = MIN_QUALITY;
    let high = 100;
    while (low <= high && Date.now() < deadline) {
      const quality = Math.floor((low + high) / 2);
      const attempt = await run(quality);
      if (attempt.info.size <= limit) {
        best = attempt;
        if (attempt.info.size >= limit * 0.95) break;
        low = quality + 1;
      } else {
        high = quality - 1;
      }
    }
    return best;
  };

  // Try not to outgrow the original. If the new format can't manage that, use the whole limit.
  const output =
    (await search(Math.min(options.targetBytes, input.length))) ??
    (options.targetBytes > input.length ? await search(options.targetBytes) : undefined) ??
    (await run(MIN_QUALITY));
  return {
    ...output,
    targetMet: output.info.size <= options.targetBytes,
    resized: isResized(output.info),
  };
}
