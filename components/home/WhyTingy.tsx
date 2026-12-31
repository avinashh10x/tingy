import Link from "next/link";

const REASONS = [
  { title: "See it before you save it", text: "Drag across the preview to compare." },
  { title: "Set the exact limit", text: "Type 200 KB and Tingy aims for it." },
  { title: "Drop in 100 at once", text: "We work through them. Take the finished ones while you wait." },
  { title: "Your images stay yours", text: "We don't keep them.", href: "/privacy", link: "See how" },
];

export function WhyTingy() {
  return (
    <section className="rounded-panel bg-ink px-5 py-12 text-surface sm:px-10 sm:py-16">
      <h2 className="text-2xl font-medium tracking-tight sm:text-[32px]">Why use Tingy</h2>
      <ul className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 sm:gap-y-14">
        {REASONS.map((r) => (
          <li key={r.title}>
            <h3 className="text-[22px] leading-tight font-medium tracking-tight sm:text-[28px]">{r.title}</h3>
            <p className="mt-2 opacity-80">
              {r.text}{" "}
              {r.href && (
                <Link href={r.href} className="underline underline-offset-4">
                  {r.link}
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
