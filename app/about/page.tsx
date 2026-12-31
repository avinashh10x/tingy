import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DataTable } from "@/components/DataTable";
import { TextPage, TextSection, textLink } from "@/components/TextPage";
import { Accordion } from "@/components/ui/accordion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Image optimizer for websites | About Tingy",
  description:
    "Tingy makes JPG, PNG, WebP and AVIF images lighter for the web. See how it works and which image sizes suit a website.",
  path: "/about",
});

const STEPS = [
  {
    question: "Resize it first",
    answer:
      "Camera photos can be 4000 px wide. Most pages show them at 1200 px or less.",
  },
  {
    question: "Then pick a format",
    answer:
      "WebP or AVIF for photos. PNG for logos and screenshots.",
  },
  {
    question: "Then lower the quality until you can see it",
    answer: "Start at 80. Stop just before you can see a difference.",
  },
];

export default function AboutPage() {
  return (
    <TextPage
      title="About Tingy"
      intro="Tingy does one job: it makes image files smaller. No ads, no account and no watermark."
    >
      <Breadcrumbs name="About" path="/about" />
      <TextSection title="How it works">
        <p>Add up to 100 images. Let Tingy pick the quality, or set a quality or a maximum file size yourself. Compare each result, then download.</p>
        <p>
          Compression runs on our server with Sharp, an open-source image library. We{" "}
          <Link href="/privacy" className={textLink}>
            don&apos;t keep your images
          </Link>
          , and you can{" "}
          <Link href="/open-source" className={textLink}>
            read the code
          </Link>
          .
        </p>
      </TextSection>
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-6">
        <h2 className="max-w-[16ch] text-2xl font-medium tracking-tight">How to optimize an image for a website</h2>
        <Accordion items={STEPS} />
      </section>
      <DataTable
        title="Image sizes for websites"
        hint="Good starting points. The widths leave room for sharp phone and laptop screens."
        columns={["Where it goes", "Width", "Format", "Aim for"]}
        rows={[
          ["Full-width banner", "2000 px", "WebP or AVIF", "Under 300 KB"],
          ["Photo in an article", "1400 px", "WebP or AVIF", "Under 200 KB"],
          ["Product photo", "1000 px", "WebP or JPEG", "Under 150 KB"],
          ["Thumbnail", "400 px", "WebP", "Under 40 KB"],
          ["Logo or icon", "As drawn", "SVG, or PNG", "Under 20 KB"],
        ]}
      />
      <TextSection title="Photos">
        <p>
          The{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Simple_Sneakers_(Unsplash).jpg" className={textLink}>
            sneaker
          </a>
          ,{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Living_room_(Unsplash).jpg" className={textLink}>
            living room
          </a>{" "}
          and{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Bacon_Burgers_(Unsplash).jpg" className={textLink}>
            burgers
          </a>{" "}
          on the home page are free CC0 photos from Wikimedia Commons. The screenshot shows{" "}
          <a href="https://www.igloo.inc/" className={textLink}>
            igloo.inc
          </a>
          , which belongs to Igloo, Inc. and is not connected to Tingy.
        </p>
      </TextSection>
    </TextPage>
  );
}
