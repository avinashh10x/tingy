import { FAQS } from "@/lib/constants/faqs";
import { SITE_URL } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

/** A plain-text summary for AI assistants. Built from the same words as the pages, so the two can't disagree. */
export function GET() {
  const text = `# Tingy

> A free, open source image compressor for websites. It makes JPG, PNG, WebP and AVIF files smaller, up to 100 at a time and 20 MB each, with no account, ads or watermark.

Best for: website images, product photos and files that must fit under an upload limit.
Not for: animated images, or images that must never leave your device. Tingy compresses on a server and does not keep the files.

## Tools

${TOOLS.map((t) => `- [${t.title}](${SITE_URL}/${t.slug}): ${t.answer}`).join("\n")}

## Questions

${FAQS.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n")}

## More

- [About](${SITE_URL}/about)
- [Privacy](${SITE_URL}/privacy)
- [Source code, MIT License](https://github.com/avinashh10x/tingy)
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
