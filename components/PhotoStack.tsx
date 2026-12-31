import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";
import burger from "@/assets/results/burger-after.webp";
import room from "@/assets/results/room-after.webp";
import sneaker from "@/assets/results/sneaker-after.webp";

const CARDS: { src: StaticImageData; fanned: string; wide: string }[] = [
  {
    src: room,
    fanned: "[--x:-46%] [--y:5%] [--r:-9deg]",
    wide: "group-hover/drop:[--x:-60%] group-hover/drop:[--r:-13deg]",
  },
  {
    src: burger,
    fanned: "[--x:46%] [--y:5%] [--r:9deg]",
    wide: "group-hover/drop:[--x:60%] group-hover/drop:[--r:13deg]",
  },
  { src: sneaker, fanned: "[--x:0%] [--y:0%] [--r:0deg]", wide: "group-hover/drop:[--y:-5%]" },
];

/** Photos that fan out once, spread on hover, and gather when files are held over the page. */
export function PhotoStack({ gathered = false }: { gathered?: boolean }) {
  return (
    <div className="relative h-24 w-32 sm:h-32 sm:w-44 short:h-24 short:w-32" aria-hidden="true">
      {CARDS.map(({ src, fanned, wide }, i) => (
        <div
          key={i}
          className={cn(
            "photo-card absolute inset-0 overflow-hidden rounded-xl border-4 border-surface bg-surface",
            gathered ? "[--r:0deg] [--x:0%] [--y:0%]" : [fanned, wide],
          )}
        >
          <Image src={src} alt="" fill sizes="176px" priority className="object-cover" />
        </div>
      ))}
    </div>
  );
}
