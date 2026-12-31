import sharp, { type OutputInfo, type Sharp } from "sharp";
import { MAX_PIXELS } from "../constants/limits.ts";
import type { ImageFormat } from "../../types/image";
import {
  CLOSE_LOOK,
  createQualityFinder,
  SAME_LOOK,
  takeSample,
  type Attempt,
  type Choice,
  type Codec,
  type Method,
} from "./auto-quality.ts";
import { createGate } from "./gate.ts";
import type { RawImage } from "./judge.ts";
import { openJudge, type Judge } from "./judge-pool.ts";
import { RequestError, type EncodeOptions } from "./parse-options.ts";

const MIN_QUALITY = 10;
const SEARCH_BUDGET_MS = 35_000;
/** Auto writes a large picture again only if that fits in this time. */
const AUTO_BUDGET_MS = 20_000;
/** Auto holds whole pictures in memory, about three times what a normal run needs. */
const AUTO_WEIGHT = 3;
const PIXELS_AT_ONCE = 150_000_000;
/** Small pictures take little memory but still need a processor, so no more than six of them share it. */
const AUTO_MIN_COST = PIXELS_AT_ONCE / 6;
const gate = createGate(PIXELS_AT_ONCE);
const EVERYDAY_QUALITY = { webp: 75, jpeg: 75, avif: 55 };

function prepare(input: Buffer, o: EncodeOptions) {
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
  // JPEG has no transparency. Without this, clear areas turn black.
  return o.format === "jpeg" ? image.flatten({ background: "#ffffff" }) : image;
}

function write(image: Sharp, format: ImageFormat, quality: number, method: Method = "plain") {
  const rich = method === "rich";
  switch (format) {
    case "jpeg":
      return image.jpeg({ quality, mozjpeg: true, chromaSubsampling: rich ? "4:4:4" : "4:2:0" });
    case "png":
      // sharp switches to a reduced palette as soon as `quality` is passed.
      return quality >= 90
        ? image.png({ compressionLevel: 9 })
        : image.png({ palette: true, quality, effort: 7, compressionLevel: 9 });
    case "webp":
      return method === "lossless"
        ? image.webp({ lossless: true, effort: 4 })
        : image.webp({ quality, effort: 5, smartSubsample: rich });
    case "avif":
      return image.avif({ quality, effort: 3 });
  }
}

const fromRaw = ({ data, width, height, channels }: RawImage) =>
  sharp(data, { raw: { width, height, channels: channels as 1 | 2 | 3 | 4 }, limitInputPixels: MAX_PIXELS });

async function toRaw(image: Sharp): Promise<RawImage> {
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
}

/** Finds the smallest file that still looks like the original. */
async function compressAuto(input: Buffer, options: EncodeOptions, sameFormat: boolean, signal?: AbortSignal) {
  const judges: Judge[] = [];
  const judgeFor = (sample: RawImage) => {
    judges.push(openJudge(sample));
    return judges[judges.length - 1].score;
  };
  try {
    return await searchAuto(input, options, sameFormat, judgeFor, signal);
  } finally {
    judges.forEach((judge) => judge.close());
  }
}

async function searchAuto(
  input: Buffer,
  options: EncodeOptions,
  sameFormat: boolean,
  judgeFor: (sample: RawImage) => Judge["score"],
  signal?: AbortSignal,
) {
  const { format } = options;
  const startedAt = Date.now();
  const codec: Codec = {
    encode: async (image, { quality, method }) => {
      signal?.throwIfAborted();
      return write(fromRaw(image), format, quality, method).toBuffer();
    },
    decode: (file) => toRaw(sharp(file, { limitInputPixels: MAX_PIXELS })),
  };
  const original = await toRaw(prepare(input, options));
  const sample = takeSample(original);
  const finder = createQualityFinder(sample, format, codec, judgeFor(sample), startedAt + SEARCH_BUDGET_MS);
  const scale = (original.width * original.height) / (sample.width * sample.height);

  let slowest = 0;
  const save = async ({ quality, method }: Choice) => {
    signal?.throwIfAborted();
    const from = Date.now();
    const output = await write(fromRaw(original), format, quality, method).toBuffer({ resolveWithObject: true });
    slowest = Math.max(slowest, Date.now() - from);
    return { ...output, quality };
  };
  const hasTime = () => Date.now() - startedAt + slowest * 1.5 < AUTO_BUDGET_MS;

  // The first sample can be easier than the rest, so the finished file is judged on other parts too.
  const whole = sample === original;
  let judgeElsewhere: Judge["score"] | undefined;
  const check = async (file: Buffer, sampleScore: number) => {
    judgeElsewhere ??= judgeFor(takeSample(original, true));
    return (sampleScore + (await judgeElsewhere(takeSample(await codec.decode(file), true)))) / 2;
  };

  const reach = async (goal: number, first: Attempt) => {
    let choice: Choice = first;
    let sampleScore = first.score;
    while (true) {
      const output = await save(choice);
      if (whole || choice.method === "lossless" || !hasTime()) return output;
      const score = await check(output.data, sampleScore);
      const better = score < goal - 0.5 ? finder.raise(choice, goal - score) : undefined;
      if (!better) return output;
      sampleScore += better.quality - choice.quality;
      choice = better;
    }
  };

  const same = await finder.find(SAME_LOOK);
  // A file that would clearly outgrow the original isn't worth writing first.
  const skip = !sameFormat && same.size * scale > input.length * 1.3;
  const best = skip ? undefined : await reach(SAME_LOOK, same);
  // In the same format, the app hands back the original when nothing lighter looks the same.
  if (best && (best.info.size < input.length || sameFormat || !hasTime())) return best;

  // The original was saved at a low quality already, and copying its flaws exactly adds weight.
  const close = await reach(CLOSE_LOOK, await finder.find(CLOSE_LOOK));
  if (close.info.size < input.length || format === "png" || !hasTime()) return close;
  const plain = await save({ method: "plain", quality: Math.min(close.quality, EVERYDAY_QUALITY[format]) });
  return plain.info.size < close.info.size ? plain : close;
}

export async function compressBuffer(input: Buffer, options: EncodeOptions, signal?: AbortSignal) {
  const { autoOrient, pages, format } = await sharp(input, {
    failOn: "none",
    limitInputPixels: MAX_PIXELS,
  }).metadata();
  // Only the first frame would survive, so say no instead of quietly breaking it.
  if (format === "webp" && (pages ?? 1) > 1) throw new RequestError("Animated images aren't supported.", 415);
  const isResized = (info: OutputInfo) =>
    info.width !== autoOrient.width || info.height !== autoOrient.height;

  const pixels = autoOrient.width * autoOrient.height;
  if (options.auto) {
    const output = await gate(Math.max(AUTO_MIN_COST, pixels * AUTO_WEIGHT), () =>
      compressAuto(input, options, format === options.format, signal),
    );
    return { ...output, targetMet: true, resized: isResized(output.info) };
  }

  const run = async (quality: number) => ({
    ...(await write(prepare(input, options), options.format, quality).toBuffer({ resolveWithObject: true })),
    quality,
  });

  if (!options.targetBytes) {
    const output = await gate(pixels, () => run(options.quality));
    return { ...output, targetMet: true, resized: isResized(output.info) };
  }

  const deadline = Date.now() + SEARCH_BUDGET_MS;
  const { targetBytes } = options;
  const search = async (limit: number) => {
    let best: Awaited<ReturnType<typeof run>> | undefined;
    let low = MIN_QUALITY;
    let high = 100;
    while (low <= high && Date.now() < deadline) {
      signal?.throwIfAborted();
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
  const output = await gate(
    pixels,
    async () =>
      (await search(Math.min(targetBytes, input.length))) ??
      (targetBytes > input.length ? await search(targetBytes) : undefined) ??
      (await run(MIN_QUALITY)),
  );
  return {
    ...output,
    targetMet: output.info.size <= targetBytes,
    resized: isResized(output.info),
  };
}
