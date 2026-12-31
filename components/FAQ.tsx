import { Accordion } from "@/components/ui/accordion";
import { FAQS } from "@/lib/constants/faqs";

export default function FAQ() {
  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <h2 className="text-2xl font-medium tracking-tight">Questions</h2>
      <Accordion items={FAQS} />
    </section>
  );
}
