export type ImageFormat = "jpeg" | "png" | "webp" | "avif";
export type SizeUnit = "KB" | "MB";
/** "auto" lets the server find the lowest quality that still looks like the original. */
export type CompressionMode = "auto" | "quality" | "target";

export interface CompressionOptions {
  format: ImageFormat;
  mode: CompressionMode;
  quality: number;
  targetSize?: number;
  targetSizeUnit: SizeUnit;
  width?: number;
  height?: number;
  maintainAspectRatio: boolean;
}

export interface CompressedImage {
  blob: Blob;
  width: number;
  height: number;
  /** False when a maximum file size was asked for and could not be reached. */
  targetMet: boolean;
  resized: boolean;
  /** The quality the server used, from 1 to 100. Missing on results saved before it was reported. */
  quality?: number;
}

export interface CompressionResult extends CompressedImage {
  url: string;
  format: ImageFormat;
  /** The re-encoded file was no smaller, so the original is handed back. */
  keptOriginal: boolean;
  /** How it was compressed. Missing on older saved results. */
  mode?: CompressionMode;
  /** Identifies the settings that produced this result. */
  settingsKey: string;
}

export type ImageStatus = "idle" | "queued" | "processing" | "completed" | "error";

export interface QueuedImage {
  id: string;
  file: File;
  addedAt: number;
  preview: string;
  status: ImageStatus;
  /** Upload progress from 0 to 100. Only large files report it. */
  progress: number;
  result?: CompressionResult;
  error?: string;
}
