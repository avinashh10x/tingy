"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Batch } from "@/hooks/useImageCompression";
import { formatBytes } from "@/lib/image-utils";

/** Real numbers only: what is done, what it saved, and what is left. */
export function BatchProgress({ batch, done, total, saved }: { batch: Batch; done: number; total: number; saved: number }) {
  const wait = useCountdown(batch.pausedUntil);
  const left = batch.secondsLeft;

  const status = batch.offline
    ? "You're offline. We'll carry on when you're back."
    : wait > 0
      ? `Lots to do. Carrying on in ${wait} s.`
      : left !== null && done < total
        ? left > 60
          ? `About ${Math.ceil(left / 60)} min left`
          : `About ${Math.max(5, Math.ceil(left / 5) * 5)} s left`
        : "Working on it";

  return (
    <div className="mb-4 short:mb-2">
      <div className="flex items-end justify-between">
        <p className="text-3xl font-medium tracking-tight tabular-nums">
          {done} <span className="text-base text-muted">of {total} done</span>
        </p>
        {saved > 0 && <p className="pb-0.5 text-sm font-medium text-data tabular-nums">{formatBytes(saved)} lighter</p>}
      </div>
      <div
        role="progressbar"
        aria-label="Images compressed"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="mt-3 h-2 overflow-hidden rounded-full bg-well"
      >
        <motion.div
          className="h-full origin-left rounded-full bg-data"
          initial={false}
          animate={{ scaleX: total ? done / total : 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 24 }}
        />
      </div>
      <p className="mt-2 text-sm text-muted tabular-nums">{status}</p>
    </div>
  );
}

function useCountdown(until: number | null) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const update = () => setSeconds(until ? Math.max(0, Math.ceil((until - Date.now()) / 1000)) : 0);
    const first = setTimeout(update);
    const timer = until ? setInterval(update, 500) : undefined;
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [until]);
  return seconds;
}
