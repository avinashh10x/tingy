import type { ImageFormat } from "../../types/image";
import type { RawImage } from "./judge.ts";

/** From this score up, most people can't tell the result from the original side by side. */
export const SAME_LOOK = 80;
/** A difference is barely noticeable. Used only when the file would otherwise outgrow the original. */
export const CLOSE_LOOK = 70;

const TILE = 256;
const MAX_TILES = 8;
/** Pictures this small are judged whole. */
const WHOLE_PIXELS = TILE * TILE * MAX_TILES;
/** Tries per search. Nearly always 2 or 3 are enough. */
const MAX_TRIES = 6;
/** Close enough above the goal to stop looking. */
const MARGIN = 1.6;

/** `rich` keeps colour edges sharper. Which one is smaller depends on the picture. */
export type Method = "plain" | "rich" | "lossless";

export interface Choice {
  method: Method;
  quality: number;
}

const RANGE: Record<ImageFormat, { low: number; start: number; high: number }> = {
  webp: { low: 30, start: 88, high: 96 },
  jpeg: { low: 30, start: 87, high: 96 },
  avif: { low: 25, start: 68, high: 92 },
  png: { low: 10, start: 70, high: 89 },
};

type Spot = [x: number, y: number];

/** Where to look: evenly spread over the picture, on the 16 px grid the formats work with. */
function spots(width: number, height: number, elsewhere: boolean): { size: [number, number]; at: Spot[] } {
  if (width * height <= WHOLE_PIXELS) return { size: [width, height], at: [[0, 0]] };
  const w = Math.min(TILE, width);
  const h = Math.min(TILE, height);
  const columns = Math.max(1, Math.min(Math.floor(width / w), MAX_TILES, Math.round(Math.sqrt((MAX_TILES * width) / height))));
  const rows = Math.max(1, Math.min(Math.floor(height / h), Math.floor(MAX_TILES / columns)));
  const at: Spot[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const shift = elsewhere ? ((r + c) % 2 ? 0.3 : -0.3) : 0;
      const x = ((c + 0.5 + shift) * width) / columns - w / 2;
      const y = ((r + 0.5 - shift) * height) / rows - h / 2;
      const place = (value: number, room: number) => Math.floor(Math.min(room, Math.max(0, value)) / 16) * 16;
      at.push([place(x, width - w), place(y, height - h)]);
    }
  }
  return { size: [w, h], at };
}

/** The chosen parts of a picture, stacked into one. `elsewhere` picks other parts, for a second opinion. */
export function takeSample(image: RawImage, elsewhere = false): RawImage {
  const { size, at } = spots(image.width, image.height, elsewhere);
  if (at.length === 1 && size[0] === image.width && size[1] === image.height) return image;
  const [w, h] = size;
  const { channels } = image;
  const data = Buffer.allocUnsafe(w * h * at.length * channels);
  at.forEach(([x, y], n) => {
    for (let row = 0; row < h; row++) {
      const from = ((y + row) * image.width + x) * channels;
      image.data.copy(data, (n * h + row) * w * channels, from, from + w * channels);
    }
  });
  return { data, width: w, height: h * at.length, channels };
}

/** Screenshots, logos and drawings. Lossless files can win there, and never do on photos. */
function hasFewColours({ data, channels }: RawImage) {
  const seen = new Set<number>();
  const step = channels * Math.max(1, Math.floor(data.length / channels / 60_000));
  for (let i = 0; i + channels <= data.length; i += step) {
    seen.add(channels >= 3 ? (data[i] << 16) | (data[i + 1] << 8) | data[i + 2] : data[i]);
    if (seen.size > 4000) return false;
  }
  return true;
}

export interface Codec {
  encode: (image: RawImage, choice: Choice) => Promise<Buffer>;
  decode: (file: Buffer) => Promise<RawImage>;
}

export interface Attempt extends Choice {
  score: number;
  /** Bytes for the sample alone. */
  size: number;
}

/**
 * Looks for the smallest file that reaches a score, by trying qualities on a sample of the picture.
 * Results are remembered, so asking again with another goal costs little.
 */
export function createQualityFinder(
  sample: RawImage,
  format: ImageFormat,
  codec: Codec,
  judge: (version: RawImage) => Promise<number>,
  deadline: number,
) {
  const { low, start, high } = RANGE[format];
  const tried = new Map<string, Attempt>();

  const attempt = async (method: Method, quality: number): Promise<Attempt> => {
    const key = `${method}${quality}`;
    const known = tried.get(key);
    if (known) return known;
    const file = await codec.encode(sample, { method, quality });
    const score = method === "lossless" ? 100 : await judge(await codec.decode(file));
    const result = { method, quality, score, size: file.length };
    tried.set(key, result);
    return result;
  };

  /** Score rises almost in a straight line with quality, so each try aims for where the goal should be. */
  const search = async (method: Method, goal: number, guess: number): Promise<Attempt> => {
    let below: Attempt | undefined;
    let above: Attempt | undefined;
    let quality = guess;
    for (let tries = 1; ; tries++) {
      const result = await attempt(method, quality);
      if (result.score >= goal) above = result;
      else below = result;
      if (above && above.score - goal <= MARGIN) return above;
      const from = below ? below.quality + 1 : low;
      const to = above ? above.quality - 1 : high;
      if (from > to || tries >= MAX_TRIES || Date.now() > deadline) return above ?? result;
      const next =
        above && below
          ? below.quality + ((goal + MARGIN / 2 - below.score) / (above.score - below.score)) * (above.quality - below.quality)
          : quality + (goal + MARGIN / 2 - result.score) * (result.score < goal ? 1 : 1.5);
      quality = Math.min(to, Math.max(from, Math.round(next)));
    }
  };

  const methods: Method[] = format === "webp" || format === "jpeg" ? ["plain", "rich"] : ["plain"];
  const tryLossless = format === "png" || (format === "webp" && hasFewColours(sample));

  return {
    async find(goal: number): Promise<Attempt> {
      const results: Attempt[] = [];
      let guess = start;
      for (const method of methods) {
        const best = await search(method, goal, guess);
        guess = best.quality;
        results.push(best);
      }
      if (tryLossless) results.push(await attempt("lossless", 100));
      const good = results.filter((r) => r.score >= goal);
      return good.length
        ? good.reduce((a, b) => (b.size < a.size ? b : a))
        : results.reduce((a, b) => (b.score > a.score ? b : a));
    },
    /** One step better, for when the whole picture turns out harder than the sample. */
    raise(choice: Choice, shortBy: number): Choice | undefined {
      if (choice.method === "lossless") return undefined;
      if (choice.quality < high) {
        return { method: choice.method, quality: Math.min(high, choice.quality + Math.max(1, Math.ceil(shortBy))) };
      }
      return format === "png" ? { method: "lossless", quality: 100 } : undefined;
    },
  };
}
