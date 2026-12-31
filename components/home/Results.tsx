"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { CompareSlider } from "@/components/CompareSlider";
import { Hint } from "@/components/ui/hint";
import { SectionHead } from "./SectionHead";
import { formatBytes, savingsPercent } from "@/lib/image-utils";
import { cn } from "@/lib/utils";
import burgerAfter from "@/assets/results/burger-after.webp";
import burgerBefore from "@/assets/results/burger-before.webp";
import roomAfter from "@/assets/results/room-after.webp";
import roomBefore from "@/assets/results/room-before.webp";
import sneakerAfter from "@/assets/results/sneaker-after.webp";
import sneakerBefore from "@/assets/results/sneaker-before.webp";
import screenshotAfter from "@/assets/results/screenshot-after.webp";
import screenshotBefore from "@/assets/results/screenshot-before.webp";

interface Result {
  name: string;
  alt: string;
  /** The original at the same width as the result, saved at quality 95 to keep the page light. */
  before: StaticImageData;
  /** The exact file Tingy made: WebP, quality 82, 1600 px wide. */
  after: StaticImageData;
  /** Bytes of the full original and of the result. */
  from: number;
  to: number;
  position?: string;
}

const RESULTS: Result[] = [
  {
    name: "Online shop",
    alt: "A blue canvas sneaker on a street",
    before: sneakerBefore,
    after: sneakerAfter,
    from: 11190551,
    to: 150802,
  },
  {
    name: "Website banner",
    alt: "A bright living room with a blue sofa and a wooden floor",
    before: roomBefore,
    after: roomAfter,
    from: 2147730,
    to: 136122,
  },
  {
    name: "Restaurant menu",
    alt: "Three bacon burgers on a wooden board",
    before: burgerBefore,
    after: burgerAfter,
    from: 9194480,
    to: 118108,
  },
  {
    name: "Screenshot",
    alt: "The igloo.inc home page, with a glowing igloo in the snow",
    before: screenshotBefore,
    after: screenshotAfter,
    from: 4252812,
    to: 112168,
  },
];

export function Results() {
  const [chosen, setChosen] = useState(0);
  const result = RESULTS[chosen];

  return (
    <section>
      <SectionHead
        title="Real results"
        hint={
          <Hint about="these results">
            Made with Tingy: WebP, quality 82, 1600 px wide. Resizing big camera photos saves the most.
          </Hint>
        }
      >
        Drag to compare.
      </SectionHead>
      <div className="mt-6 grid gap-3 rounded-panel bg-surface p-3 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)]">
        <CompareSlider
          before={result.before}
          after={result.after}
          beforeLabel={`Before, ${formatBytes(result.from)}`}
          afterLabel={`After, ${formatBytes(result.to)}`}
          alt={result.alt}
          position={result.position}
        />
        <div role="group" aria-label="Choose an image" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {RESULTS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              aria-pressed={i === chosen}
              onClick={() => setChosen(i)}
              className={cn(
                "flex items-center gap-3 rounded-xl p-2 text-left transition duration-200 active:scale-[0.98] sm:gap-4",
                i === chosen ? "bg-tint" : "hover:bg-well",
              )}
            >
              <span className="relative aspect-square h-14 shrink-0 overflow-hidden rounded-control sm:h-16 lg:h-full lg:max-h-24">
                <Image src={r.after} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block leading-tight font-medium">{r.name}</span>
                <span className="mt-0.5 block text-lg font-medium text-data tabular-nums sm:text-2xl">
                  -{savingsPercent(r.from, r.to)}%
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
