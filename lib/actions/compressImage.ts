import { upload } from "@vercel/blob/client";
import { BLOB_PREFIX, DIRECT_UPLOAD_LIMIT } from "@/lib/constants/limits";
import { targetBytes } from "@/lib/image-utils";
import { BusyError } from "@/lib/work-queue";
import type { CompressedImage, CompressionOptions } from "@/types/image";

interface Hooks {
  signal: AbortSignal;
  onProgress: (percent: number) => void;
}

export async function compressImage(
  file: File,
  options: CompressionOptions,
  { signal, onProgress }: Hooks,
): Promise<CompressedImage> {
  const settings = {
    format: options.format,
    mode: options.mode === "auto" ? "auto" : undefined,
    quality: options.quality,
    width: options.width,
    height: options.height,
    maintainAspectRatio: options.maintainAspectRatio,
    targetBytes: targetBytes(options),
  };

  let init: RequestInit;
  if (file.size > DIRECT_UPLOAD_LIMIT) {
    const blobUrl = await uploadLargeFile(file, { signal, onProgress });
    init = {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blobUrl, ...settings }),
    };
  } else {
    const form = new FormData();
    form.append("file", file);
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined) form.append(key, String(value));
    }
    init = { body: form };
  }

  const response = await fetch("/api/compress", { method: "POST", signal, ...init }).catch((error) => {
    if (signal.aborted) throw error;
    throw new BusyError("No connection. Check your internet and try again.");
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    if ([429, 502, 503, 504].includes(response.status)) {
      const wait = Number(response.headers.get("Retry-After"));
      throw new BusyError(body?.error ?? "We're very busy right now. Please try again.", wait > 0 ? wait * 1000 : undefined);
    }
    throw new Error(body?.error ?? "Something went wrong on our side. Please try again.");
  }

  const quality = Number(response.headers.get("X-Quality"));

  return {
    blob: await response.blob(),
    width: Number(response.headers.get("X-Output-Width")),
    height: Number(response.headers.get("X-Output-Height")),
    targetMet: response.headers.get("X-Target-Met") !== "false",
    resized: response.headers.get("X-Resized") === "true",
    quality: quality >= 1 && quality <= 100 ? quality : undefined,
  };
}

async function uploadLargeFile(file: File, { signal, onProgress }: Hooks) {
  // The address is public while it exists, so keep the real file name out of it.
  const extension = file.type.replace("image/", "");
  try {
    const { url } = await upload(`${BLOB_PREFIX}${crypto.randomUUID()}.${extension}`, file, {
      access: "public",
      handleUploadUrl: "/api/upload",
      contentType: file.type,
      abortSignal: signal,
      onUploadProgress: ({ percentage }) => onProgress(Math.round(percentage)),
    });
    return url;
  } catch (error) {
    if (signal.aborted) throw error;
    console.error("Upload failed", error);
    throw new BusyError("The upload did not go through. Please try again.");
  }
}
