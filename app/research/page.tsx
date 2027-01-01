import type { Metadata } from "next";
import { canonicalUrl, socialMetadata } from "@/lib/seo";
import { ResearchCatalog } from "./ResearchCatalog";

const title = "Research | Jehadur Rahman Emran";
const description =
  "Published, ongoing, and in-preparation research by Jehadur Rahman Emran, with verified authorship, venues, evidence, and profile links.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: canonicalUrl("/research"),
  },
  ...socialMetadata({
    title,
    description,
    type: "website",
    url: canonicalUrl("/research"),
  }),
};

export default function ResearchPage() {
  return <ResearchCatalog />;
}
