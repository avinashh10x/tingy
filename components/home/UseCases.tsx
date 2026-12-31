"use client";

import { ArrowUp } from "lucide-react";
import { toast } from "sonner";
import { sendSettings } from "@/lib/settings-event";
import type { CompressionOptions } from "@/types/image";
import { SectionHead } from "./SectionHead";

/* Sizes were measured with lib/server/compress-image.ts on the photos from the results section. */
const CASES: { problem: string; name: string; settings: string; from: string; to: string; options: Partial<CompressionOptions> }[] = [
  { problem: "My website loads slowly", name: "Websites", settings: "WebP, 1600 px", from: "2.05 MB", to: "133 KB", options: { format: "webp", quality: 82, width: 1600 } },
  { problem: "I have 100 product photos to upload", name: "Online shops", settings: "WebP, 2048 px", from: "10.7 MB", to: "226 KB", options: { format: "webp", quality: 82, width: 2048 } },
  { problem: "The form says my photo is too big", name: "Online forms", settings: "JPEG, max 100 KB", from: "8.77 MB", to: "97 KB", options: { format: "jpeg", mode: "target", targetSize: 100, targetSizeUnit: "KB", width: 1200 } },
  { problem: "My email is too big to send", name: "Email", settings: "JPEG, 1200 px", from: "2.05 MB", to: "80 KB", options: { format: "jpeg", quality: 75, width: 1200 } },
  { problem: "My posts take ages to upload", name: "Social posts", settings: "JPEG, 2048 px", from: "8.77 MB", to: "264 KB", options: { format: "jpeg", quality: 85, width: 2048 } },
  { problem: "I need it sharp for print", name: "Print", settings: "JPEG, quality 95", from: "10.7 MB", to: "3.29 MB", options: { format: "jpeg", quality: 95 } },
];

export function UseCases() {
  return (
    <section>
      <SectionHead title="What are you stuck on?">Pick one and the tool is set up for you.</SectionHead>
      <ul className="mt-6 grid overflow-hidden rounded-panel bg-tint p-2 md:grid-cols-2">
        {CASES.map((c) => (
          <li key={c.name}>
            <button
              type="button"
              onClick={() => {
                sendSettings({
                  mode: "quality",
                  width: undefined,
                  height: undefined,
                  targetSize: undefined,
                  maintainAspectRatio: true,
                  ...c.options,
                });
                const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
                toast.success(`Ready for ${c.name.toLowerCase()}`, { description: c.settings });
              }}
              className="group flex w-full items-center justify-between gap-4 rounded-xl px-4 py-4 text-left transition duration-200 hover:bg-surface active:scale-[0.99] sm:px-5 sm:py-5"
            >
              <span>
                <span className="block text-lg font-medium tracking-tight">{c.problem}</span>
                <span className="text-muted">
                  {c.name}: {c.settings}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-3 text-muted tabular-nums">
                <span className="text-right">
                  <span className="block text-sm">{c.from}</span>
                  <span className="block text-lg font-medium text-data">
                    <span className="sr-only">becomes </span>
                    {c.to}
                  </span>
                </span>
                <ArrowUp
                  aria-hidden="true"
                  className="size-4 text-data transition-transform duration-200 group-hover:-translate-y-1"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
