import { breadcrumbs } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

/** Tells search engines where a page sits. Not shown on screen. */
export function Breadcrumbs({ name, path }: { name: string; path: string }) {
  return <JsonLd graph={[breadcrumbs(name, path)]} />;
}
