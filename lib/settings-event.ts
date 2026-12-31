import type { CompressionOptions } from "@/types/image";

const EVENT = "tingy:settings";

/** Lets sections further down the page fill in the tool's settings. */
export function sendSettings(settings: Partial<CompressionOptions>) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: settings }));
}

export function onSettings(listener: (settings: Partial<CompressionOptions>) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<Partial<CompressionOptions>>).detail);
  window.addEventListener(EVENT, handle);
  return () => window.removeEventListener(EVENT, handle);
}
