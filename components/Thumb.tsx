"use client";

import { useEffect, useState } from "react";

const SIDE = 112;
/** Big photos are heavy to open, so a long list draws two at a time. */
const LANES = 2;
let active = 0;
const waiting: (() => void)[] = [];

async function inTurn<T>(work: () => Promise<T>) {
  if (active >= LANES) await new Promise<void>((go) => waiting.push(go));
  else active++;
  try {
    return await work();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else active--;
  }
}

async function shrink(image: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(image, { resizeHeight: SIDE, resizeQuality: "medium" });
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No thumbnail"))), "image/webp", 0.8),
  );
}

/** A small copy for lists. A hundred full photos on screen would use gigabytes of memory. */
export function Thumb({ image }: { image: Blob }) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    let gone = false;
    let made: string | undefined;
    inTurn(async () => (gone ? undefined : shrink(image).catch(() => image))).then((small) => {
      if (gone || !small) return;
      made = URL.createObjectURL(small);
      setUrl(made);
    });
    return () => {
      gone = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [image]);

  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt="" className="size-full object-cover" /> : null;
}
