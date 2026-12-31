import type { Metadata } from "next";

export const SITE_URL = "https://tingy.byavi.in";
export const APP_ID = `${SITE_URL}/#app`;

interface PageSeo {
  title: string;
  description: string;
  path: string;
  /** A 1200 x 630 picture for shared links. */
  image?: { url: string; alt: string };
}

const HOME_IMAGE = {
  url: "/og/home.jpg",
  alt: "Tingy, an image compressor for websites. A photo of a sneaker goes from 10.7 MB to 147 KB.",
};

/** Next.js replaces `openGraph` as a whole, so each page has to state all of it. */
export function pageMetadata({ title, description, path, image = HOME_IMAGE }: PageSeo): Metadata {
  const images = [{ ...image, width: 1200, height: 630 }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: { "max-image-preview": "large", "max-snippet": -1 },
    openGraph: { type: "website", locale: "en_US", siteName: "Tingy", url: path, title, description, images },
    twitter: { card: "summary_large_image", creator: "@avinashh10x", site: "@avinashh10x", title, description, images },
  };
}

export const breadcrumbs = (name: string, path: string) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Tingy", item: SITE_URL },
    { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
  ],
});

export const faqPage = (faqs: { question: string; answer: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
});
