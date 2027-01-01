import type { MetadataRoute } from "next";
import { servicePath, services } from "@/lib/services";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    ...services.map((s) => ({ url: `${siteUrl}${servicePath(s.key)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${siteUrl}/estimate`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/accessibility`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
