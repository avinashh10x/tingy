import type { Metadata } from "next";
import FAQ from "@/components/FAQ";
import { Compare } from "@/components/home/Compare";
import { Results } from "@/components/home/Results";
import { UseCases } from "@/components/home/UseCases";
import { WhyTingy } from "@/components/home/WhyTingy";
import { FormatGuide } from "@/components/FormatGuide";
import { StructuredData } from "@/components/StructuredData";
import { ToolHero } from "@/components/ToolHero";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 sm:px-6">
      <StructuredData />
      <ToolHero title="Make your website images smaller" intro="Free. No account needed." />
      <div className="mt-20 space-y-24 sm:mt-28 sm:space-y-32">
        <Results />
        <UseCases />
        <WhyTingy />
        <Compare />
        <FormatGuide />
        <FAQ />
      </div>
    </main>
  );
}
