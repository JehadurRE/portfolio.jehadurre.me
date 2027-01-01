import { writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const resumeLines = [
  { text: "Jehadur Rahman Emran", font: "F2", size: 20, y: 748 },
  { text: "Software Engineer and Researcher", font: "F1", size: 12, y: 724 },
  { text: "Dhaka, Bangladesh | emran.jehadur@gmail.com | github.com/JehadurRE", font: "F1", size: 9, y: 706 },
  { text: "linkedin.com/in/jehadurre | jehadurre.me", font: "F1", size: 9, y: 692 },
  { text: "PROFILE", font: "F2", size: 11, y: 664 },
  { text: "Software engineer and researcher focused on Bangla and Unicode tooling,", font: "F1", size: 10, y: 648 },
  { text: "developer infrastructure, full-stack products, and applied machine learning.", font: "F1", size: 10, y: 634 },
  { text: "Current public affiliation: Cloud Connect AI.", font: "F1", size: 10, y: 620 },
  { text: "SELECTED WORK", font: "F2", size: 11, y: 592 },
  { text: "Bijoy2Unicode", font: "F2", size: 10, y: 576 },
  { text: "TypeScript library, CLI, and browser app for legacy Bijoy document conversion.", font: "F1", size: 9, y: 562 },
  { text: "github.com/JehadurRE/Bijoy2Unicode | npmjs.com/package/bijoy2unicode", font: "F1", size: 9, y: 548 },
  { text: "rattle-mermaid", font: "F2", size: 10, y: 526 },
  { text: "Native Mermaid renderer for CLI, documentation, and CI workflows.", font: "F1", size: 9, y: 512 },
  { text: "github.com/JehadurRE/rattle-mermaid", font: "F1", size: 9, y: 498 },
  { text: "bangla-normalize", font: "F2", size: 10, y: 476 },
  { text: "TypeScript and Dart libraries for Bangla normalization, search, and graphemes.", font: "F1", size: 9, y: 462 },
  { text: "github.com/JehadurRE/bangla-normalize", font: "F1", size: 9, y: 448 },
  { text: "Onnesha Assessment Arena", font: "F2", size: 10, y: 426 },
  { text: "Work-in-progress full-stack institutional examination and merit platform.", font: "F1", size: 9, y: 412 },
  { text: "github.com/JehadurRE/OnneshaAssist", font: "F1", size: 9, y: 398 },
  { text: "RESEARCH", font: "F2", size: 11, y: 370 },
  { text: "Edge-Fog-Cloud Based Hierarchical Communication Network for Traffic", font: "F1", size: 9, y: 354 },
  { text: "Management System. Book chapter, CRC Press, published 2026.", font: "F1", size: 9, y: 340 },
  { text: "doi.org/10.1201/9781003485803-11", font: "F1", size: 9, y: 326 },
  { text: "PUBLIC PROFILES", font: "F2", size: 11, y: 298 },
  { text: "Google Scholar: scholar.google.com/citations?user=xfSa-0oAAAAJ", font: "F1", size: 9, y: 282 },
  { text: "ResearchGate: researchgate.net/profile/Md-Jehad", font: "F1", size: 9, y: 268 },
  { text: "Writing: dev.to/jehadurre", font: "F1", size: 9, y: 254 },
  { text: "AVAILABILITY", font: "F2", size: 11, y: 226 },
  { text: "Open to collaboration on developer tooling, AI infrastructure, and language", font: "F1", size: 9, y: 210 },
  { text: "technology. Remote-work and employment availability are not publicly stated.", font: "F1", size: 9, y: 196 },
] as const;

function escapePdfText(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

export function createResumePdf(): Buffer {
  const stream = [
    "BT",
    ...resumeLines.flatMap((line) => [
      `/${line.font} ${line.size} Tf`,
      `1 0 0 1 50 ${line.y} Tm`,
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
