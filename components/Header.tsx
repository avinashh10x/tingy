import Image from "next/image";
import Link from "next/link";
import { NavLinks } from "./NavLinks";
import { StarButton } from "./StarButton";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6">
      <Link href="/" className="group flex items-center gap-2 text-lg font-medium tracking-tight">
        <Image
          src="/og-image.png"
          alt=""
          width={32}
          height={32}
          className="transition-transform duration-300 group-hover:rotate-90"
        />
        Tingy
      </Link>
      <nav aria-label="Main" className="flex items-center text-sm sm:gap-1">
        <NavLinks />
        <StarButton />
        <ThemeToggle />
      </nav>
    </header>
  );
}
