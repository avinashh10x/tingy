"use client";

import { ChevronsLeftRight } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { animate, motion, useInView, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

interface CompareSliderProps {
  before: StaticImageData;
  after: StaticImageData;
  beforeLabel: string;
  afterLabel: string;
  alt: string;
  /** Which part stays in view when the picture is cropped. */
  position?: string;
}

const clamp = (value: number) => Math.min(100, Math.max(0, value));

export function CompareSlider({ before, after, beforeLabel, afterLabel, alt, position = "50% 50%" }: CompareSliderProps) {
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const split = useMotionValue(50);
  const left = useMotionTemplate`${split}%`;
  const clipPath = useMotionTemplate`inset(0 calc(100% - ${split}%) 0 0)`;
  const [rounded, setRounded] = useState(50);

  useMotionValueEvent(split, "change", (value) => setRounded(Math.round(value)));

  // One slow sweep the first time it is seen shows that the handle moves.
  useEffect(() => {
    if (!seen || reduced) return;
    const controls = animate(split, [50, 78, 50], { duration: 1.6, ease: "easeInOut" });
    return () => controls.stop();
  }, [seen, reduced, split]);

  const moveTo = (clientX: number) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    split.stop();
    split.set(clamp(((clientX - box.left) / box.width) * 100));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const targets: Record<string, number> = {
      ArrowLeft: split.get() - 5,
      ArrowDown: split.get() - 5,
      ArrowRight: split.get() + 5,
      ArrowUp: split.get() + 5,
      Home: 0,
      End: 100,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    split.stop();
    split.set(clamp(target));
  };

  // Served as they are, so what you compare is the file Tingy made.
  // Lazy loading skips a picture that is fully covered, so it stops once the slider has been seen.
  const picture = { fill: true, loading: seen ? ("eager" as const) : ("lazy" as const), unoptimized: true, placeholder: "blur" as const, draggable: false, className: "object-cover", style: { objectPosition: position } };

  return (
    <div
      ref={stage}
      onPointerDown={onPointerDown}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event.clientX);
      }}
      className="relative aspect-[3/2] w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-xl bg-well select-none"
    >
      <Image key={after.src} src={after} alt={`${alt}, compressed`} {...picture} />
      <motion.div className="absolute inset-0" style={{ clipPath }}>
        <Image key={before.src} src={before} alt={`${alt}, original`} {...picture} />
      </motion.div>

      <Label className="left-3" hidden={rounded < 25}>
        {beforeLabel}
      </Label>
      <Label className="right-3" hidden={rounded > 75}>
        {afterLabel}
      </Label>

      <motion.div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left }}>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Compare before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rounded}
          aria-valuetext={`${rounded}% original`}
          onKeyDown={onKeyDown}
          className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-white text-[#12161c] transition-transform duration-150 hover:scale-105 active:scale-95"
        >
          <ChevronsLeftRight className="size-5" aria-hidden="true" />
        </div>
      </motion.div>
    </div>
  );
}

function Label({ className, hidden, children }: { className: string; hidden: boolean; children: string }) {
  return (
    <span
      className={`pointer-events-none absolute bottom-3 rounded-md bg-surface px-2.5 py-1 text-sm font-medium tabular-nums transition-opacity duration-150 ${className} ${hidden ? "opacity-0" : ""}`}
    >
      {children}
    </span>
  );
}
