import type { Metadata } from "next";
import { PhotoStack } from "@/components/PhotoStack";
import { ButtonLink } from "@/components/ui/button-link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-[1400px] flex-col px-4 pb-5 sm:px-6">
      <div className="flex flex-1 rounded-panel bg-surface p-3">
        <div className="group/drop flex flex-1 flex-col items-center justify-center rounded-xl bg-tint px-6 text-center">
          <PhotoStack />
          <h1 className="mt-8 text-[30px] leading-[1.1] font-medium tracking-[-0.035em] sm:text-[44px]">
            This page got too small
          </h1>
          <p className="mt-3 text-muted">We can&apos;t find it. The address may be wrong or out of date.</p>
          <ButtonLink href="/" className="mt-7">
            Go to the compressor
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
