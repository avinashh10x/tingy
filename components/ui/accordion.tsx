"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

interface AccordionProps {
  items: { question: string; answer: string }[];
}

/**
 * Closed rows sit together as one block. The open row lifts out of it: the gap,
 * corners, colour and icon all change shape together. Answers stay in the HTML
 * while closed, so search engines can read them.
 */
export function Accordion({ items }: AccordionProps) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <div>
      {items.map((item, i) => {
        const isOpen = open === i;
        const roundTop = i === 0 || isOpen || open === i - 1;
        const roundBottom = i === items.length - 1 || isOpen || open === i + 1;
        return (
          <div
            key={item.question}
            className={cn(
              "transition-all duration-[420ms] ease-(--ease-out)",
              isOpen ? "bg-tint" : "bg-surface",
              isOpen && i > 0 && "mt-3",
              isOpen && i < items.length - 1 && "mb-3",
              roundTop ? "rounded-t-[20px]" : "rounded-t-none",
              roundBottom ? "rounded-b-[20px]" : "rounded-b-none",
            )}
          >
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-center justify-between gap-5 rounded-[20px] px-5 py-4 text-left font-medium -outline-offset-2 sm:px-6"
              >
                <span
                  className={cn(
                    "origin-left transition-transform duration-[420ms] ease-(--ease-out)",
                    isOpen ? "sm:scale-[1.08]" : "group-hover:translate-x-1",
                  )}
                >
                  {item.question}
                </span>
                <MorphIcon open={isOpen} />
              </button>
            </h3>
            <div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              inert={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows] duration-[420ms] ease-(--ease-out)",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p
                  className={cn(
                    "max-w-[65ch] px-5 pt-1 pb-6 leading-relaxed transition duration-[420ms] ease-(--ease-out) sm:px-6",
                    isOpen ? "blur-none" : "-translate-y-2 opacity-0 blur-[6px]",
                  )}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A plus in a circle that turns into a minus in a pill. */
function MorphIcon({ open }: { open: boolean }) {
  const bar = "absolute top-1/2 left-1/2 h-0.5 w-3 rounded-full bg-current transition-transform duration-[420ms] ease-(--ease-out)";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative h-7 shrink-0 rounded-full transition-all duration-[420ms] ease-(--ease-out)",
        open ? "w-11 bg-ink text-surface" : "w-7 bg-well text-ink group-hover:bg-line",
      )}
    >
      <span className={cn(bar, "-translate-1/2", open && "rotate-180")} />
      <span className={cn(bar, "-translate-1/2", open ? "rotate-180" : "rotate-90")} />
    </span>
  );
}
