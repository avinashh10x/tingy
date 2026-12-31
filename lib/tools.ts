import type { CompressionOptions } from "@/types/image";

export interface Tool {
  slug: string;
  title: string;
  /** For the footer, where a heading already says these are tools. */
  shortName: string;
  intro: string;
  meta: { title: string; description: string };
  settings: Partial<CompressionOptions>;
  /** The question people ask, and an answer that makes sense on its own. */
  question: string;
  answer: string;
  steps: string[];
  source?: { name: string; url: string };
  table: { title: string; columns: string[]; rows: string[][] };
  faqs: { question: string; answer: string }[];
  updated: string;
}

const updated = "2026-12-31";

/* Every size below was measured with lib/server/compress-image.ts on three camera photos and two screenshots. */
export const TOOLS: Tool[] = [
  {
    slug: "compress-image-for-website",
    shortName: "Website images",
    title: "Compress images for a website",
    intro: "Set to WebP, 1600 px wide.",
    meta: {
      title: "Compress Images for a Website, Free | Tingy",
      description:
        "Make website images load faster. Tingy resizes them to 1600 px and saves them as WebP. A 10.7 MB photo became 147 KB in our test.",
    },
    settings: { format: "webp", quality: 82, width: 1600 },
    question: "How small should website images be?",
    answer:
      "Aim for under 200 KB for a photo in an article and under 300 KB for a full-width banner. Resize to 1600 px wide, save as WebP and use a quality of about 80. In our test, three camera photos of 2 to 11 MB all came out under 150 KB.",
    steps: ["Add your images, up to 100 at a time.", "Press Compress. The settings are ready.", "Compare, then download."],
    table: {
      title: "What we measured",
      columns: ["Photo", "Original", "WebP, 1600 px", "Smaller by"],
      rows: [
        ["Sneaker, 5337 px wide", "10.67 MB", "147 KB", "99%"],
        ["Living room, 5346 px wide", "2.05 MB", "133 KB", "94%"],
        ["Burgers, 4608 px wide", "8.77 MB", "115 KB", "99%"],
      ],
    },
    faqs: [
      { question: "What width should I use?", answer: "1600 px suits most pages. Use 2000 px for a full-width banner and 400 px for thumbnails." },
      { question: "Is WebP safe to use on a website?", answer: "Yes. Every current browser opens it." },
      { question: "Will smaller images help my Google ranking?", answer: "They help pages load faster, and Google uses loading speed as one of many signals. It won't fix a page that isn't useful." },
    ],
    updated,
  },
  {
    slug: "compress-product-photos",
    shortName: "Product photos",
    title: "Compress product photos",
    intro: "Set to WebP, 2048 px wide.",
    meta: {
      title: "Compress Product Photos for Shopify and Shops | Tingy",
      description:
        "Shrink product photos for Shopify, WooCommerce or Etsy, 100 at a time. At 2048 px wide, our three test photos all came out under 230 KB.",
    },
    settings: { format: "webp", quality: 82, width: 2048 },
    question: "What size should product photos be?",
    answer: "2048 px wide suits most shops. Shopify recommends 2048 x 2048 px for square product photos and accepts files under 20 MB. Smaller files load faster: at 2048 px, our three test photos came out between 175 KB and 226 KB as WebP.",
    source: { name: "Shopify's image rules", url: "https://help.shopify.com/en/manual/products/product-media/product-media-types" },
    steps: ["Add the photos for a product, up to 100 at a time.", "Press Compress, then zoom in on the details with the slider.", "Download them all in one ZIP and upload them to your shop."],
    table: {
      title: "What we measured",
      columns: ["Photo", "Original", "WebP, 2048 px", "Smaller by"],
      rows: [
        ["Sneaker", "10.67 MB", "226 KB", "98%"],
        ["Living room", "2.05 MB", "225 KB", "89%"],
        ["Burgers", "8.77 MB", "175 KB", "98%"],
      ],
    },
    faqs: [
      { question: "Can I still zoom in on the product?", answer: "Yes. 2048 px leaves enough detail for the zoom most shops use." },
      { question: "Can I keep the transparent background?", answer: "Yes, with WebP, PNG or AVIF. JPEG turns it white." },
      { question: "Will all my photos be the same size?", answer: "They get the same width. If you want the same height too, crop them to one shape first." },
    ],
    updated,
  },
  {
    slug: "compress-image-to-100kb",
    shortName: "Under 100 KB",
    title: "Compress an image to 100 KB",
    intro: "Set to JPEG, 1200 px wide, under 100 KB.",
    meta: {
      title: "Compress an Image to 100 KB, Free | Tingy",
      description:
        "Get a JPG under 100 KB for a form or application. Tingy finds the best quality that fits. Change the limit to 20, 50 or 200 KB if you need to.",
    },
    settings: { format: "jpeg", mode: "target", targetSize: 100, targetSizeUnit: "KB", width: 1200 },
    question: "How do I get an image under 100 KB?",
    answer:
      "Resize it first, then compress it. A large camera photo may not fit under 100 KB at any quality: none of our three test photos did at full size. At 1200 px wide, all three fit, at 97 KB each.",
    steps: ["Add your image. The limit is already set to 100 KB.", "If the form asks for less, type that number, such as 50 or 20.", "Press Compress, check the result and download it."],
    table: {
      title: "Why the width matters",
      columns: ["Photo", "Original", "Full size, lowest quality", "1200 px wide"],
      rows: [
        ["Sneaker", "10.67 MB", "147 KB, too big", "97 KB"],
        ["Living room", "2.05 MB", "154 KB, too big", "97 KB"],
        ["Burgers", "8.77 MB", "103 KB, too big", "97 KB"],
      ],
    },
    faqs: [
      { question: "Can I set 20 KB, 50 KB or 200 KB?", answer: "Yes. Type any limit. For 50 KB or less, lower the width to about 600 px as well." },
      { question: "What if it doesn't fit?", answer: "Tingy tells you and gives you the smallest version it could make. Lower the width and try again." },
      { question: "Is it safe for an ID photo?", answer: "Your image goes to our server to be compressed and we don't keep it. A copy stays in your own browser for 7 days, so on a shared computer, open History and press Delete all." },
    ],
    updated,
  },
  {
    slug: "compress-jpeg",
    shortName: "JPEG",
    title: "Compress JPEG images",
    intro: "Set to JPEG, quality 80.",
    meta: {
      title: "Compress JPEG and JPG Images, Free | Tingy",
      description:
        "Make JPG files smaller and keep them as JPG. At quality 80, a 10.7 MB photo became 1.3 MB at full size. Up to 100 at a time.",
    },
    settings: { format: "jpeg", quality: 80 },
    question: "How much smaller can a JPEG get?",
    answer:
      "It depends on how it was saved. At quality 80 and full size, our test photos shrank by 27% to 88%. Resizing saves far more: at 1600 px wide, the same photos were all under 170 KB.",
    steps: ["Add your JPG files, up to 100 at a time.", "Press Compress, or type a width first to save more.", "Drag the slider to check, then download."],
    table: {
      title: "What we measured",
      columns: ["Photo", "Original", "Full size", "1600 px wide"],
      rows: [
        ["Sneaker", "10.67 MB", "1.26 MB", "167 KB"],
        ["Living room", "2.05 MB", "1.50 MB", "156 KB"],
        ["Burgers", "8.77 MB", "1.32 MB", "145 KB"],
      ],
    },
    faqs: [
      { question: "Are JPG and JPEG the same?", answer: "Yes. Only the file ending is different." },
      { question: "What quality should I choose?", answer: "Start at 80. Go lower until you can see a difference, then step back up." },
      { question: "Can I compress a JPEG again and again?", answer: "Each time loses a little detail. Start from the original whenever you can." },
    ],
    updated,
  },
  {
    slug: "compress-png",
    shortName: "PNG",
    title: "Compress PNG images",
    intro: "Set to PNG, quality 80.",
    meta: {
      title: "Compress PNG Images and Keep Transparency | Tingy",
      description:
        "Shrink PNG screenshots and logos and keep transparent backgrounds. A 4.1 MB screenshot became 1.2 MB as PNG and 224 KB as WebP in our test.",
    },
    settings: { format: "png", quality: 80 },
    question: "How do I make a PNG smaller?",
    answer:
      "Lower the quality to 80, which reduces the number of colours. That cut our two test screenshots by about 71%. If the image is for a website, save it as WebP instead: the same files shrank by 79% and 95%, and WebP keeps transparency too.",
    steps: ["Add your PNG files, up to 100 at a time.", "Press Compress. Transparent areas stay transparent.", "Look closely at smooth colours, then download."],
    table: {
      title: "What we measured",
      columns: ["Screenshot", "Original", "PNG, quality 80", "WebP, quality 82"],
      rows: [
        ["3D website", "4.06 MB", "1.18 MB", "224 KB"],
        ["App with flat colours", "435 KB", "123 KB", "90 KB"],
      ],
    },
    faqs: [
      { question: "Can I compress a PNG without losing anything?", answer: "Yes, set the quality to 90 or more. The file may not get smaller. If it doesn't, you get your original back." },
      { question: "Why is my PNG so big?", answer: "PNG stores every pixel exactly. That suits logos and screenshots, but it makes photos very heavy." },
      { question: "Should I use PNG or WebP?", answer: "WebP for websites. PNG when you need to edit the file again or open it in older apps." },
    ],
    updated,
  },
  {
    slug: "convert-to-webp",
    shortName: "WebP",
    title: "Convert images to WebP",
    intro: "Set to WebP, quality 80.",
    meta: {
      title: "Convert JPG and PNG to WebP, Free | Tingy",
      description:
        "Turn JPG, PNG and AVIF into WebP, 100 at a time. At the same quality setting, WebP was 20% to 28% smaller than JPEG in our test.",
    },
    settings: { format: "webp", quality: 80 },
    question: "Is WebP smaller than JPEG?",
    answer:
      "Usually. At quality 80 and 1600 px wide, our three test photos were 20% to 28% smaller as WebP than as JPEG. The quality numbers of the two formats don't match exactly, so compare the result with your own eyes.",
    steps: ["Add JPG, PNG or AVIF files, up to 100 at a time.", "Press Compress. They come out as WebP.", "Download one, or all of them as a ZIP."],
    table: {
      title: "What we measured",
      columns: ["Photo, 1600 px wide", "JPEG", "WebP", "WebP is smaller by"],
      rows: [
        ["Sneaker", "167 KB", "133 KB", "20%"],
        ["Living room", "156 KB", "120 KB", "23%"],
        ["Burgers", "145 KB", "105 KB", "28%"],
      ],
    },
    faqs: [
      { question: "Which browsers open WebP?", answer: "Every current one, including Chrome, Safari, Firefox and Edge." },
      { question: "Does WebP keep transparency?", answer: "Yes, just like PNG." },
      { question: "Can I turn WebP back into JPG?", answer: "Yes. Add the WebP file and choose JPEG as the format." },
    ],
    updated,
  },
];
