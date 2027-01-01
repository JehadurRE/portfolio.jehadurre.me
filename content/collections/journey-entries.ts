import type { JourneyEntryInput } from "../schemas";
import { credentials, feResultListEvidence } from "./credentials";

const linkedinEvidence = {
  label: "LinkedIn profile",
  url: "https://www.linkedin.com/in/jehadurre",
  kind: "profile" as const,
};

const githubEvidence = {
  label: "GitHub profile",
  url: "https://github.com/JehadurRE",
  kind: "profile" as const,
};

const credentialEntries: JourneyEntryInput[] = credentials.map((credential) => ({
  slug: credential.slug,
  kind: "credential",
  title: credential.title,
  organization: credential.issuer,
  startDate: credential.issueDate,
  summary:
    credential.description ??
    (credential.dateLabel === "Exam date"
      ? "Examination listed in the BD-ITEC result list under the name Md. Jehad."
      : `Verified credential issued by ${credential.issuer}.`),
  skills: credential.skills,
  evidence: credential.verification ? [credential.verification] : undefined,
}));

export const journeyEntries: readonly JourneyEntryInput[] = [
  // Experience
  {
    slug: "cloud-connect-ai-engineer",
    kind: "experience",
    title: "Software Engineer",
    organization: "Cloud Connect AI",
    location: "Dhaka, Bangladesh",
    roleType: "Current affiliation",
    startDate: "2025-01-01",
    ongoing: true,
    summary:
      "Building full-stack software systems, AI-powered workflows, developer automation, and production web/mobile interfaces.",
    skills: ["TypeScript", "Next.js", "AI Agents", "Cloud Infrastructure", "Full-Stack Development"],
    evidence: [githubEvidence],
  },
  {
    slug: "twins-international-web-developer",
    kind: "experience",
    title: "Web Developer (Remote)",
    organization: "Twins International Tutorial College",
    location: "Australia · Remote",
    roleType: "Freelance",
    startDate: "2023-01-01",
    endDate: "2024-09-30",
    summary:
      "Developed the institutional web platform from the ground up in WordPress before migrating it to Next.js, Tailwind CSS, and MongoDB on DigitalOcean with CyberPanel.",
    highlights: [
      "Developed a comprehensive website from the ground up using WordPress, later transitioning to Next.js and Tailwind CSS.",
      "Implemented MongoDB as the backend solution to enhance data management and performance.",
      "Managed deployment and ongoing updates through CyberPanel and DigitalOcean.",
    ],
    skills: ["Next.js", "Tailwind CSS", "MongoDB", "WordPress", "REST APIs", "DigitalOcean"],
    evidence: [
      {
        label: "Twins International Tutorial College",
        url: "https://titc.com.au/",
        kind: "live",
      },
      linkedinEvidence,
    ],
  },
  {
    slug: "hult-prize-aust-chief-of-strategy",
    kind: "experience",
    title: "Chief of Strategy",
    organization: "HULT PRIZE at AUST",
    location: "Dhaka, Bangladesh · Hybrid",
    roleType: "Seasonal leadership",
    startDate: "2022-07-01",
    endDate: "2023-02-28",
    summary:
      "Led cross-departmental strategic planning, team coordination, transportation logistics, and university-wide execution for the Hult Prize campus program at AUST.",
    highlights: [
      "Led and coordinated multiple teams for Hult Prize at AUST, ensuring seamless event execution.",
      "Managed transportation logistics and university coordination supporting strategic planning.",
      "Maintained alignment across all departments for flagship entrepreneurship competitions.",
    ],
    skills: ["Leadership & Team Management", "Strategic Thinking", "Logistics & Operations Management"],
    evidence: [linkedinEvidence],
  },
  {
    slug: "hult-prize-aust-it-management-lead",
    kind: "experience",
    title: "IT Management Lead",
    organization: "HULT PRIZE at AUST",
    location: "Dhaka, Bangladesh · Hybrid",
    roleType: "Seasonal leadership",
    startDate: "2021-03-01",
    endDate: "2022-06-30",
    summary:
      "Oversaw IT infrastructure, website maintenance, audio/video production systems, and real-time technical troubleshooting across Hult Prize at AUST events.",
    skills: ["IT Infrastructure Management", "Web Development", "Troubleshooting", "Team Collaboration"],
    evidence: [linkedinEvidence],
  },
  {
    slug: "hult-prize-aust-outreach-pr",
    kind: "experience",
    title: "Outreach & Public Relations Coordinator",
    organization: "HULT PRIZE at AUST",
    location: "Dhaka, Bangladesh",
    roleType: "Campus organization",
    startDate: "2020-07-01",
    endDate: "2021-03-31",
    summary:
      "Coordinated campus outreach, partnerships, and public relations campaigns for Hult Prize at AUST.",
    evidence: [linkedinEvidence],
  },
  {
    slug: "evemac-ceo",
    kind: "experience",
    title: "Founder & CEO",
    organization: "EVEMAC",
    location: "Dhaka, Bangladesh",
    roleType: "Self-employed",
    startDate: "2018-05-01",
    endDate: "2019-05-31",
    summary:
      "Founded and operated EVEMAC, managing event production, promotional marketing, operations, and client delivery.",
    skills: ["Event Management", "Promotional Marketing", "Leadership"],
    evidence: [linkedinEvidence],
  },

  // Education
  {
    slug: "aust-bsc-cse",
    kind: "education",
    title: "B.Sc. (Eng.) in Computer Science and Engineering",
    organization: "Ahsanullah University of Science and Technology (AUST)",
    location: "Dhaka, Bangladesh",
    startDate: "2019-01-01",
    endDate: "2023-12-31",
    summary:
      "Undergraduate engineering degree covering algorithms, data structures, machine learning, digital image processing, computer graphics, embedded systems (ESP32/Arduino), SDLC, and full-stack engineering.",
    skills: [
      "Algorithms",
      "Data Structures",
      "Machine Learning",
      "Digital Image Processing",
      "Embedded Systems",
      "ASP.NET MVC",
      "Python",
      "Java",
      "C++",
      "C#",
      "SQL",
    ],
    evidence: [linkedinEvidence],
  },
  {
    slug: "st-joseph-hsc-science",
    kind: "education",
    title: "Higher Secondary Certificate (H.S.C.), Science — GPA 4.83",
    organization: "St. Joseph Higher Secondary School",
    location: "Dhaka, Bangladesh",
    startDate: "2016-01-01",
    endDate: "2018-12-31",
    summary:
      "Science division with active leadership across major national school clubs: General/Joint Secretary of Josephite IT Club (organized Josephite Technovation 2017), Organizing Secretary of Scintilla Science Club, and Vice President of Josephite Film and Drama Group.",
    highlights: [
      "General / Joint Secretary, Josephite Information Technology Club (Aug 2016 – Jan 2018) — organized Josephite Technovation 2017.",
      "Organizing Secretary, Scintilla Science Club (May 2016 – Dec 2017) — second oldest and largest science club in Bangladesh.",
      "Vice President, Josephite Film and Drama Group.",
    ],
    skills: ["IT Management", "Mathematics", "Physics", "Chemistry", "Event Management"],
    evidence: [linkedinEvidence],
  },
  {
    slug: "bhola-govt-high-school-ssc",
    kind: "education",
    title: "Secondary School Certificate (S.S.C.), Science — GPA 5.00",
    organization: "Bhola Govt. High School",
    location: "Bhola, Bangladesh",
    startDate: "2008-01-01",
    endDate: "2016-12-31",
    summary:
      "Graduated with a perfect GPA 5.00 in Science and served as an active school debater.",
    evidence: [linkedinEvidence],
  },

  // Volunteering
  {
    slug: "udyon-foundation-volunteering",
    kind: "volunteering",
    title: "Social Development Service & Civic Participation",
    organization: "Udyon Foundation",
    roleType: "Cause: Children",
    startDate: "2020-01-01",
    endDate: "2020-05-31",
    summary:
      "Contributed to civic participation and social development programs for children, completing training in Early Childhood Development and Autism Awareness.",
    evidence: [linkedinEvidence],
  },
  {
    slug: "hult-prize-aust-volunteer",
    kind: "volunteering",
    title: "Program Volunteer",
    organization: "HULT PRIZE at AUST",
    roleType: "Cause: Economic Empowerment",
    startDate: "2019-10-01",
    endDate: "2020-01-31",
    summary:
      "Volunteered in organizing campus entrepreneurship initiatives focused on social impact and economic empowerment.",
    evidence: [linkedinEvidence],
  },

  // Achievements & Honors
  {
    slug: "traffic-management-chapter-published",
    kind: "achievement",
    title: "Published Book Chapter — Edge-Fog-Cloud Traffic Management",
    organization: "CRC Press · Taylor & Francis",
    startDate: "2026-03-27",
    summary:
      "Co-authored chapter in Visual Sensing and Ubiquitous Computing detailing a hierarchical Edge-Fog-Cloud communication architecture for real-time traffic management.",
    evidence: [
      {
        label: "Publisher record and DOI",
        url: "https://doi.org/10.1201/9781003485803-11",
        kind: "publication",
      },
    ],
  },
  {
    slug: "run-4-climate-2025-finisher",
    kind: "achievement",
    title: "Run 4 Climate 2025 – 7.5K Finisher (Bib #1329)",
    organization: "Brighters Society of Bangladesh",
    startDate: "2025-02-25",
    summary:
      "Completed the 7.5K Run 4 Climate 2025 event supporting environmental awareness and climate sustainability.",
    evidence: [linkedinEvidence],
  },
  {
    slug: "fe-examination-passed",
    kind: "achievement",
    title: "Passed Fundamental IT Engineer (FE) Examination of ITEE",
    organization: "ITPEC · BCC · BD-ITEC",
    startDate: "2023-04-29",
    summary:
      "Achieved Passer #FE2023APR00005 in the April 2023 national IT Engineer Examination—one of only 19 full passers nationwide.",
    evidence: [feResultListEvidence, linkedinEvidence],
  },
  {
    slug: "research-excellence-award-2022",
    kind: "achievement",
    title: "Research Excellence Award",
    organization: "Academic Research Recognition",
    startDate: "2022-12-05",
    summary:
      "Recognized for excellence in undergraduate computer science and applied machine learning research.",
    evidence: [
      {
        label: "Google Scholar profile",
        url: "https://scholar.google.com/citations?user=xfSa-0oAAAAJ&hl=en",
        kind: "profile",
      },
    ],
  },
  {
    slug: "bangladesh-chemistry-olympiad-finalist",
    kind: "achievement",
    title: "Finalist — 7th Bangladesh Chemistry Olympiad 2016",
    organization: "Bangladesh Chemical Society (BCS)",
    startDate: "2017-02-06",
    summary:
      "Advanced to the national final round of the 7th Bangladesh Chemistry Olympiad representing St. Joseph Higher Secondary School.",
    evidence: [linkedinEvidence],
  },
  {
    slug: "sher-e-bangla-smriti-britti-2013",
    kind: "achievement",
    title: "Sher-e-Bangla Smriti Britti 2013 Scholarship",
    organization: "Barisal Bivag Kalyan Sangstha (BBKS)",
    startDate: "2013-12-06",
    summary:
      "Awarded competitive merit-based academic scholarship named in honor of Sher-e-Bangla A. K. Fazlul Huq while at Bhola Govt. High School.",
    evidence: [linkedinEvidence],
  },

  // Open-Source Milestones
  {
    slug: "rolltape-v070-release",
    kind: "open-source",
    title: "rolltape v0.7.0 & go_router_back_handler v1.3.0 shipped",
    organization: "npm & pub.dev",
    startDate: "2026-12-27",
    summary:
      "Released declarative CI demo video recorder rolltape v0.7.0 on npm and six-platform Flutter navigation back handler v1.3.0 on pub.dev.",
    evidence: [
      {
        label: "rolltape on npm",
        url: "https://www.npmjs.com/package/rolltape",
        kind: "package",
      },
      {
        label: "go_router_back_handler on pub.dev",
        url: "https://pub.dev/packages/go_router_back_handler",
        kind: "package",
      },
    ],
  },
  {
    slug: "rattle-mermaid-v071",
    kind: "open-source",
    title: "rattle-mermaid v0.7.1 & Rattle diagram compiler suite released",
    organization: "GitHub Releases",
    startDate: "2026-12-21",
    summary:
      "Shipped static zero-Chromium diagram renderers for Mermaid, PlantUML, SQL/Prisma ERD, and blockdiag in 100% Rattle with SHA-256 verified release binaries.",
    evidence: [
      {
        label: "Release v0.7.1",
        url: "https://github.com/JehadurRE/rattle-mermaid/releases/tag/v0.7.1",
        kind: "package",
      },
    ],
  },
  {
    slug: "bengali-pdf-harfbuzz-release",
    kind: "open-source",
    title: "bengali_pdf published on pub.dev with HarfBuzz shaping",
    organization: "pub.dev",
    startDate: "2026-12-11",
    summary:
      "Published native Flutter HarfBuzz Bengali PDF package preserving logical Unicode searchability alongside shaped ligatures.",
    evidence: [
      {
        label: "bengali_pdf on pub.dev",
        url: "https://pub.dev/packages/bengali_pdf",
        kind: "package",
      },
    ],
  },
  {
    slug: "bangla-normalize-first-release",
    kind: "open-source",
    title: "bangla_normalize first published on pub.dev & npm",
    organization: "pub.dev & npm",
    startDate: "2026-12-05",
    summary:
      "Published dual TypeScript and Dart Bangla normalization and full-text search adapter packages with a shared test corpus.",
    evidence: [
      {
        label: "Dart package",
        url: "https://pub.dev/packages/bangla_normalize",
        kind: "package",
      },
    ],
  },
  {
    slug: "bijoy2unicode-first-release",
    kind: "open-source",
    title: "bijoy2unicode first published on npm",
    organization: "npm",
    startDate: "2026-05-24",
    summary:
      "Launched the font-aware Bijoy and Sutonny MJ to Unicode Bengali conversion package, CLI, and web app.",
    evidence: [
      {
        label: "npm package",
        url: "https://www.npmjs.com/package/bijoy2unicode",
        kind: "package",
      },
    ],
  },
  {
    slug: "github-profile-created",
    kind: "open-source",
    title: "JehadurRE public GitHub profile established",
    organization: "GitHub",
    startDate: "2021-08-05",
    summary:
      "Established the primary open-source hub now spanning 98 public repositories and 15 published developer packages.",
    evidence: [githubEvidence],
  },

  // Mirrored Credentials
  ...credentialEntries,
];
