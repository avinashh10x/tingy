import type { ReactNode } from "react";

/** Title on the left, description on the right. Same as the top of the page. */
export function SectionHead({ title, hint, children }: { title: string; hint?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-x-10 gap-y-2 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex items-center gap-2">
        <h2 className="text-2xl font-medium tracking-tight sm:text-[32px]">{title}</h2>
        {hint}
      </div>
      {children && <p className="max-w-[52ch] text-muted lg:pb-0.5 lg:text-right">{children}</p>}
    </div>
  );
}
