import type { CompressionOptions, CompressionResult } from "@/types/image";

/** Images stay in the visitor's own browser for this long, counted from when they were added. */
export const KEEP_DAYS = 7;
const KEEP_MS = KEEP_DAYS * 24 * 60 * 60 * 1000;
const STORE = "images";

export interface SavedImage {
  id: string;
  file: File;
  addedAt: number;
  /** False once it has left the tool. It then shows only in History. */
  open?: boolean;
  /** The settings and the outcome, once it has been compressed. */
  options?: CompressionOptions;
  result?: Omit<CompressionResult, "url">;
}

let opening: Promise<IDBDatabase> | undefined;

function open() {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("tingy", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening;
}

async function write(change: (store: IDBObjectStore) => void) {
  try {
    const db = await open();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      change(tx.objectStore(STORE));
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } catch (error) {
    // Private windows and full disks can refuse. The tool works the same without it.
    console.warn("Images could not be saved in this browser", error);
  }
}

export const saveImages = (images: SavedImage[]) => write((store) => images.forEach((image) => store.put(image)));

export const forgetImages = (ids: string[]) => write((store) => ids.forEach((id) => store.delete(id)));

/** Returns what is still within its week, oldest first, and deletes the rest. */
export async function loadImages(): Promise<SavedImage[]> {
  try {
    const db = await open();
    const all = await new Promise<SavedImage[]>((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const oldest = Date.now() - KEEP_MS;
    const expired = all.filter((image) => image.addedAt < oldest);
    if (expired.length) await forgetImages(expired.map((image) => image.id));
    return all.filter((image) => image.addedAt >= oldest).sort((a, b) => a.addedAt - b.addedAt);
  } catch (error) {
    console.warn("Saved images could not be read", error);
    return [];
  }
}
