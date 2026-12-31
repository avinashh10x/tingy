"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** Counts from the last value to the new one. */
export function AnimatedNumber({
  value,
  format = (n) => String(Math.round(n)),
}: {
  value: number;
  format?: (value: number) => string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const controls = animate(from.current, value, {
      duration: reduced ? 0 : 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => {
        from.current = n;
        node.textContent = format(n);
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}
