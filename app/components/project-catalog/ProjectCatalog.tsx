"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ProjectAuthorship, ProjectDiscoveryState, ProjectRecord } from "@/lib/project-discovery";
import {
  discoverProjects,
  emptyProjectFilters,
  getProjectFilterOptions,
  hasProjectDiscoverySettings,
  parseProjectDiscoveryParams,
  projectCategoryLabels,
  projectMaturityLabels,
  serializeProjectDiscoveryState,
} from "@/lib/project-discovery";
import styles from "./ProjectCatalog.module.css";

export interface ProjectCatalogProps {
  projects: readonly ProjectRecord[];
}

const initialDiscoveryState: ProjectDiscoveryState = {
  query: "",
  filters: emptyProjectFilters,
};

function sentenceCase(value: string): string {
  return value
    .replaceAll("-", " ")
    .replace(/^./u, (character) => character.toUpperCase());
}

function toggleValue<T extends string>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((currentValue) => currentValue !== value)
    : [...values, value];
}

function resultCountLabel(count: number): string {
  return `${count} ${count === 1 ? "project" : "projects"}`;
}

function activeConstraintDescription(state: ProjectDiscoveryState): string {
  const constraints: string[] = [];
  if (state.query.trim()) constraints.push(`the search “${state.query.trim()}”`);
  if (state.filters.authorship !== "all") {
    constraints.push(
      state.filters.authorship === "authored" ? "authored work" : "community contributions",
    );
  }
  if (state.filters.categories.length > 0) {
    constraints.push(`${state.filters.categories.length} selected ${state.filters.categories.length === 1 ? "category" : "categories"}`);
  }
  if (state.filters.technologies.length > 0) {
    constraints.push(`${state.filters.technologies.length} selected ${state.filters.technologies.length === 1 ? "technology" : "technologies"}`);
  }
  if (state.filters.maturity.length > 0) {
    constraints.push(`${state.filters.maturity.length} selected maturity ${state.filters.maturity.length === 1 ? "status" : "statuses"}`);
  }

  return constraints.length > 0 ? constraints.join(", ") : "the current discovery settings";
}

function ProjectRecordCard({ project }: { project: ProjectRecord }) {
  return (
    <article className={styles.projectCard} id={`catalog-${project.slug}`}>
      <header>
        <div className={styles.recordMeta}>
          <span>{project.authorship === "authored" ? "Authored work" : "Community contribution"}</span>
          <span>{sentenceCase(project.repositoryType)} repository</span>
          <span>Maturity: {projectMaturityLabels[project.maturity]}</span>
        </div>
        <h2>
          <Link href={`/work/${project.slug}`}>{project.title}</Link>
        </h2>
        <p className={styles.summary}>{project.summary}</p>
      </header>

      <dl className={styles.projectDetails}>
        <div>
          <dt>Categories</dt>
          <dd>{project.category.map((category) => projectCategoryLabels[category]).join(", ")}</dd>
        </div>
        <div>
          <dt>Technology</dt>
          <dd>{project.technologies.join(", ")}</dd>
        </div>
        <div>
          <dt>Topics</dt>
          <dd>{project.topics.join(", ")}</dd>
        </div>
      </dl>

      <div className={styles.evidence}>
        <h3>Evidence</h3>
        <ul>
          {project.evidence.map((evidence) => (
            <li key={evidence.url}>
              <a href={evidence.url} rel="noreferrer">
                {evidence.label} <span>(external)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function ProjectCatalog({ projects }: ProjectCatalogProps) {
  const [discovery, setDiscovery] = useState<ProjectDiscoveryState>(initialDiscoveryState);
  const urlStateReady = useRef(false);
  const controlId = useId();
  const options = useMemo(() => getProjectFilterOptions(projects), [projects]);
  const results = useMemo(() => discoverProjects(projects, discovery), [projects, discovery]);
  const hasSettings = hasProjectDiscoverySettings(discovery);

  useEffect(() => {
    let active = true;
    const restoreFromUrl = () => {
      if (!active) return;
      setDiscovery(parseProjectDiscoveryParams(new URLSearchParams(window.location.search), projects));
    };

    queueMicrotask(() => {
      if (!active) return;
      urlStateReady.current = true;
      restoreFromUrl();
    });
    window.addEventListener("popstate", restoreFromUrl);
    return () => {
      active = false;
      window.removeEventListener("popstate", restoreFromUrl);
    };
  }, [projects]);

  useEffect(() => {
    if (!urlStateReady.current) return;

    const parameters = serializeProjectDiscoveryState(
      discovery,
      new URLSearchParams(window.location.search),
    );
    const search = parameters.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(window.history.state, "", nextUrl);
    }
  }, [discovery]);

  function setAuthorship(authorship: ProjectAuthorship | "all") {
    setDiscovery((current) => ({
      ...current,
      filters: { ...current.filters, authorship },
    }));
  }

  function resetDiscovery() {
    setDiscovery({ query: "", filters: emptyProjectFilters });
  }

  return (
    <div className={styles.catalog}>
      <section aria-labelledby={`${controlId}-discovery-title`} className={styles.discoveryPanel}>
        <div className={styles.discoveryHeading}>
          <div>
            <h2 id={`${controlId}-discovery-title`}>Find relevant work</h2>
            <p>
              Search project titles, descriptions, technologies, topics, and work sections.
            </p>
          </div>
          <button disabled={!hasSettings} onClick={resetDiscovery} type="button">
            Reset discovery
          </button>
        </div>

        <div className={styles.searchControl}>
          <label htmlFor={`${controlId}-query`}>Search projects</label>
          <input
            autoComplete="off"
            id={`${controlId}-query`}
            onChange={(event) =>
              setDiscovery((current) => ({ ...current, query: event.target.value }))
            }
            placeholder="Try Unicode, TypeScript, mobile, or community"
            type="search"
            value={discovery.query}
          />
        </div>

        <div className={styles.filterGrid}>
          <fieldset>
            <legend>Authorship</legend>
            {(["all", "authored", "contribution"] as const).map((authorship) => (
              <label key={authorship}>
                <input
                  checked={discovery.filters.authorship === authorship}
                  name={`${controlId}-authorship`}
                  onChange={() => setAuthorship(authorship)}
                  type="radio"
                  value={authorship}
                />
                {authorship === "all"
                  ? "All work"
                  : authorship === "authored"
                    ? "Authored work"
                    : "Contributions"}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Category</legend>
            {options.categories.map((category) => (
              <label key={category}>
                <input
                  checked={discovery.filters.categories.includes(category)}
                  onChange={() =>
                    setDiscovery((current) => ({
                      ...current,
                      filters: {
                        ...current.filters,
                        categories: toggleValue(current.filters.categories, category),
                      },
                    }))
                  }
                  type="checkbox"
                  value={category}
                />
                {projectCategoryLabels[category]}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Technology</legend>
            <div className={styles.scrollOptions}>
              {options.technologies.map((technology) => (
                <label key={technology}>
                  <input
                    checked={discovery.filters.technologies.includes(technology)}
                    onChange={() =>
                      setDiscovery((current) => ({
                        ...current,
                        filters: {
                          ...current.filters,
                          technologies: toggleValue(current.filters.technologies, technology),
                        },
                      }))
                    }
                    type="checkbox"
                    value={technology}
                  />
                  {technology}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Maturity</legend>
            {options.maturity.map((maturity) => (
              <label key={maturity}>
                <input
                  checked={discovery.filters.maturity.includes(maturity)}
                  onChange={() =>
                    setDiscovery((current) => ({
                      ...current,
                      filters: {
                        ...current.filters,
                        maturity: toggleValue(current.filters.maturity, maturity),
                      },
                    }))
                  }
                  type="checkbox"
                  value={maturity}
                />
                {projectMaturityLabels[maturity]}
              </label>
            ))}
          </fieldset>
        </div>
      </section>

      <div className={styles.resultHeading}>
        <p aria-live="polite" role="status">
          <strong>{resultCountLabel(results.length)}</strong>
          {hasSettings ? ` matching ${activeConstraintDescription(discovery)}` : " in the catalog"}
        </p>
        <p>Curated local records remain available without GitHub data or client enhancement.</p>
      </div>

      {results.length > 0 ? (
        <div className={styles.projectList}>
          {results.map((project) => (
            <ProjectRecordCard key={project.slug} project={project} />
          ))}
        </div>
      ) : (
        <section aria-labelledby={`${controlId}-empty-title`} className={styles.emptyState}>
          <h2 id={`${controlId}-empty-title`}>No projects match these settings.</h2>
          <p>
            No local project matches {activeConstraintDescription(discovery)}. Clear the search and filters to browse the complete catalog.
          </p>
          <button onClick={resetDiscovery} type="button">
            Reset and show all projects
          </button>
        </section>
      )}
    </div>
  );
}
