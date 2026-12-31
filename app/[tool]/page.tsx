import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DataTable } from "@/components/DataTable";
import { JsonLd } from "@/components/JsonLd";
import { TextSection, textLink } from "@/components/TextPage";
import { ToolHero } from "@/components/ToolHero";
import { Accordion } from "@/components/ui/accordion";
import { APP_ID, breadcrumbs, faqPage, pageMetadata, SITE_URL } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const dynamicParams = false;

export const generateStaticParams = () => TOOLS.map(({ slug }) => ({ tool: slug }));

type Props = { params: Promise<{ tool: string }> };

async function findTool(params: Props["params"]) {
  const { tool: slug } = await params;
  return TOOLS.find((tool) => tool.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await findTool(params);
  return pageMetadata({ ...tool.meta, path: `/${tool.slug}`, image: { url: `/og/${tool.slug}.jpg`, alt: tool.title } });
}

export default async function ToolPage({ params }: Props) {
  const tool = await findTool(params);
  const url = `${SITE_URL}/${tool.slug}`;

  return (
    <main className="mx-auto max-w-[1400px] px-4 sm:px-6">
      <JsonLd
        graph={[
          {
            "@type": "WebPage",
            "@id": url,
            url,
            name: tool.meta.title,
            description: tool.meta.description,
            dateModified: tool.updated,
            mainEntity: { "@id": APP_ID },
          },
          breadcrumbs(tool.title, `/${tool.slug}`),
          faqPage(tool.faqs),
        ]}
      />
      <ToolHero title={tool.title} intro={tool.intro} settings={tool.settings} />
      <div className="mt-20 space-y-20 sm:mt-28">
        <TextSection title={tool.question}>
          <p className="text-lg">{tool.answer}</p>
          <ol className="list-decimal space-y-2 pl-5 marker:text-muted">
            {tool.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {tool.source && (
            <p>
              <a href={tool.source.url} className={textLink}>
                {tool.source.name}
              </a>
            </p>
          )}
        </TextSection>
        <DataTable {...tool.table} hint="Measured with Tingy on 31 December 2026. Your images will differ." />
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h2 className="text-2xl font-medium tracking-tight">Questions</h2>
          <Accordion items={tool.faqs} />
        </section>
        <TextSection title="More tools">
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {TOOLS.filter((other) => other !== tool).map((other) => (
              <li key={other.slug}>
                <Link href={`/${other.slug}`} className={textLink}>
                  {other.title}
                </Link>
              </li>
            ))}
          </ul>
        </TextSection>
      </div>
    </main>
  );
}
