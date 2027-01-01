import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WorkPage, { metadata as workMetadata } from "@/app/work/page";
import WorkDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/work/[slug]/page";
import { contentRepository } from "@/content";
import { siteUrl } from "@/lib/site-url";
import { getRelatedWork, getWorkEntries } from "@/lib/work-routes";

describe("work route data", () => {
  it("generates one static detail route for every authored Project and contribution", () => {
    const expectedSlugs = [
      ...contentRepository.authoredProjects,
      ...contentRepository.contributions,
    ].map(({ slug }) => slug);

    expect(generateStaticParams().map(({ slug }) => slug)).toEqual(expectedSlugs);
    expect(getWorkEntries()).toHaveLength(expectedSlugs.length);
  });

  it("creates unique, content-specific metadata and canonical URLs", async () => {
    const generated = await Promise.all(
      getWorkEntries().map(async ({ project }) => ({
        project,
        metadata: await generateMetadata({
          params: Promise.resolve({ slug: project.slug }),
        }),
      })),
    );

    expect(workMetadata.title).toContain("Project Catalog");
    expect(typeof workMetadata.description).toBe("string");
    expect(workMetadata.description).not.toBe("");
    expect(workMetadata.alternates?.canonical).toBe(
      siteUrl("/work", { absolute: true }),
    );

    const titles = generated.map(({ metadata }) => metadata.title);
    expect(new Set(titles)).toHaveLength(generated.length);

    for (const { metadata, project } of generated) {
      expect(metadata.title).toContain(project.title);
      expect(metadata.description).toBe(project.summary);
      expect(metadata.alternates?.canonical).toBe(
        siteUrl(`/work/${project.slug}`, { absolute: true }),
      );
      expect(metadata.openGraph?.title).toBe(metadata.title);
      expect(metadata.openGraph?.description).toBe(project.summary);
    }
  });

  it("prioritizes related work with a shared category and excludes the current route", () => {
    const related = getRelatedWork("bijoy2unicode");

    expect(related).toHaveLength(3);
    expect(related.every(({ project }) => project.slug !== "bijoy2unicode")).toBe(true);
    expect(
      related[0].project.category.some((category) =>
        contentRepository.authoredProjects[0].category.includes(category),
      ),
    ).toBe(true);
  });
});

describe("work pages", () => {
  /** Validates: Requirements 3.5, 3.6, 9.1, 9.4 */
  it("renders the catalog with a stable detail link for every Project", () => {
    render(<WorkPage />);

    expect(
      screen.getByRole("heading", {
        name: "Systems, language tools, and product work.",
      }),
    ).toBeVisible();

    for (const { project } of getWorkEntries()) {
      const projectLink = screen.getByRole("link", { name: project.title });
      expect(projectLink).toHaveAttribute("href", `/work/${project.slug}`);
    }
  });

  /** Validates: Requirements 3.4, 3.5, 9.4 */
  it("renders every required narrative section for a verified Case Study", async () => {
    const caseStudy = contentRepository.caseStudies[0];
    const project = contentRepository.authoredProjects.find(
      ({ slug }) => slug === caseStudy.projectSlug,
    );
    expect(project).toBeDefined();

    render(
      await WorkDetailPage({
        params: Promise.resolve({ slug: caseStudy.projectSlug }),
      }),
    );

    expect(screen.getByRole("heading", { level: 1, name: project?.title })).toBeVisible();
    for (const heading of [
      "Context",
      "Problem",
      "Role",
      "Constraints",
      "Major decisions",
      "Implementation",
      "Verified outcomes",
      "Case Study evidence",
      "Related work",
    ]) {
      expect(screen.getByRole("heading", { name: heading })).toBeVisible();
    }

    const evidence = screen.getByRole("complementary", {
      name: `${project?.title} evidence`,
    });
    for (const link of caseStudy.evidence) {
      expect(within(evidence).getByRole("link", { name: new RegExp(link.label, "u") })).toHaveAttribute(
        "href",
        link.url,
      );
    }
  });

  /** Validates: Requirements 3.6 */
  it("keeps a Project without verified Case Study material concise", async () => {
    const conciseEntry = getWorkEntries().find(({ caseStudy }) => !caseStudy);
    expect(conciseEntry).toBeDefined();

    render(
      await WorkDetailPage({
        params: Promise.resolve({ slug: conciseEntry?.project.slug ?? "" }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Why this page is concise" }),
    ).toBeVisible();
    expect(screen.getByText(/those details are not inferred/iu)).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Major decisions" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Project evidence" })).toBeVisible();
  });
});
