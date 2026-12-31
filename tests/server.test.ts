import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { assertOwnBlob, readLimited } from "../lib/server/blob-source.ts";
import { compressBuffer } from "../lib/server/compress-image.ts";
import { parseOptions } from "../lib/server/parse-options.ts";
import { enforceRateLimit, RateLimitError } from "../lib/server/rate-limit.ts";
import { uniqueNames } from "../lib/image-utils.ts";

const W = 600;
const H = 400;
const pixels = Buffer.alloc(W * H * 3);
for (let i = 0; i < pixels.length; i++) pixels[i] = (i * 7919 + ((i / 97) | 0) * 31) % 256;
const source = () => sharp(pixels, { raw: { width: W, height: H, channels: 3 } });
const jpeg = await source().jpeg({ quality: 90 }).toBuffer();

test("phone photos keep the way they were held", async () => {
  const input = await source().withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const { info, resized } = await compressBuffer(input, parseOptions({ format: "webp" }));
  assert.deepEqual([info.width, info.height], [H, W]);
  assert.equal(resized, false);
});

test("transparent areas become white in JPEG", async () => {
  const input = await sharp({
    create: { width: 40, height: 40, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  }).png().toBuffer();
  const { data } = await compressBuffer(input, parseOptions({ format: "jpeg" }));
  assert.ok((await sharp(data).raw().toBuffer())[0] > 250);
});

test("PNG at high quality is lossless", async () => {
  const input = await source().png().toBuffer();
  const { data } = await compressBuffer(input, parseOptions({ format: "png", quality: 95 }));
  assert.ok((await sharp(data).raw().toBuffer()).equals(pixels));
});

test("maximum file size is respected when reachable", async () => {
  const targetBytes = Math.round(jpeg.length * 0.5);
  const r = await compressBuffer(jpeg, parseOptions({ format: "webp", targetBytes }));
  assert.ok(r.targetMet && r.info.size <= targetBytes);
});

test("an unreachable size is reported and gives the smallest file", async () => {
  const r = await compressBuffer(jpeg, parseOptions({ format: "webp", targetBytes: 1024 }));
  const floor = await compressBuffer(jpeg, parseOptions({ format: "webp", quality: 10 }));
  assert.equal(r.targetMet, false);
  assert.equal(r.info.size, floor.info.size);
});

test("bad options are refused", () => {
  for (const raw of [{ format: "gif" }, { quality: 0 }, { quality: "abc" }, { width: 20000 }, { height: -1 }]) {
    assert.throws(() => parseOptions(raw));
  }
});

test("only temporary files in our own store can be fetched", () => {
  const token = "vercel_blob_rw_AbC123_secret";
  const good = "https://abc123.public.blob.vercel-storage.com/temp/a.jpg";
  assert.equal(assertOwnBlob(good, token), good);
  for (const bad of [
    "http://localhost:3000/temp/a.jpg",
    "http://169.254.169.254/temp/",
    "https://other.public.blob.vercel-storage.com/temp/a.jpg",
    "https://abc123.public.blob.vercel-storage.com/private/a.jpg",
    "https://abc123.public.blob.vercel-storage.com/temp/../private/a.jpg",
    "https://abc123.public.blob.vercel-storage.com.evil.com/temp/a.jpg",
    "nonsense",
  ]) {
    assert.throws(() => assertOwnBlob(bad, token), bad);
  }
  assert.throws(() => assertOwnBlob(good, undefined));
});

test("downloads stop at the size limit", async () => {
  const body = () => new Response(new Uint8Array(2000)).body!;
  assert.equal((await readLimited(body(), 2000)).length, 2000);
  await assert.rejects(readLimited(body(), 1999));
});

test("rate limit blocks, then recovers after a minute", () => {
  enforceRateLimit("a", 2, 0);
  enforceRateLimit("a", 2, 1000);
  assert.throws(() => enforceRateLimit("a", 2, 2000), RateLimitError);
  enforceRateLimit("b", 2, 2000);
  enforceRateLimit("a", 2, 60_500);
});

test("ZIP entries never share a name", () => {
  assert.deepEqual(uniqueNames(["a.jpg", "a.jpg", "A.jpg"]), ["a.jpg", "a (2).jpg", "A (3).jpg"]);
});

test("a roomy limit gives good quality even when the new format is heavier", async () => {
  const small = await source().jpeg({ quality: 30 }).toBuffer();
  const lossless = await compressBuffer(small, parseOptions({ format: "png", quality: 100 }));
  const targetBytes = lossless.info.size + 1000;
  const r = await compressBuffer(small, parseOptions({ format: "png", targetBytes }));
  assert.ok(r.targetMet && r.info.size === lossless.info.size);
});

test("animated images are refused", async () => {
  const frames = Buffer.concat([Buffer.alloc(20 * 20 * 3, 10), Buffer.alloc(20 * 20 * 3, 200)]);
  const input = await sharp(frames, { raw: { width: 20, height: 40, channels: 3, pageHeight: 20 } })
    .webp({ loop: 0, delay: [100, 100] })
    .toBuffer();
  assert.equal((await sharp(input).metadata()).pages, 2);
  await assert.rejects(compressBuffer(input, parseOptions({ format: "webp" })), /Animated/);
});
