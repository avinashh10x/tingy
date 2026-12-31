import { BLOB_PREFIX, MAX_FILE_SIZE } from "../constants/limits.ts";
import { RequestError } from "./parse-options.ts";

const BLOB_HOST = ".public.blob.vercel-storage.com";

/** Only accept temporary uploads in our own store, never an arbitrary address. */
export function assertOwnBlob(value: unknown, token = process.env.BLOB_READ_WRITE_TOKEN): string {
  const storeId = token?.match(/^vercel_blob_rw_([a-z0-9]+)_/i)?.[1].toLowerCase();
  let url: URL;
  try {
    url = new URL(String(value));
  } catch {
    throw new RequestError("That upload address is not valid.");
  }
  const allowed =
    storeId !== undefined &&
    url.protocol === "https:" &&
    url.port === "" &&
    url.username === "" &&
    url.hostname === `${storeId}${BLOB_HOST}` &&
    url.pathname.startsWith(`/${BLOB_PREFIX}`);
  if (!allowed) throw new RequestError("That upload address is not allowed.");
  return url.href;
}

export async function downloadBlob(url: string): Promise<Buffer> {
  const response = await fetch(url, { redirect: "error", cache: "no-store" });
  if (!response.ok || !response.body) {
    throw new RequestError("The upload could not be read. Please try again.", 502);
  }
  return readLimited(response.body);
}

export async function readLimited(
  body: ReadableStream<Uint8Array>,
  limit = MAX_FILE_SIZE,
): Promise<Buffer> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > limit) {
      await reader.cancel();
      throw new RequestError("Images can be up to 20 MB.", 413);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
