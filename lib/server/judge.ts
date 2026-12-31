import { createScorer, type Pixels } from "./visual-score.ts";

/** The score needs some room to work with, so tiny pictures are repeated up to this size. */
const MIN_SIDE = 256;

export interface RawImage {
  data: Buffer;
  width: number;
  height: number;
  channels: number;
}

/** Plain RGB on the given background, mirrored outwards when the picture is tiny. */
function toPixels({ data, width, height, channels }: RawImage, background: number): Pixels {
  const w = Math.max(width, MIN_SIDE);
  const h = Math.max(height, MIN_SIDE);
  const mirror = (i: number, size: number) => {
    const n = i % (2 * size);
    return n < size ? n : 2 * size - 1 - n;
  };
  const colours = channels >= 3 ? 3 : 1;
  const hasAlpha = channels === 2 || channels === 4;
  const out = new Uint8Array(w * h * 3);
  for (let y = 0, o = 0; y < h; y++) {
    const row = mirror(y, height) * width;
    for (let x = 0; x < w; x++, o += 3) {
      const p = (row + (w === width ? x : mirror(x, width))) * channels;
      const alpha = hasAlpha ? data[p + colours] : 255;
      for (let c = 0; c < 3; c++) {
        const value = data[p + (colours === 3 ? c : 0)];
        out[o + c] = alpha === 255 ? value : (value * alpha + background * (255 - alpha) + 127) / 255;
      }
    }
  }
  return { data: out, width: w, height: h };
}

function isSeeThrough({ data, channels }: RawImage) {
  if (channels !== 2 && channels !== 4) return false;
  for (let i = channels - 1; i < data.length; i += channels) if (data[i] !== 255) return true;
  return false;
}

/** Scores a version against the sample. See-through pictures are judged on dark and on light. */
export function createJudge(sample: RawImage): (version: RawImage) => number {
  const backgrounds = isSeeThrough(sample) ? [25, 230] : [255];
  const scorers = backgrounds.map((b) => createScorer(toPixels(sample, b)));
  return (version) => Math.min(...scorers.map((score, i) => score(toPixels(version, backgrounds[i]))));
}
