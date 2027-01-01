import type { Metadata } from "next";
import { contentRepository } from "@/content";
import { siteUrl } from "@/lib/site-url";
import type { WorkEntry } from "@/lib/work-routes";
import { maturityLabels } from "@/lib/work-routes";

const profile = contentRepository.profileFacts[0];

export const SITE_NAME = profile.name;

/** Absolute page URL that matches the static export's trailing-slash routing. */
export function canonicalUrl(path: string): string {
  const url = siteUrl(path, { absolute: true });
  return process.env.NEXT_PUBLIC_TRAILING_SLASH === "true" && !url.endsWith("/")
    ? `${url}/`
    : url;
}

/**
 * Next.js merges metadata shallowly, so every route that sets `openGraph`
 * has to carry the shared site name and preview image itself.
 */
export function socialMetadata(
  openGraph: NonNullable<Metadata["openGraph"]> & {
    title: string;
    description: string;
  },
): Pick<Metadata, "openGraph" | "twitter"> {
  const image = {
    url: siteUrl("/social-preview.png", { absolute: true }),
    width: 1200,
    height: 630,
    alt: `${SITE_NAME}, software engineer and researcher`,
  };

  return {
    openGraph: {
      siteName: SITE_NAME,
      locale: "en_US",
      images: [image],
      ...openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title: openGraph.title,
      description: openGraph.description,
      images: [image],
    },
  };
}

function personId(): string {
  return `${canonicalUrl("/")}#person`;
}

export function personAndWebsiteJsonLd() {
  const url = canonicalUrl("/");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId(),
        name: profile.name,
        alternateName: profile.handle,
        description: profile.summary,
        jobTitle: "Software engineer and researcher",
        email: `mailto:${profile.email}`,
        url,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Dhaka",
          addressCountry: "BD",
        },
        ...(profile.company
          ? { worksFor: { "@type": "Organization", name: profile.company } }
          : {}),
        knowsAbout: profile.specialties,
        sameAs: contentRepository.socialLinks
          .map((link) => link.url)
          .filter((link) => link.startsWith("https://")),
      },
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: SITE_NAME,
        description: profile.headline,
        inLanguage: "en",
        url,
        publisher: { "@id": personId() },
      },
    ],
  };
}

export function projectJsonLd({ project }: WorkEntry) {
  const url = canonicalUrl(`/work/${project.slug}`);
  const repository = project.evidence.find(({ kind }) => kind === "repository");
  const person = { "@type": "Person", "@id": personId(), name: profile.name };

  return {
    "@context": "https://schema.org",
    "@type": repository ? "SoftwareSourceCode" : "CreativeWork",
    name: project.title,
    description: project.summary,
    url,
    mainEntityOfPage: url,
    // A contribution does not make the profile owner the author of the project.
    ...(project.authorship === "authored"
      ? { author: person }
      : { contributor: person }),
    ...(repository ? { codeRepository: repository.url } : {}),
    creativeWorkStatus: maturityLabels[project.maturity],
    keywords: [...project.technologies, ...project.topics],
    sameAs: project.evidence.map((link) => link.url),
  };
}
