import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  return {
    rules: { userAgent: "*", disallow: origin ? ["/api/"] : "/" },
    sitemap: origin ? new URL("/sitemap.xml", origin).href : undefined,
  };
}
