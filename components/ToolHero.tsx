import { Workspace } from "@/components/workspace/Workspace";
import type { CompressionOptions } from "@/types/image";

interface ToolHeroProps {
  title: string;
  intro: string;
  /** Settings this page opens with. */
  settings?: Partial<CompressionOptions>;
}

export function ToolHero({ title, intro, settings }: ToolHeroProps) {
  return (
    <section className="flex flex-col pb-5 max-lg:min-h-[calc(100svh-4rem)] lg:h-[calc(100svh-4rem)] lg:min-h-[600px]">
      <div className="flex flex-col gap-x-10 gap-y-1 pt-2 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="text-[30px] leading-[1.1] font-medium tracking-[-0.035em] sm:text-[44px]">{title}</h1>
        <p className="max-w-[44ch] text-muted lg:pb-1 lg:text-right">{intro}</p>
      </div>
      <Workspace key={title} settings={settings} />
    </section>
  );
}
