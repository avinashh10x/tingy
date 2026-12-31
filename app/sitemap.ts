import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

// Change a date only when that page's content changes. Search engines ignore dates that always say today.
const PAGES = [
  { path: "", updated: "2026-12-31" },
  ...TOOLS.map(({ slug, updated }) => ({ path: `/${slug}`, updated })),
  { path: "/about", updated: "2026-12-31" },
  { path: "/privacy", updated: "2026-12-31" },
  { path: "/open-source", updated: "2026-12-31" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, updated }) => ({ url: `${SITE_URL}${path}`, lastModified: updated }));
}
