"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadImages } from "@/lib/saved-images";

/** The way back to earlier work. Shows only when there is some. */
export function RecentLink() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let gone = false;
    // Start over is still moving images into History when this appears.
    const timer = setTimeout(async () => {
      const all = await loadImages();
      if (!gone) setCount(all.filter((image) => image.result).length);
    }, 400);
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, []);

  if (count === 0) return null;
  return (
    <Link
      href="/history"
      onClick={(event) => event.stopPropagation()}
      className="mt-4 rounded-control bg-surface px-4 py-2 text-sm font-medium transition hover:opacity-80 active:scale-[0.97]"
    >
      See your {count === 1 ? "last image" : `last ${count} images`}
    </Link>
  );
}
