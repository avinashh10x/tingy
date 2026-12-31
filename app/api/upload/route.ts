import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextRequest, NextResponse } from "next/server";
import { BLOB_PREFIX, MAX_FILE_SIZE, MIME_TYPES } from "@/lib/constants/limits";
import { RequestError } from "@/lib/server/parse-options";
import { clientKey, enforceRateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

/** Hands out short-lived tokens so files over 4MB can go straight to Blob storage. */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        enforceRateLimit(`upload:${clientKey(request.headers)}`);
        if (!pathname.startsWith(BLOB_PREFIX)) throw new RequestError("Upload path not allowed.");
        return {
          allowedContentTypes: MIME_TYPES,
          maximumSizeInBytes: MAX_FILE_SIZE,
          validUntil: Date.now() + 10 * 60 * 1000,
          addRandomSuffix: true,
          // A safety net for uploads that are never compressed. Normally they are deleted right away.
          ttlDays: 1,
          cacheControlMaxAge: 60,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Upload token failed", error);
    return NextResponse.json({ error: "The upload could not start." }, { status: 400 });
  }
}
