import { writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const resumeLines = [
  { text: "Md. Jehadur Rahman Emran (JehadurRE)", font: "F2", size: 18, y: 756 },
  {
    text: "Software Engineer, Open-Source Maintainer & Researcher",
    font: "F1",
    size: 11,
    y: 736,
  },
  {
    text: "Dhaka, Bangladesh (On-site / Hybrid / Remote) | emran.jehadur@gmail.com | jehadurre.me",
    font: "F1",
    size: 8.5,
    y: 720,
  },
  {
    text: "github.com/JehadurRE | linkedin.com/in/jehadurre | credly.com/users/jehadurre | dev.to/jehadurre",
    font: "F1",
    size: 8.5,
    y: 707,
  },
  { text: "SUMMARY", font: "F2", size: 10.5, y: 684 },
  {
    text: "Full-stack software engineer and researcher (AUST B.Sc. CSE, ITEE-FE Passer) building Bangla/Unicode tools,",
    font: "F1",
    size: 9,
    y: 670,
  },
  {
    text: "zero-dependency developer CLIs, cross-platform Flutter & TypeScript packages, AI agent relays, and applied ML.",
    font: "F1",
    size: 9,
    y: 658,
  },
  { text: "EXPERIENCE", font: "F2", size: 10.5, y: 635 },
  {
    text: "Software Engineer — Cloud Connect AI (Dhaka, Bangladesh | Current)",
    font: "F2",
    size: 9.5,
    y: 621,
  },
  {
    text: "- Building full-stack applications, AI-agent infrastructure, developer tooling, and cloud-backed web products.",
    font: "F1",
    size: 8.8,
    y: 609,
  },
  {
    text: "Web Developer (Remote) — Twins International Tutorial College, Australia (Jan 2023 - Sep 2024)",
    font: "F2",
    size: 9.5,
    y: 593,
  },
  {
    text: "- Built the institutional site from scratch in WordPress and migrated it to Next.js, Tailwind CSS, and MongoDB.",
    font: "F1",
    size: 8.8,
    y: 581,
  },
  {
    text: "- Operated production deployments and updates via DigitalOcean and CyberPanel (titc.com.au).",
    font: "F1",
    size: 8.8,
    y: 569,
  },
  {
    text: "Chief of Strategy & IT Management Lead — HULT PRIZE at AUST (Jul 2020 - Feb 2023)",
    font: "F2",
    size: 9.5,
    y: 553,
  },
  {
    text: "- Directed cross-department event strategy, logistics, website maintenance, and real-time IT operations.",
    font: "F1",
    size: 8.8,
    y: 541,
  },
  { text: "EDUCATION", font: "F2", size: 10.5, y: 518 },
  {
    text: "B.Sc. (Eng.) in Computer Science and Engineering — Ahsanullah University of Science and Technology (2019 - 2023)",
    font: "F2",
    size: 9.2,
    y: 504,
  },
  {
    text: "H.S.C., Science (GPA 4.83) — St. Joseph Higher Secondary School (2016 - 2018) | Gen. Sec., Josephite IT Club",
    font: "F1",
    size: 8.8,
    y: 491,
  },
  {
    text: "S.S.C., Science (GPA 5.00) — Bhola Govt. High School (2008 - 2016)",
    font: "F1",
    size: 8.8,
    y: 479,
  },
  { text: "SELECTED OPEN-SOURCE PROJECTS & PUBLISHED PACKAGES", font: "F2", size: 10.5, y: 456 },
  {
    text: "Bijoy2Unicode (npm: bijoy2unicode | bijoy2unicode.jehadurre.me) — Font-aware Bijoy/Sutonny MJ to Unicode library & CLI.",
    font: "F1",
    size: 8.8,
    y: 442,
  },
  {
    text: "rattle-mermaid / rattle-plantuml / rattle-erd / rattle-blockdiag — Zero-Chromium static diagram compilers in 100% Rattle.",
    font: "F1",
    size: 8.8,
    y: 429,
  },
  {
    text: "bangla-normalize (npm + pub.dev) & bengali_pdf (pub.dev) — Bangla Unicode normalization, search adapters & HarfBuzz PDF.",
    font: "F1",
    size: 8.8,
    y: 416,
  },
  {
    text: "rolltape (npm), relaywire (npm), agent-guard (Rust), go_router_back_handler (pub.dev), arb-metadata-tools (PyPI).",
    font: "F1",
    size: 8.8,
    y: 403,
  },
  {
    text: "Onnesha Assessment Arena (TanStack Start, React, SQLite) — PIN-gated examination, merit gazette, and certificate platform.",
    font: "F1",
    size: 8.8,
    y: 390,
  },
  { text: "RESEARCH & PUBLICATION", font: "F2", size: 10.5, y: 367 },
  {
    text: "Edge-Fog-Cloud Based Hierarchical Communication Network for Traffic Management System — CRC Press, 2026.",
    font: "F2",
    size: 9,
    y: 353,
  },
  {
    text: "Visual Sensing and Ubiquitous Computing | DOI: doi.org/10.1201/9781003485803-11 | scholar.google.com/citations?user=xfSa-0oAAAAJ",
    font: "F1",
    size: 8.5,
    y: 341,
  },
  {
    text: "Ongoing research: Bengali speech emotion detection, Bangla text-to-image synthesis, and MRI brain tumor classification.",
    font: "F1",
    size: 8.8,
    y: 328,
  },
  { text: "CERTIFICATIONS, CREDLY BADGES & HONORS", font: "F2", size: 10.5, y: 305 },
  {
    text: "- ITEE Fundamental IT Engineer Examination (FE) Passer #FE2023APR00005 (ITPEC / BCC / BD-ITEC; 1 of 19 in Apr 2023).",
    font: "F1",
    size: 8.8,
    y: 291,
  },
  {
    text: "- 5 Google Cloud Skill Badges (Credly, Dec 2026): Cloud Run, Agent Development Kit (ADK), Cloud Security, GKE/LB, App Dev.",
    font: "F1",
    size: 8.8,
    y: 278,
  },
  {
    text: "- Google AI Professional Certificate (Credly & Coursera, Sep 2026) + Build with Codex (GeeksforGeeks, Dec 2026).",
    font: "F1",
    size: 8.8,
    y: 265,
  },
  {
    text: "- Meta, Google, Scrimba & LinkedIn Learning certs: React, Redux (100%), Version Control (100%), Docker, GitHub Actions, PostgreSQL, n8n.",
    font: "F1",
    size: 8.8,
    y: 252,
  },
  {
    text: "- Honors: Research Excellence Award (2022), Run 4 Climate 7.5K Finisher (2025), 7th Bangladesh Chemistry Olympiad Finalist (2016).",
    font: "F1",
    size: 8.8,
    y: 239,
  },
  { text: "TECHNICAL SKILLS & LANGUAGES", font: "F2", size: 10.5, y: 216 },
  {
    text: "Languages & Frameworks: TypeScript, JavaScript, Python, Dart/Flutter, Rust, Rattle, Kotlin, PHP/Laravel, C#/ASP.NET, React, Next.js, Node.js.",
    font: "F1",
    size: 8.8,
    y: 202,
  },
  {
    text: "Cloud & Data: Google Cloud (Cloud Run, GKE, IAM, KMS), Docker, GitHub Actions, PostgreSQL, MongoDB, SQLite FTS5, Supabase, MCP.",
    font: "F1",
    size: 8.8,
    y: 189,
  },
  {
    text: "Spoken Languages: Bengali (Native), English (Professional — Duolingo English Test Score 129, Dec 2025), Hindi (Working).",
    font: "F1",
    size: 8.8,
    y: 176,
  },
] as const;

function escapePdfText(value: string): string {
  return value
    .replaceAll("\u2014", "-")
    .replaceAll("\u2013", "-")
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

export function createResumePdf(): Buffer {
  const stream = [
    "BT",
    ...resumeLines.flatMap((line) => [
      `/${line.font} ${line.size} Tf`,
      `1 0 0 1 42 ${line.y} Tm`,
      `(${escapePdfText(line.text)}) Tj`,
    ]),
    "ET",
    "",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];

  let body = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(body, "ascii"));
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(body, "ascii");
  const xref = [
    `xref\n0 ${objects.length + 1}`,
    "0000000000 65535 f ",
    ...offsets.slice(1).map((offset) => `${offset.toString().padStart(10, "0")} 00000 n `),
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    `startxref\n${xrefOffset}`,
    "%%EOF\n",
  ].join("\n");

  return Buffer.from(body + xref, "ascii");
}

function writeResume(): void {
  const outputPath = fileURLToPath(new URL("../public/resume.pdf", import.meta.url));
  writeFileSync(outputPath, createResumePdf());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeResume();
}
