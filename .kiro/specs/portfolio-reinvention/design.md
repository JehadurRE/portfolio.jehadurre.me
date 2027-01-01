# Design Document

## Overview

The portfolio will become a recruiter-first professional narrative with one signature interactive moment and a deep evidence layer. The current site is a full-screen React Three Fiber canvas with debug controls and no portfolio content. The reference pull request contains useful content inventories, fallback-data ideas, a magenta chrysanthemum direction, and sound motion safeguards, but its skull-to-avatar opening, repeated 3D ornaments, generic card grids, and unverified fallback claims weaken the professional story.

The redesign keeps the existing Next.js App Router, TypeScript, Tailwind CSS, static export, React Three Fiber, and avatar asset. It replaces the demo scene with an accessible HTML-first site and isolated client-side enhancements. Static local content remains authoritative. Optional GitHub data, contact delivery, and analytics may enrich the experience but cannot be required for core use.

The primary audience is a recruiter or engineering lead performing a quick evaluation. Research collaborators and open-source users receive dedicated paths that expose more detail without crowding the first screen.

### Goals

- Establish a distinctive identity rooted in chrysanthemum structure and Jehadur Rahman Emran's Bangla, Unicode, tooling, and research work.
- Let a recruiter understand role, focus, availability, and strongest work in the initial viewport.
- Replace repository quantity with a small set of evidence-rich Case Studies and a searchable Project Catalog.
- Preserve research, credentials, writing, and long-tail projects without giving every item equal visual weight.
- Deliver useful server-rendered HTML before the 3D experience loads.
- Meet WCAG 2.2 AA and current Core Web Vitals targets.
- Produce a deterministic Static Export for the existing GitHub Pages deployment.

### Non-Goals

- Reproducing the reference pull request wholesale.
- Using the skull motif from the reference pull request.
- Placing a continuously animated 3D object in every section.
- Inventing impact metrics, client work, publication status, or skill proficiency.
- Adding a required database, CMS, or application server.
- Turning the site into a social feed or a complete mirror of every GitHub repository.

## Key Decisions

1. **Work-first narrative:** The page moves from positioning to selected work before biography, skills, or credentials.
2. **One signature 3D moment:** The avatar and procedural chrysanthemum share the hero. Other sections use lightweight two-dimensional petal geometry only when it encodes structure.
3. **No skull transition:** The reference pull request's particle and fallback techniques are useful, but a flower-to-network transition better expresses professional growth, software systems, and research.
4. **Static content is authoritative:** Typed local data controls labels, descriptions, status, and ordering. External APIs may enrich statistics but never replace curated content.
5. **Evidence over volume:** Four complete Case Studies lead the experience. Additional Projects remain searchable and concise.
6. **HTML before canvas:** Hero copy, actions, projects, research, and contact are available in the Static Export before hydration.
7. **Progressive enhancement:** Search, filters, theme selection, optional contact submission, analytics, and 3D enrich a complete baseline experience.
8. **Truthful content:** Public repository, credential, publication, and profile links support claims. Missing evidence produces omission or an explicit unavailable status.

## Research-Informed Direction

- Portfolio reviewers scan before reading deeply, so the first view exposes the professional proposition, availability, and evidence paths.
- Each featured project summarizes the problem, role, constraints, decisions, implementation, and evidence instead of acting as a screenshot gallery.
- Motion follows accessibility guidance: Reduced Motion removes non-essential movement, and hidden or off-screen animation pauses.
- Current Core Web Vitals targets guide performance budgets: Largest Contentful Paint at most 2.5 seconds, Interaction to Next Paint at most 200 milliseconds, and Cumulative Layout Shift at most 0.1 at the seventy-fifth percentile.
- Core information stays outside WebGL because semantic HTML provides better accessibility, indexing, resilience, and interaction.

## Visual Direction: The Engineered Chrysanthemum

The chrysanthemum is treated as a system rather than a floral decoration. Petal rings become nested software layers. Branching veins become data paths. The flower center becomes a graph node that transitions into project connections. The avatar grounds the abstract system in a real person.

### Color Tokens

| Token | Hex | Use |
|---|---:|---|
| Aubergine | `#160D18` | Dark canvas, deep sections, high-contrast framing |
| Warm Paper | `#F6F1EC` | Primary light surface |
| Carbon Ink | `#241B26` | Primary light-theme text |
| Petal Magenta | `#D43B76` | Decorative petals, selection, active states |
| Deep Petal | `#941D4D` | Accessible text links and controls on light surfaces |
| Pollen Gold | `#E4AC35` | Sparse highlights and graph origin points |
| Stem Green | `#315B4B` | Research and verified-state accents |
| Mist | `#D9D2DA` | Dividers and secondary borders |

Petal Magenta and Pollen Gold are not used as small body text on Warm Paper. Every text and control combination must pass WCAG 2.2 AA contrast checks.

### Typography

Use one deliberate variable family, locally hosted Archivo, to connect technical precision with expressive width changes.

- Hero name: Archivo Expanded, weight 620, tight tracking, fluid `clamp()` scale.
- Section titles: Archivo SemiExpanded, weight 560.
- Body and navigation: Archivo Normal, weights 400–520, maximum line length 72 characters.
- Data and code excerpts: the existing Geist Mono, only when the content is actually code or machine output.
- Labels use sentence case. The interface avoids tracked all-caps eyebrows.

If local Archivo assets cannot be included with a valid license, implementation will retain local Geist Sans and create hierarchy through weight, scale, and spacing rather than load a remote font at runtime.

### Layout

Desktop uses a twelve-column editorial grid with left-aligned content. Sections vary in span according to information importance rather than repeating equal cards.

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Name                     Work  Research  Journey  Writing  Contact  ◐│
├──────────────────────────────────────────────────────────────────────┤
│ Professional proposition (5 cols) │ chrysanthemum + avatar (7 cols) │
│ Focus, availability, actions       │ one signature interaction       │
├──────────────────────────────────────────────────────────────────────┤
│ compact proof rail: specialties · location · authored work · research│
├──────────────────────────────────────────────────────────────────────┤
│ Featured case study 01: large narrative + evidence preview           │
├──────────────────────────────────────────────────────────────────────┤
│ Featured case study 02                  │ case studies 03 and 04      │
├──────────────────────────────────────────────────────────────────────┤
│ Capability matrix                  │ Research catalog                 │
├──────────────────────────────────────────────────────────────────────┤
│ Professional journey: restrained vertical chronology                 │
├──────────────────────────────────────────────────────────────────────┤
│ Writing                            │ Credentials and achievements     │
├──────────────────────────────────────────────────────────────────────┤
│ Contact statement, email, social profiles, résumé                    │
└──────────────────────────────────────────────────────────────────────┘
```

Mobile uses a single reading column. Hero text precedes a bounded Signature Experience. Featured work retains narrative order. Filter controls become a horizontally scrollable group with a visible alternative select when space is limited.

### Structural Principles

- Borders, labels, and dividers communicate grouping or status rather than decorate empty space.
- Project status, authorship, research status, and evidence are visible metadata because they affect interpretation.
- Cards are used only for independently actionable records. Narrative sections remain open editorial layouts.
- Petal shapes appear as meaningful grouping and transition devices, not section-by-section ornaments.
- One orchestrated hero transition replaces scattered entrance animation.

## Information Architecture

### Routes

| Route | Purpose | Rendering |
|---|---|---|
| `/` | Recruiter-first overview and all primary sections | Static Server Components with client islands |
| `/work` | Searchable and filterable Project Catalog | Static shell plus client discovery controls |
| `/work/[slug]` | Project or full Case Study | Generated static route |
| `/research` | Research Catalog and profiles | Generated static route |
| `/research/[slug]` | Research detail and evidence | Generated static route |
| `/writing` | Published writing index | Generated static route |
| `/writing/[slug]` | Writing detail or external canonical redirect page | Generated static route |
| `/resume.pdf` | Résumé asset | Static file |
| `/sitemap.xml` | Route discovery | Generated metadata route |
| `/robots.txt` | Crawler rules | Generated metadata route |

The current `basePath` must be applied through a single URL helper so local development, GitHub Pages, metadata, assets, and Deep Links remain consistent.

### Home-Page Sections

1. Header and skip link
2. Hero and Signature Experience
3. Proof rail using only verified, current facts
4. Selected work with four Case Study entries
5. Capability matrix connected to evidence
6. Research highlights and status-aware links
7. Professional journey
8. Selected writing
9. Credentials and achievements summary
10. Contact and footer

## Architecture

```mermaid
flowchart TD
    A[Typed Content Repository] --> B[Content validation]
    B --> C[Static route generation]
    B --> D[Search index generation]
    C --> E[Server-rendered pages]
    D --> F[Search Palette and filters]
    E --> G[Home and detail routes]
    G --> H[Client islands]
    H --> I[Signature Experience]
    H --> J[Theme Controller]
    H --> K[Optional contact form]
    H --> L[Optional Analytics Adapter]
    M[Optional GitHub snapshot script] --> A
    N[Contact Provider] -. configured only .-> K
    O[Analytics endpoint] -. configured only .-> L
    P[GitHub Pages] --> Q[Static Export]
    G --> Q
```

### Rendering Boundaries

- Page shells, navigation, hero copy, project summaries, research records, journey, credentials, contact links, metadata, and Structured Data are Server Components.
- Theme toggle, mobile navigation, Search Palette, catalog filters, contact form, and Signature Experience are isolated Client Components.
- The Signature Experience loads through a dynamic import after essential hero content renders.
- No section becomes a Client Component merely to animate its entrance.

## Components and Interfaces

### Application Shell

```ts
interface SiteShellProps {
  children: React.ReactNode;
  profile: Profile;
  navigation: NavigationItem[];
}
```

`SiteShell` renders the skip link, semantic header, main landmark, footer, theme initialization script, and global Search Palette trigger.

### Hero

```ts
interface HeroProps {
  profile: Profile;
  primaryProjects: ProjectSummary[];
}
```

`Hero` renders professional positioning and Primary Actions. `SignatureExperienceLoader` owns dynamic loading and the Alternative Rendering. The canvas never contains required text or controls.

### Signature Experience

```ts
interface SignatureExperienceProps {
  reducedMotion: boolean;
  quality: 'low' | 'medium' | 'high';
  onReady?: () => void;
}
```

The scene contains:

- the existing optimized avatar model;
- procedural petal instancing around a shared center;
- a low-cost node network derived from petal endpoints;
- one timeline that transforms bloom geometry into a network as the selected-work boundary approaches;
- bounded pointer parallax on fine-pointer devices;
- static composition under Reduced Motion;
- an HTML/SVG Alternative Rendering during loading and on failure.

`MotionController` combines `matchMedia`, `IntersectionObserver`, document visibility, and capability heuristics. Device pixel ratio is capped. The canvas uses a fixed aspect-ratio container to prevent layout shift.

### Project Presentation

```ts
interface FeaturedWorkProps {
  projects: Project[];
}

interface ProjectCatalogProps {
  projects: Project[];
  initialQuery?: string;
  initialFilters?: ProjectFilters;
}

interface ProjectFilters {
  authorship: 'all' | 'authored' | 'contribution';
  categories: ProjectCategory[];
  technologies: string[];
  maturity: ProjectMaturity[];
}
```

`FeaturedWork` uses hand-authored layouts for four Case Studies. `ProjectCatalog` uses a uniform record component because catalog entries have equal interaction weight. Filter state is reflected in URL search parameters when possible so results can be shared and restored.

### Search Palette

```ts
interface SearchDocument {
  id: string;
  kind: 'section' | 'project' | 'research' | 'writing' | 'credential';
  title: string;
  description: string;
  terms: string[];
  href: string;
}
```

The search algorithm normalizes case and whitespace, scores exact title matches above prefix and term matches, and never hides core navigation. The dialog uses proper labelling, focus trapping, roving active selection, Escape dismissal, and focus restoration.

### Contact

```ts
interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactAdapter {
  isConfigured(): boolean;
  submit(input: ContactFormInput, signal: AbortSignal): Promise<void>;
}
```

The default adapter is disabled. The server-rendered fallback exposes email and social links. A configured provider enables the form without embedding private keys. Failed submissions retain values and expose the email fallback.

### Optional Analytics

```ts
type EngagementEvent =
  | 'view_case_study'
  | 'open_repository'
  | 'open_research_evidence'
  | 'download_resume'
  | 'start_contact';

interface AnalyticsAdapter {
  track(event: EngagementEvent, metadata?: Record<string, string>): void;
}
```

The no-op adapter is the default. Form field values, email addresses, and message content are never analytics metadata.

## Data Models

```ts
type EvidenceLink = {
  label: string;
  url: `https://${string}` | `mailto:${string}`;
  kind:
    | 'repository'
    | 'live'
    | 'package'
    | 'publication'
    | 'credential'
    | 'profile'
    | 'article';
};

type Profile = {
  name: string;
  handle: string;
  headline: string;
  summary: string;
  company?: string;
  location: string;
  availability: string;
  email: string;
  resumePath: string;
  social: EvidenceLink[];
  specialties: string[];
};

type ProjectCategory =
  | 'bangla-computing'
  | 'developer-tools'
  | 'full-stack'
  | 'mobile'
  | 'applied-ai'
  | 'research-tooling';

type ProjectMaturity =
  | 'active'
  | 'stable'
  | 'experimental'
  | 'work-in-progress'
  | 'archived';

type Project = {
  slug: string;
  title: string;
  summary: string;
  authorship: 'authored' | 'contribution';
  category: ProjectCategory[];
  maturity: ProjectMaturity;
  technologies: string[];
  topics: string[];
  featured: boolean;
  evidence: EvidenceLink[];
  caseStudy?: CaseStudy;
};

type CaseStudy = {
  context: string;
  problem: string;
  role: string;
  constraints: string[];
  decisions: Array<{ title: string; rationale: string }>;
  implementation: string[];
  outcomes: VerifiedOutcome[];
  media: MediaAsset[];
};

type VerifiedOutcome = {
  statement: string;
  evidence: EvidenceLink;
};

type ResearchOutput = {
  slug: string;
  title: string;
  authors: string[];
  year: number;
  outputType: string;
  venue?: string;
  status: 'published' | 'ongoing' | 'in-preparation';
  summary: string;
  evidence: EvidenceLink[];
};

type Credential = {
  slug: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  verification?: EvidenceLink;
};

type JourneyEntry = {
  slug: string;
  kind: 'experience' | 'education' | 'credential' | 'achievement' | 'open-source';
  title: string;
  organization?: string;
  startDate: string;
  endDate?: string;
  summary: string;
  evidence?: EvidenceLink[];
};
```

A schema validator checks required fields, date formats, URL protocols, duplicate slugs, status values, and Case Study completeness during development and production builds.

### Initial Content Curation

The initial featured set will be chosen from current authored work after evidence review. Likely candidates are:

- Bijoy2Unicode for Bangla conversion, package design, and document processing;
- rattle-mermaid or relaywire for developer infrastructure;
- syloti-nagri-bangla-translator or bangla-normalize for language tooling;
- OnneshaAssist, rolltape, or another sufficiently evidenced full-stack or applied-AI project.

Candidate names do not become claims by themselves. Implementation must inspect current repositories, package pages, releases, and live links before writing Case Studies. Forks and mirrored community repositories stay out of featured authored work.

Research entries begin with the four outputs found in the reference portfolio, but each venue, status, authorship, year, and link must be rechecked before publication. The Content Repository must not repeat unsupported counters such as “5+ publications” or “20+ open-source projects.”

## Interaction Design

### Hero Sequence

1. Static hero copy and Alternative Rendering paint immediately.
2. The Signature Experience loads when the browser is idle or the hero is visible, whichever occurs first.
3. Petals settle into one chrysanthemum composition. There is no repeating reveal.
4. Pointer movement creates subtle, clamped depth on capable devices.
5. As the selected-work boundary enters the viewport, outer petal endpoints connect into a network once.
6. Scrolling back reverses the state without replaying a particle explosion.
7. Reduced Motion displays the final stable composition.

### Navigation

- The header becomes compact and sticky after leaving the hero.
- The active section is reflected with `aria-current` and a restrained underline.
- Mobile navigation opens a labelled dialog-like panel and restores focus on close.
- The Search Palette opens through its button and platform-appropriate `Ctrl/Command + K` shortcut.

### Project Discovery

- Search and filters update a visible result count.
- URL parameters preserve discovery state on the catalog route.
- Empty results explain the active constraints and provide a reset action.
- Project links expose title, category, maturity, and destination without relying on hover.

## Error Handling

| Failure | Behavior |
|---|---|
| WebGL unavailable or context lost | Keep the Alternative Rendering and all HTML content; do not repeatedly retry |
| Avatar or animation asset fails | Render the procedural flower or static SVG without the avatar |
| Optional GitHub data fails | Use local curated content and omit live statistics |
| Search index fails to initialize | Preserve navigation and direct catalog browsing |
| Contact Provider absent | Render direct email and social actions instead of a disabled form |
| Contact submission fails | Preserve fields, announce the error, and show the email fallback |
| Analytics fails | Swallow the adapter error and complete the user's action |
| Invalid content at build time | Fail the build with collection, slug, and field information |
| Broken internal route in generated output | Fail link verification and block deployment |

User-facing errors use direct language and a recovery action. Decorative failures never produce intrusive notifications.

## Performance Design

### Budgets

- Initial HTML, CSS, and essential JavaScript must render the hero without the Three.js client bundle.
- The current avatar is approximately 1.03 MB and the FBX animations total approximately 3.25 MB. Only one short animation required by the final hero may ship; unused FBX files must not be requested.
- The avatar should be mesh- and texture-optimized, with compressed delivery used when it produces a verified reduction without visible damage.
- Signature Experience device pixel ratio is capped at 1.5 on constrained/mobile devices and 2 otherwise.
- Continuous rendering stops off-screen, when the tab is hidden, and under Reduced Motion.
- Route-level code splitting keeps catalog and Case Study interactions out of the home-page critical path.
- Media dimensions or aspect ratios are declared to prevent layout shifts.

### Measurement

- Lighthouse CI or an equivalent repeatable local audit checks representative desktop and mobile builds.
- Browser performance entries report Core Web Vitals through a development-only logger or optional Analytics Adapter.
- Bundle analysis is run during optimization but does not ship in production.
- Manual profiling verifies no animation loop remains active after the Signature Experience leaves the viewport.

## Accessibility Design

- Semantic landmarks and heading hierarchy exist independently of visual layout.
- A visible-on-focus skip link targets the main landmark.
- All interactive controls have accessible names and visible focus styles.
- Dialogs trap focus, close on Escape, and restore focus to their trigger.
- Filter state, result counts, submission status, and errors use appropriate live regions without excessive announcements.
- Color never carries Project maturity or research status alone.
- Decorative canvas and petal SVG elements are hidden from assistive technology.
- Meaningful screenshots include concise alternative text; longer Case Study explanations remain adjacent HTML.
- Reduced Motion suppresses smooth scrolling, parallax, continuous loops, and large transforms.
- Pointer-only effects do not reveal exclusive information.
- Primary controls meet the 44 by 44 CSS pixel touch target.

## SEO and Sharing

- Root metadata describes Jehadur Rahman Emran's current professional focus without keyword stuffing.
- Each Case Study and research route receives a unique title, description, canonical URL, and social image.
- `Person`, `WebSite`, `CreativeWork` or `SoftwareSourceCode`, `ScholarlyArticle`, and `Article` Structured Data are emitted only when their fields are supported.
- Ongoing and in-preparation research does not use publication fields that imply acceptance.
- Social images use the Chrysanthemum Identity, title, category, and name while keeping critical text inside platform-safe margins.
- Sitemap generation includes only public generated routes.

## Deployment Design

The existing GitHub Pages workflow remains the primary deployment path. The duplicate Deno deployment workflow will be audited; implementation should keep one authoritative production deployment unless the user explicitly requires both.

The Next.js `basePath` and asset prefix are derived from environment-aware configuration rather than repeated string literals. Local development uses root paths. GitHub Pages uses the repository path only when the custom domain is not configured to serve at the root. The implementation must verify the actual target before changing deployment behavior.

## Correctness Properties

Generated invariant tests will use `fast-check` with at least 100 generated cases per property.

### Property 1: Evidence integrity

For every Content Repository accepted by validation, every rendered Verified Claim and quantitative outcome has at least one valid Evidence Link; removing all evidence from any such claim makes validation fail or removes the claim from rendered content.

**Validates: Requirements 1.5, 1.6**

### Property 2: Content-schema soundness

For every collection of Projects, Case Studies, research outputs, and credentials accepted by validation, all required fields are present, every status belongs to its declared set, every Evidence Link uses an allowed URL form, and every slug is unique within its route namespace. Introducing a malformed URL, duplicate slug, or missing required field makes validation fail with the offending record identified.

**Validates: Requirements 3.2, 3.4, 4.1, 4.2, 4.4, 10.1, 10.3, 10.4**

### Property 3: Discovery equivalence

For every valid Project collection, normalized search query, and combination of authorship, category, technology, and maturity filters, the Project Catalog result contains all and only Projects accepted by the reference search-and-filter predicate, and the displayed result count equals the result length.

**Validates: Requirements 5.2, 5.3**

### Property 4: Journey ordering

For every valid collection of journey entries, the displayed chronology is equivalent to sorting those entries by effective start date and the documented tie-break rule, without losing or duplicating entries.

**Validates: Requirements 4.5**

### Property 5: Analytics privacy boundary

For every allowed engagement event and generated metadata object, the Analytics Adapter output contains only allow-listed event metadata keys and never contains contact-form names, email addresses, subjects, or message contents.

**Validates: Requirements 10.6**

## Testing Strategy

### Property-Based Tests

- One `fast-check` test exercises Property 1 by generating claims and evidence mutations.
- One `fast-check` test exercises Property 2 by generating valid records and targeted invalid mutations.
- One `fast-check` test exercises Property 3 by comparing discovery output with a simple reference predicate.
- One `fast-check` test exercises Property 4 by comparing journey output with a reference stable sort.
- One `fast-check` test exercises Property 5 by generating analytics metadata and checking the serialization allow-list.
- Each property test runs at least 100 generated cases.

### Unit Tests

- Content schema accepts complete records and rejects malformed URLs, duplicate slugs, invalid dates, and incomplete Case Studies.
- Search normalization and scoring handle case, whitespace, title matches, technology terms, and empty queries.
- Filters combine authorship, categories, technology, and maturity correctly.
- URL helpers apply `basePath` exactly once.
- Analytics and contact adapters remain safe when unconfigured.

### Component Tests

- Header, mobile navigation, Search Palette, filters, Theme Controller, contact fallback, and status labels support keyboard operation.
- Search and filters update result count and empty state.
- Theme choice persists and follows system mode when selected.
- Reduced Motion chooses a static Signature Experience state.
- WebGL failure retains the Alternative Rendering.
- Contact failure preserves input and reveals direct email.

### Accessibility Tests

- Automated axe checks run on the home page, catalog, Case Study, research index, Search Palette, and mobile navigation.
- Manual checks cover heading hierarchy, focus order, focus restoration, screen-reader names, zoom at 200 percent, contrast, Reduced Motion, and keyboard-only completion.

### End-to-End Tests

- Desktop Recruiter journey: load home, open a featured Case Study, inspect evidence, download résumé, and open contact.
- Mobile Recruiter journey: navigate through the menu, filter Projects, open research, and reach contact.
- Search journey: open with keyboard, search a technology, navigate results, select an entry, and verify focus.
- Resilience journey: block optional external requests and verify complete local content.
- Static-export journey: serve generated files under the production base path and verify internal Deep Links.

### Visual and Performance Checks

- Screenshot tests cover light, dark, mobile, desktop, Reduced Motion, and Alternative Rendering states.
- Manual browser review checks the Signature Experience on representative integrated, mobile, and reduced-power graphics.
- Performance audits verify Core Web Vitals targets and inspect transferred bytes for the initial route.

## Requirement Traceability

| Requirement | Design Coverage |
|---|---|
| 1.1–1.6 | Information architecture, Hero, Initial Content Curation, truthful-content decision |
| 2.1–2.8 | Visual Direction, Signature Experience, Hero Sequence, Theme Controller |
| 3.1–3.7 | Project Presentation, Data Models, Initial Content Curation, route design |
| 4.1–4.6 | Research and credential models, journey, content verification, SEO rules |
| 5.1–5.7 | Navigation, Search Palette, Project Discovery, Deep Links |
| 6.1–6.8 | HTML-first rendering, Accessibility Design, responsive layout, Static Export |
| 7.1–7.7 | Performance Design, rendering boundaries, error handling, asset budgets |
| 8.1–8.7 | Contact interfaces, adapter behavior, server-rendered fallbacks |
| 9.1–9.5 | SEO and Sharing, route-specific metadata, Structured Data |
| 10.1–10.7 | Data Models, schema validation, optional adapters, privacy boundaries |
| 11.1–11.5 | Testing Strategy, deployment verification, pipeline checks |
