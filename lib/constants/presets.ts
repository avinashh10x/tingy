import type { CompressionOptions, ImageFormat } from "@/types/image";

export interface Preset {
  id: string;
  name: string;
  hint: string;
  quality: number;
  format: ImageFormat;
  width?: number;
}

export const PRESETS: Preset[] = [
  { id: "web", name: "Web", hint: "WebP, original dimensions", quality: 82, format: "webp" },
  { id: "social", name: "Social", hint: "JPEG, up to 2048 px wide", quality: 85, format: "jpeg", width: 2048 },
  { id: "email", name: "Email", hint: "JPEG, up to 1200 px wide", quality: 75, format: "jpeg", width: 1200 },
  { id: "print", name: "Print", hint: "JPEG at high quality", quality: 95, format: "jpeg" },
  { id: "tiny", name: "Tiny", hint: "WebP, up to 1600 px wide", quality: 60, format: "webp", width: 1600 },
];

export const DEFAULT_OPTIONS: CompressionOptions = {
  format: "webp",
  mode: "quality",
  quality: 82,
  targetSizeUnit: "KB",
  maintainAspectRatio: true,
};

export function applyPreset(options: CompressionOptions, preset: Preset): CompressionOptions {
  return {
    ...options,
    mode: "quality",
    quality: preset.quality,
    format: preset.format,
    width: preset.width,
    height: undefined,
    maintainAspectRatio: true,
  };
}

export function findPreset(options: CompressionOptions): Preset | undefined {
  if (options.mode !== "quality" || options.height || !options.maintainAspectRatio) return undefined;
  return PRESETS.find(
    (p) => p.quality === options.quality && p.format === options.format && p.width === options.width,
  );
}
