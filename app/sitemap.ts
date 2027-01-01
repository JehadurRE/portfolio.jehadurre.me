import type { MetadataRoute } from "next";
import { contentRepository } from "@/content";
import { canonicalUrl } from "@/lib/seo";
import { getWorkEntries } from "@/lib/work-routes";
import { getWritingSourceUrl } from "@/lib/writing";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/work",
    "/research",
    "/writing",
    ...getWorkEntries().map(({ project }) => `/work/${project.slug}`),
    ...contentRepository.researchOutputs.map(({ slug }) => `/research/${slug}`),
    // Writing records canonicalised to their publisher are left out.
    ...contentRepository.writing
      .filter((entry) => !getWritingSourceUrl(entry))
      .map(({ slug }) => `/writing/${slug}`),
  ];

  return paths.map((path) => ({ url: canonicalUrl(path) }));
}
