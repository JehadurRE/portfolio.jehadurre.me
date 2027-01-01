import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  CredentialCatalog,
  JourneySection,
} from "@/app/components/HomeNarrative";
import WritingDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/writing/[slug]/page";
import WritingPage, { metadata as writingMetadata } from "@/app/writing/page";
import { contentRepository, type Credential, type JourneyEntry } from "@/content";
import {
  journeyKindLabels,
  journeyKindOrder,
  sortJourneyEntries,
} from "@/lib/journey";
import { siteUrl } from "@/lib/site-url";
import { getWritingSourceUrl, sortWritingEntries } from "@/lib/writing";

afterEach(cleanup);

describe("professional journey", () => {
  it("sorts newest first with deterministic kind and slug tie-breaks", () => {
    const entries: JourneyEntry[] = [
      {
        slug: "z-open-source",
        kind: "open-source",
        title: "Open source",
        startDate: "2025-04-12",
        summary: "Public milestone.",
      },
      {
        slug: "b-education",
        kind: "education",
        title: "Education B",
        startDate: "2025-04-12",
        summary: "Public education milestone.",
      },
      {
        slug: "a-education",
        kind: "education",
        title: "Education A",
        startDate: "2025-04-12",
        summary: "Public education milestone.",
      },
      {
        slug: "older",
        kind: "achievement",
        title: "Older achievement",
        startDate: "2024-01-01",
        summary: "Public achievement.",
      },
    ];

    expect(sortJourneyEntries(entries).map(({ slug }) => slug)).toEqual([
      "a-education",
      "b-education",
      "z-open-source",
      "older",
    ]);
    expect(entries.map(({ slug }) => slug)).toEqual([
      "z-open-source",
      "b-education",
      "a-education",
      "older",
    ]);
  });

  it("renders every verified milestone once and states which categories are empty", () => {
    render(<JourneySection />);

    const chronology = screen.getByRole("list", { name: "Chronological journey" });
    const renderedTitles = within(chronology)
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    const expectedTitles = sortJourneyEntries(contentRepository.journeyEntries).map(
      ({ title }) => title,
    );

    expect(renderedTitles).toEqual(expectedTitles);

    const coverage = screen.getByRole("list", { name: "Journey record coverage" });
    for (const kind of journeyKindOrder) {
      const category = within(coverage)
        .getByText(journeyKindLabels[kind])
        .closest("li");
      expect(category).not.toBeNull();

      const count = contentRepository.journeyEntries.filter(
        (entry) => entry.kind === kind,
      ).length;
      expect(
        within(category as HTMLElement).getByText(
          count > 0
            ? `${count} dated ${count === 1 ? "record" : "records"}`
            : "No verified dated record listed",
          { exact: true },
        ),
      ).toBeInTheDocument();
    }
  });
});

describe("writing routes", () => {
  it("renders a complete summary index in deterministic order", () => {
    render(<WritingPage />);

    const records = screen.getByRole("list", { name: "Writing records" });
    const renderedTitles = within(records)
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    const orderedEntries = sortWritingEntries(contentRepository.writing);

    expect(renderedTitles).toEqual(orderedEntries.map(({ title }) => title));
    expect(
      within(records).getAllByRole("link", { name: "Read writing record" }),
    ).toHaveLength(orderedEntries.length);
    for (const entry of orderedEntries) {
      expect(screen.getByText(entry.summary)).toBeInTheDocument();
    }
  });

  it("provides index metadata and one static detail route per writing record", () => {
    expect(writingMetadata).toMatchObject({
      title: "Writing | Jehadur Rahman Emran",
      alternates: {
        canonical: siteUrl("/writing", { absolute: true }),
      },
    });
    expect(generateStaticParams()).toEqual(
      contentRepository.writing.map(({ slug }) => ({ slug })),
    );
  });

  it("renders source-bound detail pages without inventing article bodies", async () => {
    for (const entry of contentRepository.writing) {
      const page = await WritingDetailPage({
        params: Promise.resolve({ slug: entry.slug }),
      });
      const { container, unmount } = render(page);

      expect(
        screen.getByRole("heading", { level: 1, name: entry.title }),
      ).toBeInTheDocument();
      expect(screen.getByText(entry.summary)).toBeInTheDocument();

      const sourceUrl = getWritingSourceUrl(entry);
      if (sourceUrl) {
        expect(
          screen.getByRole("link", { name: "Open original article" }),
        ).toHaveAttribute("href", sourceUrl);
      }

      const script = container.querySelector('script[type="application/ld+json"]');
      if (entry.status === "published") {
        const expectedCanonical = entry.localMarkdownFile
          ? siteUrl(`/writing/${entry.slug}`, { absolute: true })
          : sourceUrl;
        const structuredData = JSON.parse(script?.textContent ?? "{}") as Record<
          string,
          unknown
        >;
        expect(structuredData).toMatchObject({
          "@context": "https://schema.org",
          "@type": "Article",
          datePublished: entry.publicationDate,
          description: entry.summary,
          headline: entry.title,
          url: expectedCanonical,
        });
      } else {
        expect(script).toBeNull();
      }

      unmount();
    }
  });

  it("uses unique SEO metadata and the original article as canonical when verified", async () => {
    const metadataEntries = await Promise.all(
      contentRepository.writing.map(async (entry) => ({
        entry,
        metadata: await generateMetadata({
          params: Promise.resolve({ slug: entry.slug }),
        }),
      })),
    );

    expect(new Set(metadataEntries.map(({ metadata }) => metadata.title)).size).toBe(
      contentRepository.writing.length,
    );

    for (const { entry, metadata } of metadataEntries) {
      const sourceUrl = getWritingSourceUrl(entry);
      const expectedCanonical =
        entry.status === "published" && entry.localMarkdownFile
          ? siteUrl(`/writing/${entry.slug}`, { absolute: true })
          : (sourceUrl ?? siteUrl(`/writing/${entry.slug}`, { absolute: true }));
      expect(metadata).toMatchObject({
        title: `${entry.title} | Writing`,
        description: entry.summary,
        alternates: {
          canonical: expectedCanonical,
        },
      });
      expect(metadata.openGraph).toMatchObject({
        type: entry.status === "published" ? "article" : "website",
      });
    }
  });
});

describe("credential catalog", () => {
  it("renders optional identifiers and verification links only when supplied", () => {
    const credentials: Credential[] = [
      {
        slug: "verified-credential",
        title: "Verified Credential",
        issuer: "Example Issuer",
        issueDate: "2025-06-30",
        credentialId: "CRED-123",
        verification: {
          label: "Verify credential",
          url: "https://example.com/credentials/123",
          kind: "credential",
        },
      },
      {
        slug: "credential-with-optional-fields-omitted",
        title: "Credential Without Public Details",
        issuer: "Example Academy",
        issueDate: "2024-01-15",
      },
    ];

    render(<CredentialCatalog credentials={credentials} />);

    const catalog = screen.getByRole("complementary", { name: "Credentials" });
    const verifiedCredential = within(catalog)
      .getByRole("heading", { name: "Verified Credential" })
      .closest("li");
    const credentialWithoutDetails = within(catalog)
      .getByRole("heading", { name: "Credential Without Public Details" })
      .closest("li");

    expect(verifiedCredential).not.toBeNull();
    expect(credentialWithoutDetails).not.toBeNull();
    expect(within(verifiedCredential as HTMLElement).getByText("CRED-123")).toBeInTheDocument();
    expect(
      within(verifiedCredential as HTMLElement).getByRole("link", {
        name: /Verify credential/iu,
      }),
    ).toHaveAttribute("href", "https://example.com/credentials/123");
    expect(
      within(credentialWithoutDetails as HTMLElement).queryByText(
        "Credential identifier",
      ),
    ).not.toBeInTheDocument();
    expect(credentialWithoutDetails).toHaveTextContent(
      "Public verification link unavailable",
    );
  });

  it("renders an explicit truthful state when no credentials are verified", () => {
    render(<CredentialCatalog credentials={[]} />);

    const catalog = screen.getByRole("complementary", { name: "Credentials" });
    expect(catalog).toHaveTextContent(
      "No verified public credentials are listed. A credential will appear only after its issuer, issue date, and public verification details can be confirmed.",
    );
  });
});
