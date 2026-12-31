import { Star } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TextPage, TextSection, textLink } from "@/components/TextPage";
import { ButtonLink } from "@/components/ui/button-link";
import { formatCount, getRepoStats, REPO_URL as REPO } from "@/lib/github";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Open source image compressor | Tingy",
  description:
    "Tingy is an open source image compressor built with Next.js and Sharp, under the MIT License. Read the code, run it yourself or send a fix.",
  path: "/open-source",
});

export default async function OpenSourcePage() {
  const stats = await getRepoStats();
  const facts = [
    ...(stats
      ? [
          { value: formatCount(stats.stars), label: stats.stars === 1 ? "star" : "stars", href: `${REPO}/stargazers` },
          { value: formatCount(stats.forks), label: stats.forks === 1 ? "fork" : "forks", href: `${REPO}/forks` },
          { value: formatCount(stats.openIssues), label: "open issues and PRs", href: `${REPO}/issues` },
        ]
      : []),
    { value: "MIT", label: "license", href: `${REPO}/blob/master/LICENSE` },
  ];

  return (
    <TextPage title="Open source" intro="All of Tingy's code is public. Check it, learn from it or help improve it.">
      <Breadcrumbs name="Open source" path="/open-source" />
      <TextSection title="On GitHub">
        <ul className="flex flex-wrap gap-x-10 gap-y-4">
          {facts.map((fact) => (
            <li key={fact.label}>
              <a href={fact.href} className="group block">
                <span className="block text-[28px] leading-tight font-medium tracking-tight tabular-nums">
                  {fact.value}
                </span>
                <span className="text-sm text-muted transition-colors group-hover:text-ink">{fact.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <ButtonLink href={REPO} className="group mt-2 gap-2">
          <Star
            aria-hidden="true"
            className="size-4 transition duration-300 ease-(--ease-out) group-hover:rotate-72 group-hover:fill-current"
          />
          Star on GitHub
        </ButtonLink>
      </TextSection>
      <TextSection title="Run it yourself">
        <pre
          tabIndex={0}
          role="region"
          aria-label="Install commands"
          className="overflow-x-auto rounded-xl bg-surface p-5 font-mono text-[15px] leading-7"
        >
          <code>{`git clone ${REPO}.git\ncd tingy\nnpm install\nnpm run dev`}</code>
        </pre>
        <p className="text-muted">You need Node.js 22.18 or newer.</p>
      </TextSection>
      <TextSection title="Help out">
        <p>
          Found a bug or missing a format?{" "}
          <a href={`${REPO}/issues/new/choose`} className={textLink}>
            Open an issue
          </a>
          . Want to change the code? Read the{" "}
          <a href={`${REPO}/blob/master/CONTRIBUTING.md`} className={textLink}>
            contributing guide
          </a>
          .
        </p>
      </TextSection>
      <TextSection title="The name">
        <p>The code is free to reuse. Please ask before using the Tingy name or logo.</p>
      </TextSection>
    </TextPage>
  );
}
