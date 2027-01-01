# Requirements Document

## Introduction

This specification defines a complete reinvention of Jehadur Rahman Emran's portfolio. The finished experience will present him as a software engineer and researcher who builds Bangla and Unicode tools, developer infrastructure, full-stack products, and applied machine-learning work. It will retain the current React Three Fiber avatar and adapt the chrysanthemum idea from the reference pull request into a restrained, recognizable identity rather than reproducing the pull request's skull motif or placing decorative 3D objects in every section.

The portfolio is intended primarily for recruiters, engineering leaders, clients, research collaborators, and open-source users. It must make professional evidence easy to scan, reward deeper exploration with case studies, and remain fast, accessible, credible, and useful without WebGL or external APIs.

## Glossary

- **Visitor**: Any person using the public website.
- **Recruiter**: A Visitor evaluating Jehadur Rahman Emran for employment or contract work.
- **Collaborator**: A Visitor evaluating research, open-source, or product collaboration.
- **Portfolio**: The complete Next.js website covered by this specification.
- **Content Repository**: The typed, version-controlled local data modules that contain portfolio content and verified external links.
- **Verified Claim**: A statement supported by an Evidence Link or by a public source reviewed during implementation.
- **Evidence Link**: A working URL to a repository, publication, credential, package registry, marketplace listing, live product, or other supporting source.
- **Chrysanthemum Identity**: The portfolio's visual system based on layered petals, branching geometry, deep aubergine, petal magenta, pollen gold, stem green, and warm paper tones.
- **Signature Experience**: The single prominent interactive 3D hero composition combining the existing avatar with a procedural chrysanthemum and a software-network transformation.
- **Alternative Rendering**: A lightweight static image, SVG, or CSS composition that communicates the Signature Experience without WebGL.
- **Reduced Motion**: The operating-system preference that requests minimized non-essential animation.
- **Theme Controller**: The interface that selects light, dark, or system color mode and stores the Visitor's choice.
- **Motion Controller**: The logic that limits, pauses, and disables non-essential animation according to visibility, capability, and Reduced Motion.
- **Project Catalog**: The curated collection of Jehadur Rahman Emran's projects.
- **Case Study**: A detailed project narrative containing context, problem, role, constraints, decisions, implementation, evidence, and outcomes.
- **Research Catalog**: The curated collection of published and ongoing research outputs.
- **Credential Catalog**: The curated collection of certifications and achievements.
- **Search Palette**: A keyboard-accessible dialog for finding projects, research outputs, writing, credentials, and page sections.
- **Deep Link**: A stable URL that opens a specific section, Project, Case Study, or research output.
- **Contact Provider**: An optional external service configured through environment variables to deliver contact-form submissions.
- **Primary Action**: A prominent link for viewing selected work, downloading the résumé, or starting contact.
- **Static Export**: The fully static website output produced by the Next.js build and deployed without a required application server.
- **SEO Metadata**: Page titles, descriptions, canonical URLs, social preview data, robots directives, and sitemap information.
- **Structured Data**: JSON-LD records that describe the person, website, projects, articles, and scholarly work to search engines.
- **Analytics Adapter**: An optional, privacy-conscious event interface that does not block navigation or rendering.
- **Failure State**: A clear interface shown when optional content or an external action cannot complete.
- **Core Web Vitals**: Largest Contentful Paint, Interaction to Next Paint, and Cumulative Layout Shift.
- **WCAG 2.2 AA**: The Web Content Accessibility Guidelines version 2.2 at level AA.
- **Supported Viewport**: A browser viewport from 320 CSS pixels wide through large desktop displays.

## Requirements

### Requirement 1: Professional Positioning and Information Architecture

**User Story:** As a Recruiter or Collaborator, I want to understand Jehadur Rahman Emran's professional focus and strongest evidence quickly, so that I can decide whether to explore his work further.

#### Acceptance Criteria

1.1 THE Portfolio SHALL identify Jehadur Rahman Emran as a software engineer and researcher focused on Bangla and Unicode tooling, developer infrastructure, full-stack products, and applied machine learning.

1.2 WHEN a Visitor first loads the home page, THE Portfolio SHALL present a concise professional summary, current availability, and the three Primary Actions within the initial viewport.

1.3 THE Portfolio SHALL order the main narrative as introduction, selected work, capabilities, research, professional journey, writing and credentials, and contact.

1.4 THE Portfolio SHALL distinguish authored projects from forks, experiments, and community contributions.

1.5 THE Portfolio SHALL present only Verified Claims as professional achievements or measured outcomes.

1.6 IF a quantitative claim lacks an Evidence Link, THEN THE Portfolio SHALL omit the claim.

### Requirement 2: Distinctive Chrysanthemum Visual Identity

**User Story:** As a Visitor, I want a memorable visual identity connected to Jehadur Rahman Emran, so that the portfolio feels original and recognizable without distracting from the work.

#### Acceptance Criteria

2.1 THE Chrysanthemum Identity SHALL apply a consistent petal-based geometry, color system, typography system, spacing scale, and interaction language across the Portfolio.

2.2 THE Portfolio SHALL reserve the most visually complex treatment for the Signature Experience.

2.3 WHEN a pointer-capable Visitor interacts with the Signature Experience, THE Signature Experience SHALL respond with bounded parallax or petal movement without obscuring interface content.

2.4 WHEN a Visitor progresses from the hero to selected work, THE Signature Experience SHALL perform one purposeful transition from chrysanthemum form to software-network form.

2.5 WHILE Reduced Motion is active, THE Motion Controller SHALL render the Signature Experience as a stable composition without continuous or scroll-coupled movement.

2.6 IF WebGL initialization fails, THEN THE Portfolio SHALL display the Alternative Rendering without blocking content or navigation.

2.7 WHEN the Signature Experience is outside the viewport or the document is hidden, THE Motion Controller SHALL stop its animation loop.

2.8 WHEN a Visitor changes color mode, THE Theme Controller SHALL apply the selected mode without a visible flash on subsequent page loads.

### Requirement 3: Project Evidence and Case Studies

**User Story:** As a Recruiter, I want focused project evidence and clear engineering decisions, so that I can evaluate practical skill rather than scan a repository list.

#### Acceptance Criteria

3.1 THE Project Catalog SHALL feature a curated set of authored projects that represent Bangla tooling, developer tools, full-stack products, cross-platform development, and applied AI.

3.2 THE Project Catalog SHALL include repository type, maturity status, technology, concise purpose, and Evidence Links for each Project.

3.3 THE Portfolio SHALL provide complete Case Studies for at least Bijoy2Unicode, a current developer-infrastructure project, a current Bangla-language project, and a current full-stack or applied-AI project.

3.4 THE Case Study SHALL identify context, problem, Jehadur Rahman Emran's role, constraints, major decisions, implementation details, evidence, and outcomes.

3.5 WHEN a Visitor opens a Project, THE Portfolio SHALL provide a Deep Link to its detail view.

3.6 IF a Project lacks enough verified material for a Case Study, THEN THE Portfolio SHALL present it as a concise Project entry rather than inventing details.

3.7 WHEN optional GitHub data is unavailable, THE Project Catalog SHALL continue to display curated local project content.

### Requirement 4: Research, Credentials, and Professional Journey

**User Story:** As a Collaborator, I want research and career evidence separated by status and source, so that I can assess credibility accurately.

#### Acceptance Criteria

4.1 THE Research Catalog SHALL label each research output as published, ongoing, or in preparation.

4.2 THE Research Catalog SHALL display title, authors, year, output type, venue when available, summary, status, and Evidence Link for each research output.

4.3 THE Portfolio SHALL provide Evidence Links to Jehadur Rahman Emran's Google Scholar and ResearchGate profiles.

4.4 THE Credential Catalog SHALL display issuer, issue date, credential identifier when available, and verification link for each credential.

4.5 THE Portfolio SHALL present professional experience, education, certifications, achievements, and open-source milestones in a chronological journey.

4.6 IF a research venue or publication status is unverified, THEN THE Research Catalog SHALL label the field as unavailable or ongoing rather than infer a value.

### Requirement 5: Content Discovery and Navigation

**User Story:** As a Visitor, I want fast ways to scan or search a large body of work, so that I can reach relevant evidence without reading every section.

#### Acceptance Criteria

5.1 THE Portfolio SHALL provide persistent navigation to work, research, journey, writing, and contact.

5.2 WHEN a Visitor activates the Search Palette, THE Search Palette SHALL search titles, descriptions, technologies, topics, and section names from the Content Repository.

5.3 WHEN search text or a filter changes, THE Project Catalog SHALL show only matching Projects and an explicit result count.

5.4 IF no Project matches the active query and filters, THEN THE Project Catalog SHALL display a clear empty state and a control that resets discovery settings.

5.5 WHEN a Visitor follows a Deep Link, THE Portfolio SHALL restore the referenced content and place keyboard focus appropriately.

5.6 THE Search Palette SHALL support opening, navigation, selection, and dismissal with a keyboard.

5.7 THE Portfolio SHALL make all core content discoverable without requiring the Search Palette.

### Requirement 6: Responsive and Accessible Experience

**User Story:** As a Visitor using any input method or device, I want the portfolio to remain readable and operable, so that presentation technology never blocks the content.

#### Acceptance Criteria

6.1 THE Portfolio SHALL meet WCAG 2.2 AA for semantic structure, keyboard operation, visible focus, contrast, labels, and status communication.

6.2 WHILE a Supported Viewport is active, THE Portfolio SHALL avoid unintended horizontal scrolling and preserve the content hierarchy.

6.3 WHEN a Visitor uses only a keyboard, THE Portfolio SHALL expose every interactive function in a logical focus order.

6.4 WHEN a Visitor activates the skip link, THE Portfolio SHALL move focus to the main content.

6.5 THE Portfolio SHALL provide text alternatives for meaningful images and hide purely decorative graphics from assistive technology.

6.6 THE Portfolio SHALL provide touch targets of at least 44 by 44 CSS pixels for primary interactive controls.

6.7 WHILE Reduced Motion is active, THE Portfolio SHALL suppress non-essential animated transitions throughout the interface.

6.8 IF JavaScript fails before hydration, THEN THE Static Export SHALL preserve the primary narrative, Project content, research content, résumé link, and contact links.

### Requirement 7: Performance and Resilience

**User Story:** As a Visitor, I want the portfolio to load and respond quickly, so that the visual ambition does not create a slow or unstable experience.

#### Acceptance Criteria

7.1 THE Portfolio SHALL target a Largest Contentful Paint of at most 2.5 seconds, an Interaction to Next Paint of at most 200 milliseconds, and a Cumulative Layout Shift of at most 0.1 at the seventy-fifth percentile.

7.2 THE Portfolio SHALL defer the Signature Experience code and assets until essential hero text and Primary Actions can render.

7.3 THE Portfolio SHALL reserve layout space for media, fonts, and the Signature Experience before those resources load.

7.4 WHEN a non-critical section is outside the viewport, THE Portfolio SHALL avoid running its non-essential animation work.

7.5 IF an optional external request fails or times out, THEN THE Portfolio SHALL render curated local content and a non-blocking Failure State when user action is needed.

7.6 THE Static Export SHALL contain no runtime dependency on a private database or required application server.

7.7 THE Portfolio SHALL optimize image and 3D assets for the dimensions and quality needed by each Supported Viewport.

### Requirement 8: Contact and Conversion

**User Story:** As a Recruiter or Collaborator, I want clear, reliable contact paths, so that I can act immediately after reviewing the work.

#### Acceptance Criteria

8.1 THE Portfolio SHALL provide direct links for email, GitHub, LinkedIn, Google Scholar, ResearchGate, and résumé download.

8.2 THE Portfolio SHALL state location, remote-work availability, and opportunity status from the Content Repository.

8.3 WHERE a Contact Provider is configured, THE Portfolio SHALL provide a contact form with name, email, subject, and message fields.

8.4 WHEN a configured contact submission succeeds, THE Portfolio SHALL announce success and clear the submitted fields.

8.5 IF a configured contact submission fails, THEN THE Portfolio SHALL preserve the entered values and offer the direct email link.

8.6 WHERE a Contact Provider is not configured, THE Portfolio SHALL replace the contact form with direct contact actions.

8.7 WHEN a Visitor activates an external contact link, THE Portfolio SHALL identify that the destination opens outside the Portfolio.

### Requirement 9: Search, Sharing, and Machine-Readable Identity

**User Story:** As a Visitor arriving from search or a shared link, I want an accurate preview and destination, so that I can understand the relevance before and after opening it.

#### Acceptance Criteria

9.1 THE Portfolio SHALL provide unique SEO Metadata for the home page, each Case Study, and each research detail page.

9.2 THE Portfolio SHALL provide a canonical URL, sitemap, robots directives, favicon set, and social preview image.

9.3 THE Portfolio SHALL provide valid Structured Data for the person, website, featured Projects, published research outputs, and published writing.

9.4 WHEN a Visitor opens a Case Study or research Deep Link, THE Portfolio SHALL present a title and summary specific to that content.

9.5 IF content is labeled ongoing or in preparation, THEN THE Structured Data SHALL omit claims that imply publication.

### Requirement 10: Maintainable Content and Quality Controls

**User Story:** As the portfolio owner, I want content and presentation to be easy to update safely, so that the website remains accurate after launch.

#### Acceptance Criteria

10.1 THE Content Repository SHALL validate required fields and unique slugs during development and build.

10.2 THE Content Repository SHALL separate authored Projects, community contributions, research outputs, credentials, writing, social links, and profile facts into typed collections.

10.3 WHEN an Evidence Link is added to the Content Repository, THE Portfolio build SHALL reject malformed URLs.

10.4 IF two content entries use the same slug, THEN THE Portfolio build SHALL fail with an actionable error.

10.5 THE Portfolio SHALL avoid secrets, private tokens, and private personal data in the Static Export.

10.6 WHERE the Analytics Adapter is configured, THE Analytics Adapter SHALL record only named engagement events without collecting form contents.

10.7 WHERE the Analytics Adapter is not configured, THE Portfolio SHALL remain fully functional without analytics requests.

### Requirement 11: Verification and Deployment

**User Story:** As the portfolio owner, I want automated checks before deployment, so that a visual upgrade does not break content, accessibility, or static hosting.

#### Acceptance Criteria

11.1 WHEN a change is proposed, THE Portfolio pipeline SHALL run type checking, linting, unit tests, component tests, accessibility checks, and a production build.

11.2 WHEN a release candidate is produced, THE Portfolio pipeline SHALL verify the generated Static Export and internal Deep Links.

11.3 THE Portfolio SHALL provide automated tests for search, filtering, Theme Controller behavior, Reduced Motion behavior, navigation, contact fallbacks, and content validation.

11.4 THE Portfolio SHALL provide end-to-end smoke tests for the primary Recruiter journey on desktop and mobile viewports.

11.5 IF a required verification check fails, THEN THE Portfolio pipeline SHALL block deployment.
