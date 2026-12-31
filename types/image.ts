export type ImageFormat = "jpeg" | "png" | "webp" | "avif";
export type SizeUnit = "KB" | "MB";
export type CompressionMode = "quality" | "target";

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
}

export interface CompressionResult extends CompressedImage {
  url: string;
  format: ImageFormat;
  /** The re-encoded file was no smaller, so the original is handed back. */
  keptOriginal: boolean;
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
