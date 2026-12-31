"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/history", label: "History" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy", wide: true },
  { href: "/open-source", label: "Open source", wide: true },
];

export function NavLinks() {
  const pathname = usePathname();
  return LINKS.map(({ href, label, wide }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={cn(
        "rounded-control px-2 py-2 text-muted transition-colors hover:text-ink underline-offset-8 aria-[current=page]:text-ink aria-[current=page]:underline sm:px-3",
        // On a phone these are in the footer.
        wide && "max-sm:hidden",
      )}
    >
      {label}
    </Link>
  ));
}
