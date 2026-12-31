"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BatchProgress } from "./BatchProgress";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Button } from "@/components/ui/button";
import { formatBytes, saveAll, savingsPercent } from "@/lib/image-utils";
import type { Batch } from "@/hooks/useImageCompression";
import type { QueuedImage } from "@/types/image";

interface ActionBarProps {
  images: QueuedImage[];
  pendingCount: number;
  /** Everything still pending has already failed once. */
  onlyFailed: boolean;
  isProcessing: boolean;
  needsTargetSize: boolean;
  onCompress: () => void;
  onClear: () => void;
  onStop: () => void;
  batch: Batch | null;
}

export function ActionBar({ images, pendingCount, onlyFailed, isProcessing, needsTargetSize, onCompress, onClear, onStop, batch }: ActionBarProps) {
  const [zipping, setZipping] = useState(false);
  const done = images.flatMap((i) => (i.result && i.status === "completed" ? [{ file: i.file, result: i.result }] : []));
  const before = done.reduce((sum, d) => sum + d.file.size, 0);
  const after = done.reduce((sum, d) => sum + d.result.blob.size, 0);
  const saved = savingsPercent(before, after);
  const mbLighter = (before - after) / 1024 / 1024;
  // What a visitor feels: 10 Mbps is a middling phone connection.
  const secondsFaster = Math.round((mbLighter * 8.39) / 10);

  const running = isProcessing && batch ? images.filter((i) => batch.ids.has(i.id)) : [];
  const ready = running.filter((i) => i.status === "completed" || i.status === "error");
  const readySaved = ready.reduce((sum, i) => sum + (i.result ? i.file.size - i.result.blob.size : 0), 0);
  useTabTitle(isProcessing && running.length > 1 ? `${ready.length} of ${running.length} done` : null);

  const count = (n: number) => (n === 1 ? "1 image" : `${n} images`);

  // One bad file should not take the main button away from the finished ones.
  const compressFirst = pendingCount > 0 && !(onlyFailed && done.length > 0);
  const compressLabel = needsTargetSize
    ? "Enter a max file size"
    : onlyFailed
      ? `Try ${count(pendingCount)} again`
      : done.length > 0
        ? `Compress ${count(pendingCount)} with these settings`
        : `Compress ${count(pendingCount)}`;

  if (images.length === 0) {
    return (
      <div className="hidden border-t border-line p-4 lg:block">
        <p className="mb-3 text-sm text-muted">Nothing to compress yet</p>
        <Button size="lg" className="w-full" disabled>
          Compress
        </Button>
      </div>
    );
  }

  const download = async () => {
    setZipping(done.length > 1);
    try {
      await saveAll(done);
    } catch (error) {
      console.error("ZIP failed", error);
      toast.error("The ZIP could not be made.", { description: "You can still download each image." });
    } finally {
      setZipping(false);
    }
  };

  return (
    <div
      data-action-bar
      className="shrink-0 border-t border-line bg-surface p-4 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:pb-3 lg:rounded-b-panel short:p-3"
    >
      <div aria-live="polite">
        {!isProcessing && done.length > 0 && (
          <div className="mb-4 short:mb-2">
          <div className="flex items-end justify-between">
            <p className="text-3xl font-medium tracking-tight">
              {saved >= 0 ? (
                <>
                  <AnimatedNumber value={saved} />% <span className="text-base text-muted">smaller</span>
                </>
              ) : (
                <>
                  <AnimatedNumber value={-saved} />% <span className="text-base text-muted">larger</span>
                </>
              )}
            </p>
            <p className="pb-0.5 text-sm text-muted tabular-nums">
              {formatBytes(before)} → <span className="text-ink">{formatBytes(after)}</span>
            </p>
          </div>
          {secondsFaster >= 1 && (
            <p className="mt-1 text-sm text-muted">
              Loads {secondsFaster} s faster on a 10 Mbps connection
            </p>
          )}
          </div>
        )}
      </div>

      {isProcessing ? (
        <>
          {batch && running.length > 1 && <BatchProgress batch={batch} done={ready.length} total={running.length} saved={readySaved} />}
          <Button size="lg" className="w-full" onClick={download} disabled={done.length === 0 || zipping}>
            <Download aria-hidden="true" />
            {zipping ? "Packing the ZIP" : done.length === 0 ? running.length > 1 ? "First one is on its way" : "Compressing" : `Download ${done.length} ready`}
          </Button>
        </>
      ) : compressFirst ? (
        <Button size="lg" className="w-full" onClick={onCompress} disabled={needsTargetSize}>
          {compressLabel}
        </Button>
      ) : (
        <Button size="lg" className="w-full" onClick={download} disabled={zipping}>
          <Download aria-hidden="true" />
          {zipping ? "Packing the ZIP" : done.length === 1 ? "Download" : `Download ${done.length} as ZIP`}
        </Button>
      )}

      <div className="mt-2 flex gap-2">
        {!isProcessing && pendingCount > 0 && done.length > 0 && (
          <Button
            variant="secondary"
            className="flex-1"
            onClick={compressFirst ? download : onCompress}
            disabled={compressFirst ? zipping : needsTargetSize}
          >
            {compressFirst ? `Download ${count(done.length)}` : compressLabel}
          </Button>
        )}
        <Button variant="ghost" className="flex-1" onClick={isProcessing ? onStop : onClear}>
          {isProcessing ? "Stop" : "Start over"}
        </Button>
      </div>
    </div>
  );
}

/** Shows progress in the browser tab, for people who switch away while it works. */
function useTabTitle(title: string | null) {
  useEffect(() => {
    if (!title) return;
    const original = document.title;
    document.title = `${title} | Tingy`;
    return () => {
      document.title = original;
    };
  }, [title]);
}
