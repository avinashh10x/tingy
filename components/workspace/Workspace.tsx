"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useCallback, useEffect } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { toast } from "sonner";
import { useImageCompression } from "@/hooks/useImageCompression";
import { MAX_FILE_SIZE, MIME_TYPES } from "@/lib/constants/limits";
import { pickedQuality } from "@/lib/image-utils";
import { onSettings } from "@/lib/settings-event";
import type { CompressionOptions } from "@/types/image";
import { ActionBar } from "./ActionBar";
import { CompareView } from "./CompareView";
import { EmptyCanvas } from "./EmptyCanvas";
import { FileList } from "./FileList";
import { SettingsPanel } from "./SettingsPanel";

const ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/avif": [".avif"],
};

function reportRejected(rejections: FileRejection[]) {
  const tooBig = rejections.filter((r) => r.errors.some((e) => e.code === "file-too-large")).length;
  const wrongType = rejections.length - tooBig;
  if (tooBig) {
    toast.error(tooBig === 1 ? "One image is over 20 MB." : `${tooBig} images are over 20 MB.`);
  }
  if (wrongType) {
    toast.error(
      wrongType === 1 ? "One file is not a supported image." : `${wrongType} files are not supported images.`,
      { description: "Tingy reads JPG, PNG, WebP and AVIF." },
    );
  }
}

export function Workspace({ settings }: { settings?: Partial<CompressionOptions> }) {
  const studio = useImageCompression(settings);
  const { images, selected, addImages, setOptions } = studio;

  useEffect(() => onSettings((settings) => setOptions((current) => ({ ...current, ...settings }))), [setOptions]);

  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      if (rejected.length) reportRejected(rejected);
      if (accepted.length) addImages(accepted);
    },
    [addImages],
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_FILE_SIZE,
    noClick: true,
    noKeyboard: true,
  });

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length === 0) return;
      const usable = files.filter((f) => MIME_TYPES.includes(f.type) && f.size <= MAX_FILE_SIZE);
      if (usable.length) addImages(usable);
      if (usable.length < files.length) toast.error("That pasted file is not supported.");
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [addImages]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        {...getRootProps()}
        className="grid flex-1 gap-3 max-lg:content-start lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_336px] lg:grid-rows-[minmax(0,1fr)]"
      >
        <input {...getInputProps({ "aria-label": "Choose images" })} />

        <div className="flex min-w-0 flex-col overflow-hidden rounded-panel bg-surface lg:min-h-0">
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div
                key="files"
                className="flex flex-col lg:min-h-0 lg:flex-1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <CompareView key={selected.id} image={selected} loader={studio.loader} isDragActive={isDragActive} />
                <FileList
                  images={images}
                  selectedId={selected.id}
                  onSelect={studio.select}
                  onRemove={studio.removeImage}
                  onRetry={studio.retry}
                  onAdd={open}
                />
              </motion.div>
            ) : (
              <motion.div key="empty" className="flex flex-1 flex-col" exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <EmptyCanvas isDragActive={isDragActive} onBrowse={open} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="flex flex-col rounded-panel bg-surface lg:min-h-0 lg:overflow-hidden" aria-label="Settings">
          <h2 className="sr-only">Settings</h2>
          <SettingsPanel
            options={studio.options}
            autoQuality={selected?.result?.format === studio.options.format ? pickedQuality(selected.result) : undefined}
            onChange={studio.setOptions}
          />
          <ActionBar
              images={images}
              pendingCount={studio.pending.length}
              onlyFailed={studio.pending.every((i) => i.status === "error")}
              isProcessing={studio.isProcessing}
              needsTargetSize={studio.options.mode === "target" && !studio.options.targetSize}
              onCompress={studio.compressPending}
              onStop={studio.stop}
              batch={studio.batch}
              onClear={() => {
                const moved = images.filter((i) => i.result).length;
                studio.clearAll();
                if (moved) toast.success(moved === 1 ? "Moved to History" : `${moved} images moved to History`);
              }}
            />
        </aside>
      </div>
    </MotionConfig>
  );
}
