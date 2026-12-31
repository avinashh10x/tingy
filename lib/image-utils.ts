import type { CompressionOptions, CompressionResult, ImageFormat } from "@/types/image";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1000) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function savingsPercent(original: number, compressed: number): number {
  if (original <= 0) return 0;
  return Math.round(((original - compressed) / original) * 100);
}

export function targetBytes(options: CompressionOptions): number | undefined {
  if (options.mode !== "target" || !options.targetSize) return undefined;
  const unit = options.targetSizeUnit === "MB" ? 1024 * 1024 : 1024;
  return Math.max(1024, Math.round(options.targetSize * unit));
}

export function settingsKey(o: CompressionOptions): string {
  const amount = o.mode === "auto" ? "auto" : o.mode === "target" ? `t${targetBytes(o)}` : `q${o.quality}`;
  return [o.format, amount, o.width ?? "", o.height ?? "", o.maintainAspectRatio].join("|");
}

/** The quality Auto settled on. Nothing for other modes, or when the original was handed back. */
export function pickedQuality(result?: Omit<CompressionResult, "url">): number | undefined {
  return result?.mode === "auto" && !result.keptOriginal ? result.quality : undefined;
}

export function downloadName(originalName: string, format: ImageFormat): string {
  const base = originalName
    .replace(/\.[^/.]+$/, "")
    .replace(/[\\/:*?"<>|]/g, "_")
    .trim();
  return `${base || "image"}-tingy.${format === "jpeg" ? "jpg" : format}`;
}

/** Two photos can share a name. Without this, one would overwrite the other in a ZIP. */
export function uniqueNames(names: string[]): string[] {
  const used = new Set<string>();
  return names.map((name) => {
    const dot = name.lastIndexOf(".");
    let candidate = name;
    for (let n = 2; used.has(candidate.toLowerCase()); n++) {
      candidate = `${name.slice(0, dot)} (${n})${name.slice(dot)}`;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Downloads one file as it is, or several as a ZIP. */
export async function saveAll(done: { file: File; result: { blob: Blob; format: ImageFormat } }[]) {
  const names = uniqueNames(done.map((d) => downloadName(d.file.name, d.result.format)));
  if (done.length === 1) return saveBlob(done[0].result.blob, names[0]);
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  done.forEach((d, i) => zip.file(names[i], d.result.blob));
  saveBlob(await zip.generateAsync({ type: "blob" }), "tingy-images.zip");
}
