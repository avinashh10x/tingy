import Link from "next/link";
import { REPO_URL } from "@/lib/github";
import { TOOLS } from "@/lib/tools";

const link = "transition-colors hover:text-ink";

export default function Footer() {
  return (
    <footer className="sticky top-[100vh] mx-auto max-w-[1400px] px-4 pt-20 pb-8 text-sm text-muted sm:px-6">
      <nav aria-labelledby="footer-tools" className="mb-6 flex flex-wrap items-baseline gap-x-6 gap-y-3">
        <h2 id="footer-tools" className="font-medium text-ink max-sm:w-full">Tools</h2>
        {TOOLS.map((tool) => (
          <Link key={tool.slug} href={`/${tool.slug}`} className={link}>
            {tool.shortName}
          </Link>
        ))}
      </nav>
      <div className="flex flex-col justify-between gap-4 border-t border-line pt-6 sm:flex-row">
      <p>
        Built by{" "}
        <a href="https://github.com/avinashh10x" className="text-ink underline underline-offset-4">
          Avi
        </a>
      </p>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/history" className={link}>History</Link>
        <Link href="/about" className={link}>About</Link>
        <Link href="/privacy" className={link}>Privacy</Link>
        <Link href="/open-source" className={link}>Open source</Link>
        <a href={REPO_URL} className={link}>GitHub</a>
      </nav>
      </div>
    </footer>
  );
}
