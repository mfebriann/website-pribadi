import type { MetadataRoute } from "next";
import { projects, projectPath, projectsPath } from "@/data/projects";
import { getSiteOrigin } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin();
  if (!origin) return [];
  return ["/", projectsPath, ...projects.map(({ slug }) => projectPath(slug))].map((path) => ({ url: new URL(path, origin).href }));
}
