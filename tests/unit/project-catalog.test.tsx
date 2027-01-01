import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectCatalog } from "@/app/components/project-catalog/ProjectCatalog";
import WorkPage from "@/app/work/page";
import { contentRepository } from "@/content";
import type { ProjectRecord } from "@/lib/project-discovery";

const projects: ProjectRecord[] = [
  ...contentRepository.authoredProjects,
  ...contentRepository.contributions,
];

afterEach(() => {
  window.history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

describe("Project Catalog", () => {
  /** Validates: Requirements 3.1, 3.2, 3.7, 5.7, 7.5 */
  it("prerenders every local Project and its evidence without client enhancement", () => {
    const html = renderToStaticMarkup(<ProjectCatalog projects={projects} />);
    const document = new DOMParser().parseFromString(html, "text/html");
    const text = document.body.textContent ?? "";

    expect(document.querySelectorAll("article")).toHaveLength(projects.length);
    for (const project of projects) {
      expect(text).toContain(project.title);
      expect(text).toContain(project.summary);
      expect(text).toContain(
        project.repositoryType.replace(/^./u, (character) => character.toUpperCase()),
      );
      expect(text).toContain(
        project.maturity
          .replaceAll("-", " ")
          .replace(/^./u, (character) => character.toUpperCase()),
      );
      for (const technology of project.technologies) expect(text).toContain(technology);
      for (const evidence of project.evidence) {
        expect(document.querySelector(`a[href="${evidence.url}"]`)).not.toBeNull();
      }
    }
  });

  /** Validates: Requirements 1.4, 3.7, 5.7 */
  it("keeps authorship labels and curated catalog content available without optional data", () => {
    const optionalGithubRequest = vi.fn(() =>
      Promise.reject(new Error("Optional GitHub data unavailable")),
    );
    vi.stubGlobal("fetch", optionalGithubRequest);

    const { container } = render(<WorkPage />);

    for (const project of projects) {
      const article = container.querySelector<HTMLElement>(`#catalog-${project.slug}`);
      expect(article).not.toBeNull();
      expect(article).toHaveTextContent(
        project.authorship === "authored" ? "Authored work" : "Community contribution",
      );
      expect(article?.querySelector(`a[href="/work/${project.slug}"]`)).not.toBeNull();
    }
    expect(optionalGithubRequest).not.toHaveBeenCalled();
  });

  /** Validates: Requirements 5.2, 5.3 */
  it("restores discovery settings from the URL and reports the result count", async () => {
    window.history.replaceState(
      null,
      "",
      "/work?q=unicode&authorship=authored&category=bangla-computing&technology=TypeScript&maturity=stable",
    );
    render(<ProjectCatalog projects={projects} />);

    await waitFor(() =>
      expect(screen.getByRole("searchbox", { name: "Search projects" })).toHaveValue(
        "unicode",
      ),
    );
    expect(screen.getByRole("radio", { name: "Authored work" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Bangla computing" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "TypeScript" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Stable" })).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("2 projects");
    expect(screen.getByRole("heading", { name: "Bijoy2Unicode" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "bangla-normalize" })).toBeVisible();
  });

  /** Validates: Requirements 5.3, 5.4 */
  it("synchronizes changes to the URL and resets an explanatory empty state", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/work?ref=portfolio");
    render(<ProjectCatalog projects={projects} />);

    const search = screen.getByRole("searchbox", { name: "Search projects" });
    await waitFor(() => expect(search).toHaveValue(""));
    await user.type(search, "no matching project");

    expect(
      await screen.findByRole("heading", { name: "No projects match these settings." }),
    ).toBeVisible();
    expect(screen.getByText(/No local project matches the search/u)).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("0 projects");
    await waitFor(() => {
      const parameters = new URLSearchParams(window.location.search);
      expect(parameters.get("q")).toBe("no matching project");
      expect(parameters.get("ref")).toBe("portfolio");
    });

    await user.click(screen.getByRole("button", { name: "Reset and show all projects" }));

    expect(screen.getByRole("status")).toHaveTextContent(`${projects.length} projects`);
    expect(screen.queryByText("No projects match these settings.")).not.toBeInTheDocument();
    await waitFor(() => expect(new URLSearchParams(window.location.search).has("q")).toBe(false));
  });
});
