import { del } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { MAX_FILE_SIZE } from "@/lib/constants/limits";
import { assertOwnBlob, downloadBlob } from "@/lib/server/blob-source";
import { compressBuffer } from "@/lib/server/compress-image";
import { parseOptions, RequestError } from "@/lib/server/parse-options";
import { clientKey, enforceRateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

// Room for the form fields around a file of the maximum size.
const MAX_BODY_SIZE = MAX_FILE_SIZE + 64 * 1024;

export async function POST(request: NextRequest) {
  let blobUrl: string | undefined;

  try {
    let raw: Record<string, unknown>;
    let input: Buffer;

    if (request.headers.get("content-type")?.includes("application/json")) {
      raw = await request.json().catch(() => {
        throw new RequestError("The request could not be read.");
      });
      if (!raw || typeof raw !== "object") throw new RequestError("The request could not be read.");
      // Checked before the rate limit so a refused upload is still cleaned up below.
      blobUrl = assertOwnBlob(raw.blobUrl);
      enforceRateLimit(clientKey(request.headers));
      input = await downloadBlob(blobUrl);
    } else {
      enforceRateLimit(clientKey(request.headers));
      if (Number(request.headers.get("content-length")) > MAX_BODY_SIZE) {
        throw new RequestError("Images can be up to 20 MB.", 413);
      }
      const form = await request.formData().catch(() => {
        throw new RequestError("The request could not be read.");
      });
      const file = form.get("file");
      if (!(file instanceof File)) throw new RequestError("No image was sent.");
      if (file.size > MAX_FILE_SIZE) throw new RequestError("Images can be up to 20 MB.", 413);
      raw = Object.fromEntries(form);
      input = Buffer.from(await file.arrayBuffer());
    }

    if (input.length === 0) throw new RequestError("That file is empty.");

    const options = parseOptions(raw);
    const { data, info, quality, targetMet, resized } = await compressBuffer(input, options, request.signal);

    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": `image/${options.format}`,
        "Cache-Control": "no-store",
        "X-Output-Width": String(info.width),
        "X-Output-Height": String(info.height),
        "X-Quality": String(quality),
        "X-Target-Met": String(targetMet),
        "X-Resized": String(resized),
      },
    });
  } catch (error) {
    return errorResponse(error);
  } finally {
    if (blobUrl) {
      await del(blobUrl).catch((error) => console.error("Could not delete temporary upload", error));
    }
  }
}

function errorResponse(error: unknown) {
  // The person pressed Stop or left, so nobody reads this.
  if (error instanceof Error && error.name === "AbortError") return new NextResponse(null, { status: 499 });
  if (error instanceof RequestError) {
    return NextResponse.json(
      { error: error.message },
      {
        status: error.status,
        headers:
          error.retryAfter ? { "Retry-After": String(error.retryAfter) } : undefined,
      },
    );
  }
  const message = error instanceof Error ? error.message : "";
  if (message.includes("unsupported image format")) {
    return NextResponse.json({ error: "This file is not an image we can read." }, { status: 415 });
  }
  if (message.includes("exceeds pixel limit")) {
    return NextResponse.json({ error: "Images can be up to 100 megapixels." }, { status: 413 });
  }
  console.error("Image compression failed", error);
  return NextResponse.json({ error: "This image could not be compressed." }, { status: 500 });
}
