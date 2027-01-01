import type { CredentialInput } from "../schemas";

// Titles and dates follow the linked source, checked read-only on 2027-01-01.
// The Coursera pages name the recipient "MD. JEHAD".
function courseraCredential(
  slug: string,
  title: string,
  issuer: string,
  issueDate: string,
  credentialId: string,
): CredentialInput {
  return {
    slug,
    title,
    issuer,
    issueDate,
    credentialId,
    verification: {
      label: "Verify on Coursera",
      url: `https://www.coursera.org/account/accomplishments/verify/${credentialId}`,
      kind: "credential",
    },
  };
}

// The result list names "Md. Jehad" and gives the exam date. It does not show a
// certificate identifier, so none is published. The site's TLS certificate
// expired on 2026-08-31; scripts/verify-content-links.ts reports that as a warning.
export const feResultListEvidence = {
  label: "BD-ITEC result list (PDF; the site's security certificate has expired)",
  url: "https://registration.bditec.gov.bd/results/Result_Apr_2023.pdf",
  kind: "credential",
} as const;

export const credentials: readonly CredentialInput[] = [
  courseraCredential(
    "redux-in-javascript-and-react",
    "Redux in JavaScript and React",
    "Scrimba",
    "2025-06-21",
    "5ZCZMRX1USJM",
  ),
  courseraCredential(
    "programming-for-everybody",
    "Programming for Everybody (Getting Started with Python)",
    "University of Michigan",
    "2025-02-26",
    "00A4KKSQZL0W",
  ),
  courseraCredential("version-control", "Version Control", "Meta", "2025-01-13", "RD30I3GU51V8"),
  courseraCredential(
    "play-it-safe-manage-security-risks",
    "Play It Safe: Manage Security Risks",
    "Google",
    "2025-01-13",
    "IIJCF7WGK3QH",
  ),
  courseraCredential("react-basics", "React Basics", "Meta", "2025-01-09", "7AU09OGA4MJA"),
  courseraCredential(
    "tailwind-product-card",
    "Tailwind CSS Practice Project: Build a Product Card",
    "Scrimba",
    "2024-10-21",
    "V4SSW7RYV3JM",
  ),
  courseraCredential("learn-tailwind-css", "Learn Tailwind CSS", "Scrimba", "2024-10-19", "D4433BD0R7CM"),
  courseraCredential(
    "introduction-to-front-end-development",
    "Introduction to Front-End Development",
    "Meta",
    "2024-09-30",
    "UPHB7UE0MNUW",
  ),
  courseraCredential(
    "full-stack-laravel-and-php",
    "Master Full-Stack Web Development with Laravel & PHP",
    "Board Infinity",
    "2024-09-27",
    "BQSO2OQ1I46K",
  ),
  courseraCredential(
    "foundations-of-cybersecurity",
    "Foundations of Cybersecurity",
    "Google",
    "2024-09-24",
    "EYB4DJXXLV9S",
  ),
  {
    slug: "fundamental-it-engineer-examination",
    title:
      "Fundamental IT Engineer Examination (FE) of the Information Technology Engineers Examination",
    issuer: "ITPEC, BCC, BD-ITEC",
    issueDate: "2023-04-29",
    dateLabel: "Exam date",
    verification: feResultListEvidence,
  },
];
