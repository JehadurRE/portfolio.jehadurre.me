import type { JourneyEntryInput } from "../schemas";
import { credentials, feResultListEvidence } from "./credentials";

const credentialEntries: JourneyEntryInput[] = credentials.map((credential) => ({
  slug: credential.slug,
  kind: "credential",
  title: credential.title,
  organization: credential.issuer,
  startDate: credential.issueDate,
  summary:
    credential.dateLabel === "Exam date"
      ? "Examination listed in the BD-ITEC result list under the name Md. Jehad."
      : `Coursera course certificate offered by ${credential.issuer}.`,
  evidence: credential.verification ? [credential.verification] : undefined,
}));

// Only events with a public date are included. Current employment and AUST
// affiliation are verified publicly, but no reliable start/end dates were found.
export const journeyEntries: readonly JourneyEntryInput[] = [
  ...credentialEntries,
  {
    slug: "fe-examination-passed",
    kind: "achievement",
    title: "Passed the Fundamental IT Engineer (FE) Examination",
    organization: "BD-ITEC, Bangladesh Computer Council",
    startDate: "2023-04-29",
    summary:
      "The result list for the 29 April 2023 exam includes Md. Jehad among the FE full passers.",
    evidence: [feResultListEvidence],
  },
  {
    slug: "github-profile-created",
    kind: "open-source",
    title: "JehadurRE public GitHub profile established",
    organization: "GitHub",
    startDate: "2021-08-05",
    summary:
      "The current public profile became the primary source for authored repositories, packages, and open-source activity.",
    evidence: [
      {
        label: "GitHub profile",
        url: "https://github.com/JehadurRE",
        kind: "profile",
      },
    ],
  },
  {
    slug: "traffic-management-chapter-published",
    kind: "achievement",
    title: "Traffic-management research chapter published",
    organization: "CRC Press",
    startDate: "2026-03-27",
    summary:
      "The Edge-Fog-Cloud traffic-management chapter was published in Visual Sensing and Ubiquitous Computing.",
    evidence: [
      {
        label: "Publisher record and DOI",
        url: "https://doi.org/10.1201/9781003485803-11",
        kind: "publication",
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
      "The authored Bijoy and Sutonny MJ conversion package became publicly installable from npm.",
    evidence: [
      {
        label: "npm package",
        url: "https://www.npmjs.com/package/bijoy2unicode",
        kind: "package",
      },
    ],
  },
  {
    slug: "bangla-normalize-first-release",
    kind: "open-source",
    title: "bangla_normalize first published on pub.dev",
    organization: "pub.dev",
    startDate: "2026-12-05",
    summary:
      "The Dart implementation of the Bangla normalization library became publicly available on pub.dev.",
    evidence: [
      {
        label: "Dart package",
        url: "https://pub.dev/packages/bangla_normalize",
        kind: "package",
      },
    ],
  },
  {
    slug: "rattle-mermaid-v071",
    kind: "open-source",
    title: "rattle-mermaid v0.7.1 released",
    organization: "GitHub Releases",
    startDate: "2026-12-21",
    summary:
      "The release published a static Linux renderer binary and checksum file for public download.",
    evidence: [
      {
        label: "Release v0.7.1",
        url: "https://github.com/JehadurRE/rattle-mermaid/releases/tag/v0.7.1",
        kind: "package",
      },
    ],
  },
];
