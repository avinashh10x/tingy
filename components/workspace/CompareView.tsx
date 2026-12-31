"use client";

import { ChevronsLeftRight } from "lucide-react";
import { animate, AnimatePresence, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import type { QueuedImage } from "@/types/image";
import { StageLoader } from "./StageLoader";

interface CompareViewProps {
  image: QueuedImage;
  /** Which loader to show, or null when there is nothing to wait for. */
  loader: number | null;
  isDragActive: boolean;
}

export function CompareView({ image, loader, isDragActive }: CompareViewProps) {
  const { result, preview, file } = image;
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const position = useMotionValue(100);
  const left = useMotionTemplate`${position}%`;
  const clipPath = useMotionTemplate`inset(0 calc(100% - ${position}%) 0 0)`;
  const [rounded, setRounded] = useState(100);
  const loading = loader !== null;
  const resultUrl = loading ? undefined : result?.url;

  useMotionValueEvent(position, "change", (value) => setRounded(Math.round(value)));

  // A new result is wiped into view, which also shows that the handle moves.
  useEffect(() => {
    if (!resultUrl) return;
    position.set(100);
    const controls = animate(position, 50, {
      duration: reduced ? 0 : 0.9,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [resultUrl, position, reduced]);

  const moveTo = (clientX: number) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    position.stop();
    position.set(Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100)));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!result || loading) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const targets: Record<string, number> = {
      ArrowLeft: position.get() - 5,
      ArrowRight: position.get() + 5,
      Home: 0,
      End: 100,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    position.stop();
    position.set(Math.min(100, Math.max(0, target)));
  };

  return (
    <div className="flex flex-col p-3 pb-0 lg:min-h-0 lg:flex-1">
      <div
        ref={stage}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => {
          if (result && event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event.clientX);
        }}
        className={cn(
          "relative bg-ground h-[42svh] min-h-[240px] touch-pan-y overflow-hidden rounded-xl select-none lg:h-auto lg:flex-1",
          result && !loading && "cursor-ew-resize",
        )}
      >
        {result && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.url}
            alt={`${file.name}, compressed`}
            draggable={false}
            className="absolute inset-0 size-full object-contain"
          />
        )}
        <motion.div className="absolute inset-0 bg-ground" style={{ clipPath }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt={result ? `${file.name}, original` : file.name}
            draggable={false}
            className="absolute inset-0 size-full object-contain"
          />
        </motion.div>

        {result && !loading && (
          <>
            <StageLabel className="left-3" hidden={rounded < 18}>
              Original
            </StageLabel>
            <StageLabel className="right-3" hidden={rounded > 82}>
              {result.keptOriginal ? "Kept original" : "Compressed"}
            </StageLabel>
            <motion.div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left }}>
              <div
                role="slider"
                tabIndex={0}
                aria-label="Compare original and compressed"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={rounded}
                aria-valuetext={`${rounded}% original`}
                onKeyDown={onKeyDown}
                className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#12161c] transition-transform duration-150 hover:scale-105 active:scale-95"
              >
                <ChevronsLeftRight className="size-[18px]" aria-hidden="true" />
              </div>
            </motion.div>
          </>
        )}

        <AnimatePresence>
          {loading && (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 grid place-items-center bg-ground/95"
            >
              <StageLoader variant={loader} progress={image.progress} />
            </motion.div>
          )}
        </AnimatePresence>

        {isDragActive && (
          <div className="absolute inset-0 grid place-items-center bg-surface/90 text-lg font-medium">
            Let go to add them
          </div>
        )}
      </div>
    </div>
  );
}

function StageLabel({ className, hidden, children }: { className: string; hidden: boolean; children: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute bottom-3 rounded-md bg-surface px-2 py-1 text-xs font-medium transition-opacity duration-150",
        hidden && "opacity-0",
        className,
      )}
    >
      {children}
    </span>
  );
}
