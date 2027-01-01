import type { Metadata } from "next";
import { contentRepository } from "@/content";
import { serializeJsonLd } from "@/lib/research";
import {
  SITE_NAME,
  canonicalUrl,
  personAndWebsiteJsonLd,
  socialMetadata,
} from "@/lib/seo";
import HomeNarrative from "./components/HomeNarrative";

const title = `${SITE_NAME} | Software Engineer and Researcher`;
const description = contentRepository.profileFacts[0].headline;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl("/") },
  ...socialMetadata({
    title,
    description,
    type: "website",
    url: canonicalUrl("/"),
  }),
};

export default function Home() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(personAndWebsiteJsonLd()),
        }}
        type="application/ld+json"
      />
      <HomeNarrative />
    </>
  );
}
