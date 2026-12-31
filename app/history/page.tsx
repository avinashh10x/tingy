import type { Metadata } from "next";
import { HistoryList } from "@/components/history/HistoryList";

// Everything here lives in the visitor's own browser, so there is nothing for search engines to list.
export const metadata: Metadata = {
  title: "History",
  description: "Images you compressed in this browser during the past 7 days.",
  robots: { index: false, follow: true },
};

export default function HistoryPage() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 sm:pt-20">
      <HistoryList />
    </main>
  );
}
