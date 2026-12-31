import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function ButtonLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-control bg-ink px-5 text-[15px] font-medium text-surface transition duration-150 hover:opacity-85 active:scale-[0.97]",
        className,
      )}
      {...props}
    />
  );
}
