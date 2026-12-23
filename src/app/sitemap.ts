import type { MetadataRoute } from "next";
import { createSeedBundle } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    "https://phamhung08.id.vn";
  const now = new Date();
  const seed = createSeedBundle();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/blueprint`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/verify`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/cv`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  const verifyRoutes: MetadataRoute.Sitemap = seed.verifications.map((v) => ({
    url: `${siteUrl}/verify/${encodeURIComponent(v.verifyCode)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const postRoutes: MetadataRoute.Sitemap = seed.posts.map((p) => ({
    url: `${siteUrl}/posts/${encodeURIComponent(p.slug)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...verifyRoutes, ...postRoutes];
}
