import type { ReactNode } from "react";

export function TextPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 sm:pt-20">
      <h1 className="text-4xl font-medium tracking-[-0.03em] sm:text-5xl">{title}</h1>
      <p className="mt-5 max-w-[60ch] text-lg leading-relaxed">{intro}</p>
      <div className="mt-14 space-y-14">{children}</div>
    </main>
  );
}

export function TextSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-6">
      <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
      <div className="min-w-0 max-w-[65ch] space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}

export const textLink = "underline underline-offset-4";
