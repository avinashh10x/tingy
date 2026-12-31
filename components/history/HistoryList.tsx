"use client";

import { Download, Trash2 } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Thumb } from "@/components/Thumb";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Hint } from "@/components/ui/hint";
import { downloadName, formatBytes, pickedQuality, saveAll, saveBlob, savingsPercent } from "@/lib/image-utils";
import { forgetImages, KEEP_DAYS, loadImages, saveImages, type SavedImage } from "@/lib/saved-images";

const DAY = 24 * 60 * 60 * 1000;

type Done = SavedImage & { result: NonNullable<SavedImage["result"]> };

function dayName(time: number) {
  const start = new Date().setHours(0, 0, 0, 0);
  if (time >= start) return "Today";
  if (time >= start - DAY) return "Yesterday";
  return new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(time);
}

export function HistoryList() {
  const [images, setImages] = useState<Done[] | null>(null);
  const [zipping, setZipping] = useState(false);

  // Reads again whenever the tab is looked at, so work done in another tab shows up.
  useEffect(() => {
    let cancelled = false;
    const read = async () => {
      if (document.visibilityState !== "visible") return;
      const all = await loadImages();
      if (!cancelled) setImages(all.filter((i): i is Done => Boolean(i.result)).reverse());
    };
    void read();
    document.addEventListener("visibilitychange", read);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", read);
    };
  }, []);

  const days = useMemo(() => {
    const groups = new Map<string, Done[]>();
    for (const image of images ?? []) {
      const day = dayName(image.addedAt);
      groups.set(day, [...(groups.get(day) ?? []), image]);
    }
    return [...groups];
  }, [images]);

  const saved = (images ?? []).reduce((sum, i) => sum + i.file.size - i.result.blob.size, 0);

  const remove = (gone: Done[]) => {
    const ids = new Set(gone.map((i) => i.id));
    forgetImages([...ids]);
    setImages((all) => all?.filter((i) => !ids.has(i.id)) ?? null);
  };

  const downloadAll = async () => {
    setZipping(true);
    try {
      await saveAll((images ?? []).map(({ file, result }) => ({ file, result })));
    } catch (error) {
      console.error("ZIP failed", error);
      toast.error("The ZIP could not be made.", { description: "You can still download each image." });
    } finally {
      setZipping(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-x-10 gap-y-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-4xl font-medium tracking-[-0.03em] sm:text-5xl">History</h1>
          <Hint about="history">
            Saved only in this browser. We can&apos;t see it. On a shared computer, press Delete all when you are done.
          </Hint>
        </div>
        <p className="max-w-[44ch] text-lg text-muted lg:text-right">
          Every image you compress is saved here for {KEEP_DAYS} days, even if you didn&apos;t download it.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xl font-medium tracking-tight" aria-live="polite">
          {images === null
            ? "Looking for your images"
            : images.length === 0
              ? "Nothing here yet"
              : `${images.length === 1 ? "1 image" : `${images.length} images`}${saved > 0 ? `, ${formatBytes(saved)} lighter` : ""}`}
        </p>
        {images && images.length > 0 && (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => remove(images)}>
              Delete all
            </Button>
            <Button onClick={downloadAll} disabled={zipping}>
              <Download aria-hidden="true" />
              {zipping ? "Packing" : "Download all"}
            </Button>
          </div>
        )}
      </div>

      {images?.length === 0 && (
        <ButtonLink href="/" className="mt-6">
          Compress an image
        </ButtonLink>
      )}

      <div className="mt-8 space-y-10">
        {days.map(([day, group]) => (
          <section key={day}>
            <h2 className="mb-3 text-xl font-medium tracking-tight">{day}</h2>
            <ul className="rounded-panel bg-surface p-2">
              <AnimatePresence initial={false}>
                {group.map((image) => (
                  <motion.li
                    key={image.id}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <Row image={image} onRemove={() => remove([image])} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        ))}
      </div>
    </MotionConfig>
  );
}

function Row({ image, onRemove }: { image: Done; onRemove: () => void }) {
  const router = useRouter();
  const { file, result } = image;
  const [now] = useState(() => Date.now());
  const quality = pickedQuality(result);
  const change = savingsPercent(file.size, result.blob.size);
  const daysLeft = Math.max(1, Math.ceil(KEEP_DAYS - (now - image.addedAt) / DAY));

  const reopen = async () => {
    await saveImages([{ ...image, open: true }]);
    router.push("/");
  };

  return (
    <div className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-ground sm:gap-4">
      <span className="size-14 shrink-0 overflow-hidden rounded-control bg-well">
        <Thumb image={result.blob} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{downloadName(file.name, result.format)}</p>
        <p className="text-sm text-muted tabular-nums">
          {formatBytes(file.size)} → <span className="text-ink">{formatBytes(result.blob.size)}</span>
          {change > 0 && <span className="ml-2 font-medium whitespace-nowrap text-data">-{change}%</span>}
          {quality && <span className="ml-2 whitespace-nowrap max-sm:hidden">{quality === 100 ? "Lossless" : `Quality ${quality}`}</span>}
        </p>
      </div>
      <span className="text-sm text-muted max-md:hidden">
        {daysLeft === 1 ? "1 day left" : `${daysLeft} days left`}
      </span>
      <Button variant="ghost" onClick={reopen} className="max-sm:hidden" aria-label={`Open ${file.name} in the tool`}>
        Open
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => saveBlob(result.blob, downloadName(file.name, result.format))}
        aria-label={`Download ${file.name}`}
      >
        <Download aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onRemove} aria-label={`Delete ${file.name}`}>
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  );
}
