import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { takeSample } from "../lib/server/auto-quality.ts";
import { compressBuffer } from "../lib/server/compress-image.ts";
import { createGate } from "../lib/server/gate.ts";
import { parseOptions } from "../lib/server/parse-options.ts";
import { createScorer } from "../lib/server/visual-score.ts";

const auto = (format: string, more = {}) => parseOptions({ format, mode: "auto", ...more });

async function pixels(file: Buffer) {
  const { data, info } = await sharp(file).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Soft shapes with fine grain, close to what a camera gives. */
function photo(width: number, height: number) {
  const data = Buffer.alloc(width * height * 3);
  let seed = 7;
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const grain = (seed >> 16) % 9;
      data[i++] = 120 + 80 * Math.sin(x / 31) + grain;
      data[i++] = 110 + 70 * Math.cos(y / 23) + grain;
      data[i++] = 100 + 60 * Math.sin((x + y) / 47) + grain;
    }
  }
  return sharp(data, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

test("the score is 100 for the same picture and falls as quality does", async () => {
  const original = await photo(400, 300);
  const score = createScorer(await pixels(original));
  assert.equal(score(await pixels(original)), 100);
  const scores = [];
  for (const quality of [90, 60, 20]) scores.push(score(await pixels(await sharp(original).jpeg({ quality }).toBuffer())));
  assert.ok(scores[0] > scores[1] && scores[1] > scores[2], String(scores));
});

test("auto reaches the same look in every format", async () => {
  const input = await photo(700, 500);
  const score = createScorer(await pixels(input));
  for (const format of ["webp", "jpeg", "avif", "png"]) {
    const { data, quality } = await compressBuffer(input, auto(format));
    const result = score(await pixels(data));
    assert.ok(result >= 79, `${format}: ${result} at quality ${quality}`);
    assert.ok(data.length < input.length, format);
  }
});

test("auto gives a plain picture and a grainy one different qualities or sizes", async () => {
  const plain = await sharp(await photo(700, 500)).blur(6).png().toBuffer();
  const a = await compressBuffer(plain, auto("jpeg"));
  const b = await compressBuffer(await photo(700, 500), auto("jpeg"));
  assert.ok(a.info.size < b.info.size);
});

test("auto handles tiny, thin, grey and see-through pictures", async () => {
  const make = (width: number, height: number, channels: 3 | 4 = 3) =>
    sharp({ create: { width, height, channels, background: { r: 200, g: 40, b: 40, alpha: 0.5 } } }).png().toBuffer();
  const grey = await sharp(await photo(300, 200)).greyscale().png().toBuffer();
  for (const input of [await make(1, 1), await make(16, 16, 4), await make(600, 2), await make(2, 600), await make(300, 200, 4), grey]) {
    const { width, height } = await sharp(input).metadata();
    for (const format of ["webp", "jpeg", "avif", "png"]) {
      const { info } = await compressBuffer(input, auto(format));
      assert.deepEqual([info.width, info.height], [width, height], format);
    }
  }
});

test("auto keeps transparency", async () => {
  const circle = Buffer.from('<svg width="400" height="300"><circle cx="200" cy="150" r="120" fill="#1d5fbf"/></svg>');
  const { data } = await compressBuffer(await sharp(circle).png().toBuffer(), auto("webp"));
  const { data: raw, info } = await sharp(data).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(raw[3], 0);
  assert.equal(raw[(150 * info.width + 200) * 4 + 3], 255);
});

test("auto keeps the way a phone was held, and resizes", async () => {
  const input = await sharp(await photo(600, 400)).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const { info, resized } = await compressBuffer(input, auto("webp", { width: 200 }));
  assert.deepEqual([info.width, info.height, resized], [200, 300, true]);
});

test("samples stay inside the picture and cover it", () => {
  for (const [width, height] of [[5000, 3000], [3000, 5000], [20000, 60], [60, 20000], [900, 900], [887, 888]]) {
    const image = { data: Buffer.alloc(width * height * 3, 9), width, height, channels: 3 };
    for (const sample of [takeSample(image), takeSample(image, true)]) {
      assert.equal(sample.data.length, sample.width * sample.height * 3);
      assert.ok(sample.width * sample.height <= 800_000, `${width}x${height}`);
      assert.ok(sample.data.every((v) => v === 9));
    }
  }
});

test("only a known mode is accepted", () => {
  assert.equal(parseOptions({}).auto, false);
  assert.throws(() => parseOptions({ mode: "magic" }));
});

test("turning a heavily compressed JPEG into WebP doesn't make it heavier", async () => {
  const input = await sharp(await photo(700, 500)).jpeg({ quality: 30 }).toBuffer();
  const { data } = await compressBuffer(input, auto("webp"));
  assert.ok(data.length < input.length * 1.1, `${input.length} became ${data.length}`);
});

test("big pictures wait for each other, and a failed one lets the next in", async () => {
  const gate = createGate(10);
  let running = 0;
  let most = 0;
  const work = (cost: number, fails = false) =>
    gate(cost, async () => {
      most = Math.max(most, (running += cost));
      await new Promise((r) => setTimeout(r, 3));
      running -= cost;
      if (fails) throw new Error("broken");
      return cost;
    });
  const results = await Promise.allSettled([work(6), work(6, true), work(4), work(25), work(3), work(3)]);
  assert.deepEqual(results.map((r) => r.status), ["fulfilled", "rejected", "fulfilled", "fulfilled", "fulfilled", "fulfilled"]);
  assert.equal(most, 25);
});

test("a full server says so quickly, with a time to come back", async () => {
  const gate = createGate(10, 5);
  const slow = gate(10, () => new Promise((r) => setTimeout(r, 40)));
  await assert.rejects(gate(1, async () => 1), (e: { status: number; retryAfter: number }) => e.status === 503 && e.retryAfter >= 3);
  await slow;
  assert.equal(await gate(1, async () => 1), 1);
});

test("work ends when the person stops it", async () => {
  const input = await photo(700, 500);
  await assert.rejects(compressBuffer(input, auto("webp"), AbortSignal.abort()), { name: "AbortError" });
});
