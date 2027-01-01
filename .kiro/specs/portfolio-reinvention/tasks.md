# Implementation Plan

## Overview

This plan implements the approved recruiter-first portfolio as a static, accessible Next.js application. Tasks preserve truthful evidence, isolate the single 3D hero experience, and validate every release through automated and manual quality gates.

## Tasks

## 1. Foundation and Content Integrity

- [x] 1.1 Modernize the project toolchain and test foundation
  - Update the supported Next.js, React, TypeScript, Tailwind, React Three Fiber, and lint packages together, resolving compatibility changes without altering deployment behavior.
  - Add Vitest, Testing Library, `jest-axe`, Playwright, and `fast-check`, with single-run scripts for type checking, linting, unit tests, component tests, end-to-end tests, and production builds.
  - Remove development-only Leva controls and console logging from production paths.
  - _Requirements: 7.6, 11.1, 11.3, 11.5_

- [x] 1.2 Implement the Chrysanthemum Identity foundations
  - Add semantic color, spacing, typography, focus, radius, and motion tokens to Tailwind and global CSS.
  - Add the locally licensed Archivo variable font when available, retaining local Geist as the deterministic fallback.
  - Implement responsive container, twelve-column desktop grid, single-column mobile grid, readable line lengths, light and dark color tokens, and global Reduced Motion rules.
  - _Requirements: 2.1, 6.1, 6.2, 6.6, 6.7_

- [x] 1.3 Build typed content models, validation, and URL helpers
  - Create separate typed collections and runtime schemas for profile facts, authored Projects, contributions, Case Studies, research outputs, journey entries, credentials, writing, social links, and navigation.
  - Validate required fields, dates, statuses, allowed URL schemes, evidence, unique slugs, and Case Study completeness during development and build.
  - Add one base-path-aware URL helper used by internal routes, assets, metadata, Structured Data, and tests.
  - Produce actionable validation errors that identify the collection, slug, and field.
  - _Requirements: 1.4, 1.5, 1.6, 3.2, 3.4, 4.1, 4.2, 4.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 1.4 Curate and verify the initial Content Repository
  - Verify current profile, company, location, availability, social profiles, résumé path, repository authorship, release links, package links, research status, publication metadata, credentials, and achievements against public Evidence Links.
  - Populate a focused Project Catalog and four evidence-rich Case Studies covering Bijoy2Unicode, developer infrastructure, Bangla-language work, and full-stack or applied-AI work.
  - Populate research, journey, writing, and credential collections without unsupported counters or inferred outcomes.
  - Add the current résumé asset and verify every public link used by the interface.
  - _Requirements: 1.1, 1.4, 1.5, 1.6, 3.1, 3.2, 3.3, 3.4, 3.6, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 8.1, 8.2_

- [x] 1.5 Write the property test for Property 1: Evidence integrity
  - Generate claims, quantitative outcomes, and evidence mutations with `fast-check` for at least 100 cases.
  - Assert that accepted claims always retain valid evidence and unsupported quantitative claims fail validation or disappear from rendered data.
  - _Requirements: 1.5, 1.6_

- [x] 1.6 Write the property test for Property 2: Content-schema soundness
  - Generate valid Projects, Case Studies, research outputs, credentials, URLs, and slugs with `fast-check` for at least 100 cases.
  - Mutate required fields, URL schemes, statuses, and slugs, then assert validation rejects the offending records with actionable errors.
  - _Requirements: 3.2, 3.4, 4.1, 4.2, 4.4, 10.1, 10.3, 10.4_

- [ ]* 1.7 Add an opt-in GitHub snapshot updater
  - Add a non-runtime script that refreshes approved public repository facts into a reviewable snapshot without overwriting curated descriptions, authorship, ordering, or fallback content.
  - Ensure missing credentials, rate limits, or network failures leave the checked-in Content Repository unchanged.
  - _Requirements: 3.7, 7.5, 7.6_

- [x] 1.8 Checkpoint: validate the content foundation
  - Run type checking, schema tests, Property 1, Property 2, linting, and a production build before UI work continues.
  - _Requirements: 10.1, 10.3, 10.4, 11.1, 11.5_

## 2. Application Shell and Theme

- [x] 2.1 Build the semantic application shell
  - Implement the visible-on-focus skip link, header, desktop navigation, accessible mobile navigation, main landmark, contact-aware footer, and current-section treatment.
  - Preserve direct access to work, research, journey, writing, contact, résumé, and social profiles without JavaScript-only navigation.
  - Implement focus management, Escape dismissal, and focus restoration for the mobile navigation.
  - _Requirements: 5.1, 5.5, 5.7, 6.1, 6.3, 6.4, 6.6, 6.8, 8.1, 8.7_

- [x] 2.2 Implement the Theme Controller without a paint flash
  - Add light, dark, and system modes with an accessible control, persisted preference, system-change handling, and a pre-paint initialization script.
  - Test first load, stored mode, system mode, keyboard operation, and hydration consistency.
  - _Requirements: 2.8, 6.1, 11.3_

- [x] 2.3 Build the HTML-first home-page narrative
  - Implement the ordered introduction, selected-work, capabilities, research, journey, writing and credentials, and contact section boundaries as Server Components.
  - Place the professional summary, availability, and three Primary Actions in the initial viewport while keeping meaningful content outside the canvas.
  - Add restrained petal geometry only where it communicates grouping or continuity.
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 5.7, 6.8_

- [x] 2.4 Test the shell, navigation, theme, and static baseline
  - Add component accessibility checks for landmarks, heading order, accessible names, focus order, touch targets, mobile navigation, skip-link behavior, and color-mode controls.
  - Verify essential content and direct links remain in generated HTML before hydration.
  - _Requirements: 5.1, 5.5, 6.1, 6.3, 6.4, 6.5, 6.6, 6.8, 11.3_

## 3. Signature Chrysanthemum Experience

- [x] 3.1 Create the Alternative Rendering
  - Build a lightweight responsive SVG or CSS composition that combines chrysanthemum geometry with the avatar silhouette and software-network motif.
  - Reserve its final aspect ratio, mark decorative parts correctly, and make it the loading, failure, Reduced Motion, and no-WebGL presentation.
  - _Requirements: 2.5, 2.6, 6.5, 7.2, 7.3_

- [x] 3.2 Build the procedural 3D chrysanthemum and avatar composition
  - Refactor the existing avatar loader into a production component with no debug controls or logs.
  - Create instanced petals, pollen center, and low-cost graph nodes using React Three Fiber, keeping required content in HTML.
  - Use the existing avatar asset and only the animation needed by the approved hero composition.
  - _Requirements: 2.1, 2.2, 2.3, 7.7_

- [x] 3.3 Implement the Motion Controller and one hero transition
  - Add bounded fine-pointer parallax, bloom-to-network progress near the selected-work boundary, reversible state, and a stable Reduced Motion state.
  - Pause rendering when the scene is outside the viewport or the document is hidden, and handle WebGL context loss without repeated retries.
  - Cap device pixel ratio by capability and ensure motion never obscures hero content.
  - _Requirements: 2.3, 2.4, 2.5, 2.6, 2.7, 6.7, 7.4_

- [x] 3.4 Defer and optimize Signature Experience assets
  - Dynamically load the Three.js client bundle after essential hero HTML and actions render.
  - Optimize the current approximately 1.03 MB avatar and remove requests for unused FBX animations from the critical path.
  - Preserve the Alternative Rendering during loading and asset failures, with fixed dimensions to prevent layout shift.
  - _Requirements: 7.1, 7.2, 7.3, 7.5, 7.7_

- [x] 3.5 Test Signature Experience states
  - Add component and browser tests for Reduced Motion, WebGL failure, context loss, off-screen pause, hidden-document pause, asset failure, and bounded pointer response.
  - Add visual snapshots for light, dark, mobile, desktop, and Alternative Rendering states.
  - _Requirements: 2.3, 2.5, 2.6, 2.7, 6.7, 7.4, 7.5, 11.3_

## 4. Work, Discovery, and Case Studies

- [x] 4.1 Implement selected work on the home page
  - Build four deliberately varied editorial Case Study previews with problem, role, key decision, technology, status, and Evidence Links.
  - Distinguish authored work from contributions and show maturity without relying on color alone.
  - Track only allowed engagement events through the Analytics Adapter.
  - _Requirements: 1.4, 3.1, 3.2, 3.3, 3.6, 10.6, 10.7_

- [x] 4.2 Build the searchable Project Catalog
  - Implement query normalization, scored matching across titles, descriptions, technologies, topics, and section terms, plus authorship, category, technology, and maturity filters.
  - Synchronize discovery state with URL search parameters, show an explicit result count, and provide an explanatory empty state with reset control.
  - Keep all Project content browseable when optional GitHub data or client enhancement is unavailable.
  - _Requirements: 3.1, 3.2, 3.7, 5.2, 5.3, 5.4, 5.7, 7.5_

- [x] 4.3 Generate Project and Case Study routes
  - Add `/work` and static `/work/[slug]` routes with unique titles, summaries, canonical URLs, evidence sections, technology and maturity metadata, and related-work navigation.
  - Render concise detail pages for Projects without sufficient Case Study evidence and complete narratives only for verified Case Studies.
  - Restore focus appropriately after client-side Deep Link navigation.
  - _Requirements: 3.4, 3.5, 3.6, 5.5, 9.1, 9.4_

- [x] 4.4 Add Case Study media and evidence presentation
  - Produce optimized screenshots, diagrams, code excerpts, and accessible captions only where they explain a decision or outcome.
  - Reserve media dimensions, supply meaningful text alternatives, and link outcomes to their supporting evidence.
  - _Requirements: 1.5, 3.4, 6.5, 7.3, 7.7_

- [ ] 4.5 Write the property test for Property 3: Discovery equivalence
  - Generate Project collections, normalized queries, and filter combinations with `fast-check` for at least 100 cases.
  - Compare production search-and-filter output with a simple reference predicate and assert that result counts always match output length.
  - _Requirements: 5.2, 5.3_

- [ ] 4.6 Test work discovery and Project routes
  - Cover query and filter changes, URL restoration, empty results, reset behavior, authored-versus-contribution labels, no-JavaScript catalog content, and optional-data failure.
  - Add keyboard and automated accessibility tests for catalog controls and Project navigation.
  - _Requirements: 1.4, 3.5, 3.7, 5.3, 5.4, 5.5, 5.7, 6.1, 6.3, 11.3_

## 5. Research, Journey, Writing, and Credentials

- [x] 5.1 Build the evidence-linked capability matrix
  - Organize capabilities around demonstrated domains instead of self-rated stars or unsupported years.
  - Link each capability to relevant Projects, research outputs, credentials, or writing.
  - _Requirements: 1.5, 1.6, 3.1, 4.5_

- [x] 5.2 Build the Research Catalog and detail routes
  - Implement `/research` and static `/research/[slug]` routes with authors, year, output type, verified venue, summary, status, Evidence Links, and research-profile links.
  - Give published, ongoing, and in-preparation work distinct textual labels and omit publication Structured Data for unpublished work.
  - _Requirements: 4.1, 4.2, 4.3, 4.6, 9.1, 9.3, 9.4, 9.5_

- [x] 5.3 Build the chronological journey, writing index, and credentials
  - Render experience, education, certifications, achievements, and open-source milestones in a deterministic chronology.
  - Add writing summaries and static detail or canonical external routes without inventing article bodies.
  - Render credential issuer, date, identifier when available, and verification link.
  - _Requirements: 4.4, 4.5, 5.7, 9.1, 9.3_

- [ ] 5.4 Write the property test for Property 4: Journey ordering
  - Generate journey entries and tied dates with `fast-check` for at least 100 cases.
  - Compare displayed ordering with the documented reference sort while asserting no entry is lost or duplicated.
  - _Requirements: 4.5_

- [ ] 5.5 Test research, journey, writing, and credential behavior
  - Cover missing venues, ongoing statuses, evidence links, stable chronology, credential optional fields, route metadata, and keyboard navigation.
  - Run automated accessibility checks on research and writing indexes and representative detail routes.
  - _Requirements: 4.1, 4.2, 4.4, 4.5, 4.6, 6.1, 9.4, 9.5, 11.3_

## 6. Global Search, Contact, and Privacy

- [x] 6.1 Implement the global Search Palette
  - Generate a static search index from sections, Projects, research, writing, and credentials.
  - Implement labelled dialog behavior, `Ctrl/Command + K`, arrow-key selection, Enter activation, Escape dismissal, focus trapping, and focus restoration.
  - Keep persistent navigation and direct indexes available if palette initialization fails.
  - _Requirements: 5.2, 5.5, 5.6, 5.7, 6.1, 6.3, 7.5_

- [x] 6.2 Implement direct contact and conversion paths
  - Build the contact statement, email, GitHub, LinkedIn, Google Scholar, ResearchGate, résumé, location, remote availability, and opportunity-status presentation from the Content Repository.
  - Clearly indicate external destinations and keep all direct actions in server-rendered HTML.
  - _Requirements: 8.1, 8.2, 8.7, 6.8_

- [x] 6.3 Implement the optional Contact Provider adapter and form states
  - Render the form only when provider configuration is valid; otherwise render direct contact actions.
  - Validate name, email, subject, and message at the trust boundary without exposing private keys.
  - Announce success, clear successful submissions, preserve failed submissions, handle cancellation and timeout, and expose the email fallback.
  - _Requirements: 8.3, 8.4, 8.5, 8.6, 10.5_

- [x] 6.4 Implement the Analytics Adapter privacy boundary
  - Add a no-op default and an allow-listed engagement-event interface that never blocks user actions.
  - Strip unapproved metadata keys and prohibit serialization of contact-form names, addresses, subjects, and messages.
  - Keep the site free of analytics requests when no adapter is configured.
  - _Requirements: 10.5, 10.6, 10.7_

- [x] 6.5 Write the property test for Property 5: Analytics privacy boundary
  - Generate engagement events and arbitrary metadata with `fast-check` for at least 100 cases.
  - Assert serialized output contains only allow-listed keys and never includes generated contact-form contents.
  - _Requirements: 10.6_

- [ ] 6.6 Test global search, contact, and analytics fallbacks
  - Cover keyboard-only Search Palette use, result activation, initialization failure, configured and unconfigured contact states, success, failure, value retention, timeout, no-op analytics, and adapter failure.
  - Run automated accessibility checks for dialog, form, live-region, error, and external-link semantics.
  - _Requirements: 5.5, 5.6, 6.1, 6.3, 7.5, 8.3, 8.4, 8.5, 8.6, 8.7, 10.7, 11.3_

## 7. Metadata, Static Export, and Deployment

- [x] 7.1 Implement SEO Metadata, Structured Data, and discovery files
  - Add unique route metadata, canonical URLs, social preview images, favicon set, sitemap, and robots directives.
  - Generate accurate `Person`, `WebSite`, Project, published research, and published writing Structured Data while excluding unsupported publication claims.
  - Validate generated JSON-LD and route-specific previews.
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 7.2 Make the Static Export base-path safe
  - Apply the shared URL helper to assets, links, metadata, search documents, social images, and generated routes.
  - Verify root-path local serving and the actual GitHub Pages/custom-domain production target before changing `basePath` or asset-prefix behavior.
  - Serve the generated output locally under the production path and verify direct navigation to detail routes.
  - _Requirements: 3.5, 5.5, 7.6, 9.1, 11.2_

- [ ] 7.3 Consolidate deployment automation and required checks
  - Audit the GitHub Pages and Deno workflows, retain one authoritative production deployment unless both targets are explicitly required, and remove contradictory steps safely.
  - Run install, type checking, linting, unit tests, property tests, component accessibility tests, production build, static-output checks, and internal-link verification before deployment.
  - Preserve GitHub Pages permissions, concurrency, and artifact upload behavior needed by the selected target.
  - _Requirements: 7.6, 11.1, 11.2, 11.5_

- [ ] 7.4 Add generated-output security and link checks
  - Scan the Static Export for known secret patterns, private tokens, accidental form data, malformed internal links, missing generated routes, and required résumé/contact assets.
  - Fail with actionable output when any required artifact or link is invalid.
  - _Requirements: 10.5, 11.2, 11.5_

- [x] 7.5 Checkpoint: verify the complete static application
  - Run all property, unit, component, accessibility, metadata, build, output-security, and link checks against the production configuration.
  - _Requirements: 9.1, 9.2, 9.3, 10.5, 11.1, 11.2, 11.5_

## 8. End-to-End Quality and Performance

- [ ] 8.1 Implement primary Recruiter end-to-end journeys
  - Cover desktop home-to-Case-Study-to-evidence-to-résumé-to-contact behavior.
  - Cover mobile navigation, Project filtering, research exploration, and contact access at a 320 CSS pixel viewport and a representative larger phone.
  - Cover keyboard-only Search Palette navigation and focus restoration.
  - _Requirements: 1.2, 3.5, 5.5, 5.6, 6.2, 6.3, 6.6, 8.1, 11.4_

- [ ] 8.2 Implement resilience and no-JavaScript journeys
  - Block optional external requests, disable WebGL, emulate Reduced Motion, and verify local content, Alternative Rendering, direct links, and static navigation remain complete.
  - Disable JavaScript and verify primary narrative, Projects, research, résumé, and contact paths remain available.
  - _Requirements: 2.5, 2.6, 3.7, 6.7, 6.8, 7.5, 7.6, 10.7, 11.4_

- [ ] 8.3 Complete responsive, accessibility, and visual review
  - Review light, dark, mobile, tablet, desktop, 200 percent zoom, high-contrast, Reduced Motion, keyboard-only, and screen-reader states.
  - Fix unintended overflow, contrast failures, focus defects, heading defects, ambiguous status, media alternatives, and touch-target issues.
  - Capture stable visual baselines for the approved states.
  - _Requirements: 2.1, 6.1, 6.2, 6.3, 6.5, 6.6, 6.7_

- [ ] 8.4 Measure and optimize production performance
  - Audit desktop and mobile Static Export builds, initial transferred bytes, JavaScript execution, font loading, image sizing, avatar loading, animation loops, and layout stability.
  - Optimize until representative measurements meet the Core Web Vitals targets or document a concrete, evidence-backed blocker before release.
  - Verify the Signature Experience performs no animation work after leaving the viewport or when the document is hidden.
  - _Requirements: 2.7, 7.1, 7.2, 7.3, 7.4, 7.7_

- [ ] 8.5 Final checkpoint: run the production release gate
  - Run type checking, linting, all property tests, unit tests, component tests, accessibility checks, end-to-end tests, production build, static serving, internal-link verification, secret scanning, metadata validation, and performance audits.
  - Confirm every requirement has passing automated coverage or a completed documented manual check before deployment is allowed.
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

## Notes

- Task 1.7 is optional and may be skipped without reducing the curated portfolio experience.
- Property-test tasks map one-to-one to the five design properties and must run at least 100 generated cases.
- Checkpoint tasks run verification only; they do not introduce unrequested features or refactors.
- Deployment changes must preserve the actual production target discovered during implementation.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["1.4", "1.5", "1.6", "1.7"] },
    { "id": 3, "tasks": ["1.8"] },
    { "id": 4, "tasks": ["2.1", "2.2", "2.3", "3.1"] },
    { "id": 5, "tasks": ["2.4", "3.2"] },
    { "id": 6, "tasks": ["3.3", "3.4", "4.1", "5.1", "6.2", "6.4"] },
    { "id": 7, "tasks": ["3.5", "4.2", "4.3", "4.4", "5.2", "5.3", "6.1", "6.3", "6.5"] },
    { "id": 8, "tasks": ["4.5", "4.6", "5.4", "5.5", "6.6", "7.1"] },
    { "id": 9, "tasks": ["7.2", "7.3", "7.4"] },
    { "id": 10, "tasks": ["7.5"] },
    { "id": 11, "tasks": ["8.1", "8.2", "8.3", "8.4"] },
    { "id": 12, "tasks": ["8.5"] }
  ]
}
```
