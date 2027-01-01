import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ResearchDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/research/[slug]/page";
import ResearchPage, { metadata as catalogMetadata } from "@/app/research/page";
import { contentRepository } from "@/content";
import { researchStatusLabels, researchVenueLabel } from "@/lib/research";
import { siteUrl } from "@/lib/site-url";

afterEach(cleanup);

describe("research catalog route", () => {
  it("renders every research record with complete, status-aware fields", () => {
    render(<ResearchPage />);

    const catalog = screen.getByRole("list", { name: "Research outputs" });
    // Count records only; each record nests its own Evidence Links list.
    const records = within(catalog)
      .getAllByRole("listitem")
      .filter((item) => item.parentElement === catalog);
    expect(records).toHaveLength(contentRepository.researchOutputs.length);

    for (const output of contentRepository.researchOutputs) {
      const record = screen.getByRole("article", { name: output.title });
      expect(record).toHaveTextContent(researchStatusLabels[output.status]);
      expect(record).toHaveTextContent(String(output.year));
      expect(record).toHaveTextContent(output.outputType);
      expect(record).toHaveTextContent(output.authors.join(", "));
      expect(record).toHaveTextContent(researchVenueLabel(output));
      expect(record).toHaveTextContent(output.summary);

      const evidence = within(record).getByRole("list", {
        name: `${output.title} Evidence Links`,
      });
      expect(within(evidence).getAllByRole("link")).toHaveLength(
        output.evidence.length,
      );
      for (const link of output.evidence) {
        expect(
          within(evidence).getByRole("link", {
            name: `${link.label} (opens in a new tab)`,
          }),
        ).toHaveAttribute("href", link.url);
      }

      expect(
        within(record).getByRole("link", { name: "Read research record" }),
      ).toHaveAttribute("href", `/research/${output.slug}`);
    }
  });

  it("labels every missing venue from its verified research status", () => {
    const recordsWithoutVenues = contentRepository.researchOutputs.filter(
      (output) => !output.venue,
    );

    expect(recordsWithoutVenues.length).toBeGreaterThan(0);
    for (const output of recordsWithoutVenues) {
      const expectedLabel = {
        published: "Unavailable — no publication venue is publicly verified",
        ongoing: "Unavailable — work is ongoing",
        "in-preparation": "Unavailable — work is in preparation",
      }[output.status];

      expect(researchVenueLabel(output)).toBe(expectedLabel);
    }
  });

  it("links the verified Google Scholar and ResearchGate profiles", () => {
    render(<ResearchPage />);

    const profiles = screen.getByRole("complementary", {
      name: "Research profiles",
    });
    const expectedProfiles = contentRepository.socialLinks.filter(
      ({ platform }) =>
        platform === "google-scholar" || platform === "researchgate",
    );

    expect(within(profiles).getAllByRole("link")).toHaveLength(2);
    for (const profile of expectedProfiles) {
      expect(
        within(profiles).getByRole("link", {
          name: `${profile.label} (opens in a new tab)`,
        }),
      ).toHaveAttribute("href", profile.url);
    }
  });

  it("provides catalog-specific metadata and canonical URL", () => {
    expect(catalogMetadata).toMatchObject({
      title: "Research | Jehadur Rahman Emran",
      alternates: {
        canonical: siteUrl("/research", { absolute: true }),
      },
    });
    expect(catalogMetadata.description).toContain("Published, ongoing, and in-preparation");
  });
});

describe("research detail routes", () => {
  it("generates one static route for every research output", () => {
    expect(generateStaticParams()).toEqual(
      contentRepository.researchOutputs.map(({ slug }) => ({ slug })),
    );
  });

  it("renders detail fields, Evidence Links, and research profiles", async () => {
    for (const output of contentRepository.researchOutputs) {
      const page = await ResearchDetailPage({
        params: Promise.resolve({ slug: output.slug }),
      });
      const { unmount } = render(page);

      expect(
        screen.getByRole("heading", { level: 1, name: output.title }),
      ).toBeInTheDocument();
      expect(screen.getByText(output.summary)).toBeInTheDocument();
      expect(screen.getAllByText(researchStatusLabels[output.status]).length).toBeGreaterThan(0);
      expect(screen.getByText(output.authors.join(", "))).toBeInTheDocument();
      expect(screen.getByText(researchVenueLabel(output))).toBeInTheDocument();

      const evidenceSection = screen.getByRole("region", {
        name: "Evidence Links",
      });
      for (const evidence of output.evidence) {
        expect(
          within(evidenceSection).getByRole("link", {
            name: `${evidence.label} (opens in a new tab)`,
          }),
        ).toHaveAttribute("href", evidence.url);
      }

      expect(
        screen.getByRole("complementary", { name: "Research profiles" }),
      ).toBeInTheDocument();
      unmount();
    }
  });

  it("emits publication Structured Data only for published research", async () => {
    for (const output of contentRepository.researchOutputs) {
      const page = await ResearchDetailPage({
        params: Promise.resolve({ slug: output.slug }),
      });
      const { container, unmount } = render(page);
      const script = container.querySelector('script[type="application/ld+json"]');

      if (output.status === "published") {
        expect(script).not.toBeNull();
        const structuredData = JSON.parse(script?.textContent ?? "{}") as Record<string, unknown>;
        expect(structuredData).toMatchObject({
          "@context": "https://schema.org",
          "@type": "ScholarlyArticle",
          name: output.title,
          description: output.summary,
          datePublished: output.publicationDate,
          mainEntityOfPage: siteUrl(`/research/${output.slug}`, {
            absolute: true,
          }),
        });
        expect(structuredData).toHaveProperty("isPartOf");
      } else {
        expect(script).toBeNull();
      }

      unmount();
    }
  });

  it("provides unique metadata without publication claims for unpublished work", async () => {
    const metadataEntries = await Promise.all(
      contentRepository.researchOutputs.map(async (output) => ({
        output,
        metadata: await generateMetadata({
          params: Promise.resolve({ slug: output.slug }),
        }),
      })),
    );

    expect(new Set(metadataEntries.map(({ metadata }) => metadata.title)).size).toBe(
      contentRepository.researchOutputs.length,
    );

    for (const { output, metadata } of metadataEntries) {
      expect(metadata).toMatchObject({
        title: `${output.title} | Research`,
        description: output.summary,
        alternates: {
          canonical: siteUrl(`/research/${output.slug}`, { absolute: true }),
        },
      });

      if (output.status === "published") {
        expect(metadata.openGraph).toMatchObject({ type: "article" });
      } else {
        expect(metadata.openGraph).toMatchObject({ type: "website" });
        expect(metadata.openGraph).not.toHaveProperty("publishedTime");
      }
    }
  });
});
