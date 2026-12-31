import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { Geist } from "next/font/google";
import Footer from "@/components/Footer";
import { Header } from "@/components/Header";
import { ThemeScript } from "@/components/ThemeScript";
import { Toasts } from "@/components/Toasts";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });

const title = "Tingy: Free Image Compressor for Websites (JPG, PNG, WebP)";
const description =
  "Compress website images and product photos, 100 at a time. Set an exact size limit and compare before and after. Free, open source, no account.";

export const metadata: Metadata = {
  ...pageMetadata({ title, description, path: "/" }),
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Tingy" },
  alternates: undefined,
  applicationName: "Tingy",
  authors: [{ name: "Avi", url: "https://github.com/avinashh10x" }],
  creator: "Avi",
  verification: { google: "11fc782f0c5ff31a" },
};

export const viewport: Viewport = {
  themeColor: "#f2f4f7",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
        <Toasts />
        <Analytics />
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
