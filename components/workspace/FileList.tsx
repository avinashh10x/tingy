"use client";

import { Download, Plus, RotateCw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { memo } from "react";
import { Thumb } from "@/components/Thumb";
import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/hint";
import { MAX_FILES } from "@/lib/constants/limits";
import { downloadName, formatBytes, pickedQuality, saveBlob, savingsPercent } from "@/lib/image-utils";
import { cn } from "@/lib/utils";
import type { QueuedImage } from "@/types/image";

interface FileListProps {
  images: QueuedImage[];
  selectedId: string;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onRetry: (image: QueuedImage) => void;
  onAdd: () => void;
}

export function FileList({ images, selectedId, onSelect, onRemove, onRetry, onAdd }: FileListProps) {
  return (
    <section aria-label="Your images" className="shrink-0 p-3">
      <div className="mb-1 flex items-center justify-between pl-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-sm font-medium">
            {images.length} {images.length === 1 ? "image" : "images"}
          </h2>
          <Hint about="saved images">
            Saved in this browser for 7 days. You can find them in History.
          </Hint>
        </div>
        <div className="flex items-center">
          <Link href="/history" className="rounded-control px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink">
            History
          </Link>
          <Button variant="ghost" onClick={onAdd} disabled={images.length >= MAX_FILES}>
            <Plus aria-hidden="true" />
            Add more
          </Button>
        </div>
      </div>
      <ul className="max-h-[340px] overflow-y-auto lg:max-h-[min(30svh,300px)]">
        <AnimatePresence initial={false}>
          {images.map((image) => (
            <motion.li
              key={image.id}
              layout={images.length > 30 ? false : "position"}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <Row
                image={image}
                selected={image.id === selectedId}
                onSelect={onSelect}
                onRemove={onRemove}
                onRetry={onRetry}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}

interface RowProps {
  image: QueuedImage;
  selected: boolean;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onRetry: (image: QueuedImage) => void;
}

const Row = memo(function Row({ image, selected, onSelect, onRemove, onRetry }: RowProps) {
  const { file, result, status, error } = image;
  const note = rowNote(image);
  const quality = pickedQuality(result);

  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-control pr-1 transition-colors duration-150",
        selected ? "bg-ground" : "hover:bg-ground/60",
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(image.id)}
        aria-pressed={selected}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-control p-2 text-left -outline-offset-2"
      >
        <span className="size-11 shrink-0 overflow-hidden rounded-md bg-well">
          <Thumb image={image.file} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-col text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <span className="truncate font-medium">{file.name}</span>
            <span className="shrink-0 text-xs text-muted tabular-nums sm:text-sm">
              {formatBytes(file.size)}
              {result && <span className="text-ink"> → {formatBytes(result.blob.size)}</span>}
            </span>
          </span>
          <SizeBar image={image} />
          {note && (
            <span
              role={status === "error" ? "alert" : undefined}
              className={cn("mt-1.5 block text-xs", error ? "text-danger" : "text-caution")}
            >
              {note}
            </span>
          )}
        </span>
        <span className="flex w-12 shrink-0 flex-col items-end text-sm font-medium whitespace-nowrap text-data tabular-nums sm:w-16">
          {result && result.blob.size < file.size && <span>-{savingsPercent(file.size, result.blob.size)}%</span>}
          {quality && <span className="text-[11px] leading-4 font-normal text-muted sm:text-xs">{quality === 100 ? "Lossless" : `Quality ${quality}`}</span>}
        </span>
      </button>

      {status === "error" && (
        <Button variant="ghost" size="icon" onClick={() => onRetry(image)} aria-label={`Try ${file.name} again`}>
          <RotateCw aria-hidden="true" />
        </Button>
      )}
      {status === "completed" && result && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => saveBlob(result.blob, downloadName(file.name, result.format))}
          aria-label={`Download ${file.name}`}
        >
          <Download aria-hidden="true" />
        </Button>
      )}
      <Button variant="ghost" size="icon" onClick={() => onRemove(image.id)} aria-label={`Remove ${file.name}`}>
        <X aria-hidden="true" />
      </Button>
    </div>
  );
});

function rowNote({ status, progress, error, result, file }: QueuedImage): string | null {
  if (status === "error") return error ?? "This image could not be compressed.";
  if (status === "processing" && progress > 0 && progress < 100) return `Uploading, ${progress}%`;
  if (!result || status !== "completed") return null;
  if (!result.targetMet && result.keptOriginal) return "We couldn't get under your limit, so we kept your original.";
  if (result.keptOriginal) return "These settings didn't make it smaller, so we kept your original.";
  if (!result.targetMet) return "This is as small as it goes at this size. Try a smaller width.";
  if (result.blob.size > file.size) return "This came out larger. Try WebP or a lower quality.";
  return null;
}

/** The track is the original weight. The fill shrinks to what is left of it. */
function SizeBar({ image: { file, result, status } }: { image: QueuedImage }) {
  const busy = status === "processing";
  const smaller = result && result.blob.size < file.size;
  const share = result && !busy ? Math.min(1, result.blob.size / file.size) : 1;
  return (
    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-well" aria-hidden="true">
      <motion.span
        className="block h-full origin-left"
        initial={false}
        animate={{ scaleX: share }}
        transition={{ type: "spring", stiffness: 170, damping: 22 }}
      >
        <span
          className={cn(
            "block h-full origin-left rounded-full transition-colors duration-300",
            busy && "squeezing",
            busy || smaller ? "bg-data" : "bg-muted/45",
            status === "error" && "bg-danger",
          )}
        />
      </motion.span>
    </span>
  );
}
