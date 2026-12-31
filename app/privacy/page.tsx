import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TextPage, TextSection, textLink } from "@/components/TextPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy: what happens to your images | Tingy",
  description:
    "Tingy compresses your images on its server and does not keep them. See where each file goes, what is deleted and what the site measures.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <TextPage
      title="Privacy"
      intro="We compress your images on our server and send them back. We don't keep them, look at them or share them."
    >
      <Breadcrumbs name="Privacy" path="/privacy" />
      <TextSection title="Your images">
        <p>Files up to 4 MB are compressed in memory and never written to storage.</p>
        <p>
          Larger files wait in temporary storage on Vercel Blob, at a random address, and are deleted right after we
          compress them. If something interrupts that, the copy is deleted automatically, usually within two days.
        </p>
        <p>
          Location and camera details are left out of every new file. If your settings don&apos;t make a file smaller,
          you get your original back with its details unchanged.
        </p>
      </TextSection>
      <TextSection title="What we measure">
        <p>
          We use Vercel Analytics, and may use Google Analytics, to count visits and see which pages people open. Google
          Analytics sets cookies. Your images are never part of this.
        </p>
        <p>To stop abuse, we count images per IP address each minute. That count is held in memory and is not saved.</p>
      </TextSection>
      <TextSection title="On your device">
        <p>
          Your images and results are saved in this browser for 7 days, so you can find them in{" "}
          <Link href="/history" className={textLink}>
            History
          </Link>
          . They are deleted the next time you open Tingy after that. Nobody else can see them unless they use this browser.
        </p>
        <p>To delete them now, open History and press Delete all. Your browser also remembers light or dark mode.</p>
      </TextSection>
    </TextPage>
  );
}
