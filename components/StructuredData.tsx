import { FAQS } from "@/lib/constants/faqs";
import { APP_ID, faqPage, SITE_URL } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

const graph = [
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: "Tingy", url: SITE_URL },
    {
      "@type": "WebApplication",
      "@id": APP_ID,
      name: "Tingy",
      url: SITE_URL,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      description: "A free, open source image compressor for websites. Makes JPG, PNG, WebP and AVIF files smaller.",
      isAccessibleForFree: true,
      license: "https://opensource.org/license/mit",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Compress and convert JPG, PNG, WebP and AVIF",
        "Up to 100 images at a time, 20 MB each",
        "Automatic quality, your own quality or a maximum file size",
        "Resize images",
        "Compare the original and compressed versions",
        "Download everything as a ZIP",
      ],
      author: { "@type": "Person", name: "Avi", url: "https://github.com/avinashh10x" },
      sameAs: ["https://github.com/avinashh10x/tingy"],
    },
    faqPage(FAQS),
];

export function StructuredData() {
  return <JsonLd graph={graph} />;
}
