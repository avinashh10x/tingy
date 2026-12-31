import { BadgeCheck, Code2, ShieldCheck, UserRoundX } from "lucide-react";
import Link from "next/link";

/** Only claims that can be checked. Each one links to its proof. */
const FACTS = [
  { icon: ShieldCheck, label: "We don't keep your images", href: "/privacy" },
  { icon: BadgeCheck, label: "No watermark", href: "/about" },
  { icon: Code2, label: "Open source code", href: "/open-source" },
  { icon: UserRoundX, label: "No account, no ads", href: "/about" },
];

export function TrustRow() {
  return (
    <ul
      aria-label="Why you can trust Tingy"
      onClick={(event) => event.stopPropagation()}
      className="grid w-full cursor-default grid-cols-2 gap-2 pb-3 text-left xl:grid-cols-4"
    >
      {FACTS.map(({ icon: Icon, label, href }, i) => (
        <li key={label} className="rise" style={{ animationDelay: `${150 + i * 70}ms` }}>
          <Link
            href={href}
            className="group flex h-full items-center gap-2.5 rounded-control bg-surface px-3 py-2.5 text-[13px] leading-snug font-medium transition-transform duration-150 hover:-translate-y-0.5 sm:text-sm"
          >
            <Icon
              aria-hidden="true"
              className="size-[18px] shrink-0 text-data transition-transform duration-200 group-hover:scale-110"
            />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
