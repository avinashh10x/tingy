import type { ImageFormat } from "../../types/image";
import { MAX_DIMENSION } from "../constants/limits.ts";

export interface EncodeOptions {
  format: ImageFormat;
  quality: number;
  /** Pick the quality for this image instead of using the one above. */
  auto: boolean;
  width?: number;
  height?: number;
  maintainAspectRatio: boolean;
  targetBytes?: number;
}

const FORMATS: ImageFormat[] = ["jpeg", "png", "webp", "avif"];

/** A problem with the request that is safe to show to the person who sent it. */
export class RequestError extends Error {
  status: number;
  /** Seconds to wait before trying again, when that would help. */
  retryAfter?: number;
  constructor(message: string, status = 400, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

function readInteger(value: unknown, label: string, min: number, max: number): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new RequestError(`${label} must be a whole number between ${min} and ${max}.`);
  }
  return n;
}

export function parseOptions(raw: Record<string, unknown>): EncodeOptions {
  const requested = raw.format === "jpg" ? "jpeg" : (raw.format ?? "jpeg");
  if (!FORMATS.includes(requested as ImageFormat)) {
    throw new RequestError(`Format must be one of: ${FORMATS.join(", ")}.`);
  }
  if (raw.mode !== undefined && raw.mode !== "auto") throw new RequestError("Mode can only be auto.");
  return {
    auto: raw.mode === "auto",
    format: requested as ImageFormat,
    quality: readInteger(raw.quality, "Quality", 1, 100) ?? 80,
    width: readInteger(raw.width, "Width", 1, MAX_DIMENSION),
    height: readInteger(raw.height, "Height", 1, MAX_DIMENSION),
    maintainAspectRatio: raw.maintainAspectRatio !== false && raw.maintainAspectRatio !== "false",
    targetBytes: readInteger(raw.targetBytes, "Maximum file size", 1024, 100 * 1024 * 1024),
  };
}
