import type { MetadataRoute } from "next";
import { getCars } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

// Every car page, read from the database on each request so new cars appear right away
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cars = await getCars();
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    ...cars.map((c) => ({
      url: `${SITE_URL}/cars/${c.slug}`,
      lastModified: c.listed,
      changeFrequency: "weekly" as const,
      priority: c.sold ? 0.3 : 0.8,
    })),
  ];
}
