import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { categories } from "@/tools/categories";
import { tools } from "@/tools/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, priority: 1 },
    ...categories.map(({ id }) => ({ url: `${site.url}/category/${id}`, priority: 0.7 })),
    ...tools.map(({ slug }) => ({ url: `${site.url}/tools/${slug}`, priority: 0.8 })),
  ];
}
