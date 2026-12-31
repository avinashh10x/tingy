import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { LOADER_COUNT } from "@/components/workspace/StageLoader";
import { compressImage } from "@/lib/actions/compressImage";
import { MAX_FILES } from "@/lib/constants/limits";
import { DEFAULT_OPTIONS } from "@/lib/constants/presets";
import { settingsKey } from "@/lib/image-utils";
import { forgetImages, loadImages, saveImages } from "@/lib/saved-images";
import { BusyError, runQueue } from "@/lib/work-queue";
import type { CompressionOptions, QueuedImage } from "@/types/image";

/** Most images finish in well under a second. This keeps the loader from flickering. */
const LOADER_MIN_MS = 900;

export interface Batch {
  ids: Set<string>;
  /** Null until enough images are done to judge. */
  secondsLeft: number | null;
  pausedUntil: number | null;
  offline: boolean;
}

/** Fixed cost per image plus its weight. Used only to estimate the time left. */
const effort = (image: QueuedImage) => 1024 * 1024 + image.file.size;

const backOnline = (signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (navigator.onLine) return resolve();
    addEventListener("online", () => resolve(), { once: true, signal });
    signal.addEventListener("abort", () => resolve(), { once: true });
  });

/** Every loader appears once before any repeats, and never twice in a row. */
function shuffledLoaders(previous?: number) {
  const deck = Array.from({ length: LOADER_COUNT }, (_, i) => i);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck[0] === previous) deck.push(deck.shift()!);
  return deck;
}

function release(image: QueuedImage) {
  URL.revokeObjectURL(image.preview);
  if (image.result) URL.revokeObjectURL(image.result.url);
}

/** Finished images move to History. The rest have nothing to keep. */
async function putAway(images: QueuedImage[]) {
  const ids = new Set(images.map((i) => i.id));
  const saved = (await loadImages()).filter((image) => ids.has(image.id));
  await saveImages(saved.filter((image) => image.result).map((image) => ({ ...image, open: false })));
  await forgetImages(saved.filter((image) => !image.result).map((image) => image.id));
}

export function useImageCompression(startWith?: Partial<CompressionOptions>) {
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [options, setOptions] = useState<CompressionOptions>({ ...DEFAULT_OPTIONS, ...startWith });

  const [loader, setLoader] = useState<{ variant: number; holding: Set<string> }>({
    variant: 0,
    holding: new Set(),
  });

  const [batch, setBatch] = useState<Batch | null>(null);
  const stops = useRef(new Set<AbortController>());
  const deck = useRef<number[]>([]);
  const lastLoader = useRef<number | undefined>(undefined);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const imagesRef = useRef(images);
  const hasOwnSettings = useRef(startWith !== undefined);
  const controllers = useRef(new Map<string, AbortController>());

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    const running = controllers.current;
    const runs = stops.current;
    return () => {
      clearTimeout(holdTimer.current);
      runs.forEach((c) => c.abort());
      running.forEach((c) => c.abort());
      imagesRef.current.forEach(release);
    };
  }, []);

  // Bring back what this browser saved during the past week.
  useEffect(() => {
    let cancelled = false;
    loadImages().then((all) => {
      const saved = all.filter((image) => image.open !== false);
      if (cancelled || saved.length === 0) return;
      const restored = saved.slice(-MAX_FILES).map<QueuedImage>(({ id, file, addedAt, result }) => ({
        id,
        file,
        addedAt,
        preview: URL.createObjectURL(file),
        status: result ? "completed" : "idle",
        progress: 0,
        result: result && { ...result, url: URL.createObjectURL(result.blob) },
      }));
      setImages((all) => [...restored, ...all].slice(0, MAX_FILES));
      const last = saved.findLast((image) => image.options);
      // A page made for one job keeps its own settings.
      if (last?.options && !hasOwnSettings.current) setOptions(last.options);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const key = settingsKey(options);
  const isProcessing = images.some((i) => i.status === "queued" || i.status === "processing");
  const pending = images.filter((i) => i.result?.settingsKey !== key || i.status === "error");
  const selected = images.find((i) => i.id === selectedId) ?? images[0];

  const showLoader =
    selected !== undefined &&
    (selected.status === "queued" || selected.status === "processing" || loader.holding.has(selected.id));

  const patch = useCallback((id: string, change: Partial<QueuedImage>) => {
    setImages((all) => all.map((i) => (i.id === id ? { ...i, ...change } : i)));
  }, []);

  const addImages = useCallback((files: File[]) => {
    const room = MAX_FILES - imagesRef.current.length;
    const accepted = files.slice(0, Math.max(0, room));
    if (accepted.length < files.length) {
      toast.error(`You can work on ${MAX_FILES} images at a time.`, {
        description: `${files.length - accepted.length} not added.`,
      });
    }
    if (accepted.length === 0) return;
    const now = Date.now();
    const added = accepted.map<QueuedImage>((file, i) => ({
      id: crypto.randomUUID(),
      file,
      addedAt: now + i,
      preview: URL.createObjectURL(file),
      status: "idle",
      progress: 0,
    }));
    setImages((all) => [...all, ...added]);
    setSelectedId(added[0].id);
    saveImages(added.map(({ id, file, addedAt }) => ({ id, file, addedAt })));
  }, []);

  const removeImage = useCallback((id: string) => {
    controllers.current.get(id)?.abort();
    const image = imagesRef.current.find((i) => i.id === id);
    if (image) release(image);
    if (image) putAway([image]);
    setImages((all) => all.filter((i) => i.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    stops.current.forEach((c) => c.abort());
    controllers.current.forEach((c) => c.abort());
    imagesRef.current.forEach(release);
    putAway(imagesRef.current);
    setImages([]);
    setSelectedId(null);
  }, []);

  /** Ends the run. What is finished stays, the rest goes back to how it was. */
  const stop = () => {
    stops.current.forEach((c) => c.abort());
    controllers.current.forEach((c) => c.abort());
    setImages((all) =>
      all.map((i) =>
        i.status === "queued" || i.status === "processing"
          ? { ...i, status: i.result ? "completed" : "idle", progress: 0 }
          : i,
      ),
    );
  };

  const compress = async (queue: QueuedImage[]) => {
    if (queue.length === 0) return;
    // The one on screen comes first, then the lightest, so results show up early.
    const ordered = [...queue].sort(
      (a, b) => Number(b.id === selected?.id) - Number(a.id === selected?.id) || a.file.size - b.file.size,
    );
    const jobs = ordered.map((image) => {
      const controller = new AbortController();
      controllers.current.set(image.id, controller);
      return { image, signal: controller.signal };
    });
    const ids = new Set(queue.map((i) => i.id));
    const run = new AbortController();
    stops.current.add(run);

    if (deck.current.length === 0) deck.current = shuffledLoaders(lastLoader.current);
    const variant = deck.current.shift() ?? 0;
    lastLoader.current = variant;
    setLoader({ variant, holding: ids });
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => setLoader({ variant, holding: new Set() }), LOADER_MIN_MS);

    setBatch((current) => ({
      ids: isProcessing && current ? new Set([...current.ids, ...ids]) : ids,
      secondsLeft: null,
      pausedUntil: null,
      offline: false,
    }));
    setImages((all) =>
      all.map((i) => (ids.has(i.id) ? { ...i, status: "queued", progress: 0, error: undefined } : i)),
    );

    const startedAt = Date.now();
    let effortLeft = ordered.reduce((sum, image) => sum + effort(image), 0);
    let effortDone = 0;
    let finished = 0;
    const count = (image: QueuedImage) => {
      effortLeft -= effort(image);
      effortDone += effort(image);
      if (++finished < 3) return;
      const secondsLeft = ((Date.now() - startedAt) / 1000) * (effortLeft / effortDone);
      setBatch((current) => current && { ...current, secondsLeft });
    };

    const fail = (image: QueuedImage, message: string) => {
      if (image.result) URL.revokeObjectURL(image.result.url);
      patch(image.id, { status: "error", result: undefined, error: message });
      count(image);
    };

    const runJob = async ({ image, signal }: (typeof jobs)[number]) => {
      if (signal.aborted) return;
      const { id, file, addedAt } = image;
      patch(id, { status: "processing" });
      try {
        const output = await compressImage(file, options, {
          signal,
          onProgress: (progress) => patch(id, { progress }),
        });
        if (signal.aborted) return;

        // Same format, same size in pixels, no lighter: the original was already as good.
        const keptOriginal =
          output.blob.size >= file.size &&
          file.type === `image/${options.format}` &&
          !output.resized;
        const blob = keptOriginal ? file : output.blob;

        if (image.result) URL.revokeObjectURL(image.result.url);
        const result = { ...output, blob, format: options.format, mode: options.mode, keptOriginal, settingsKey: key };
        patch(id, { status: "completed", result: { ...result, url: URL.createObjectURL(blob) } });
        saveImages([{ id, file, addedAt, options, result }]);
        count(image);
      } catch (error) {
        if (signal.aborted) return;
        if (error instanceof BusyError) {
          patch(id, { status: "queued", progress: 0 });
          if (!navigator.onLine) {
            setBatch((current) => current && { ...current, offline: true });
            await backOnline(signal);
            setBatch((current) => current && { ...current, offline: false });
          }
          throw error;
        }
        fail(image, error instanceof Error ? error.message : "This image could not be compressed.");
      }
    };

    await runQueue(jobs, runJob, {
      signal: run.signal,
      onPause: (pausedUntil) => setBatch((current) => current && { ...current, pausedUntil }),
      onGiveUp: ({ image }, error) => fail(image, error.message),
    });
    stops.current.delete(run);
  };

  // List rows only redraw when their own image changes, so they need a retry that stays the same.
  const latest = useRef(compress);
  useEffect(() => {
    latest.current = compress;
  });
  const retry = useCallback((image: QueuedImage) => void latest.current([image]), []);

  return {
    images,
    selected,
    options,
    isProcessing,
    loader: showLoader ? loader.variant : null,
    pending,
    setOptions,
    select: setSelectedId,
    addImages,
    removeImage,
    clearAll,
    compressPending: () => compress(pending),
    retry,
    stop,
    batch,
  };
}
