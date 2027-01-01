import { liveSnapshot } from "../live-snapshot";
import type { CredentialInput } from "../schemas";

function courseraCredential(
  slug: string,
  title: string,
  issuer: string,
  issueDate: string,
  credentialId: string,
  extras: {
    category: "cloud" | "ai" | "technical" | "professional" | "academic";
    grade?: string;
    description?: string;
    skills?: string[];
  },
): CredentialInput {
  return {
    slug,
    title,
    issuer,
    issueDate,
    credentialId,
    category: extras.category,
    source: "coursera",
    grade: extras.grade,
    description: extras.description,
    skills: extras.skills,
    verification: {
      label: "Verify on Coursera",
      url: `https://www.coursera.org/account/accomplishments/verify/${credentialId}`,
      kind: "credential",
    },
  };
}

function linkedinLearningCredential(
  slug: string,
  title: string,
  issueDate: string,
  certificateHash: string,
  skills: string[],
  category: "cloud" | "ai" | "technical" | "professional",
): CredentialInput {
  return {
    slug,
    title,
    issuer: "LinkedIn Learning",
    issueDate,
    category,
    source: "linkedin",
    skills,
    verification: {
      label: "Verify on LinkedIn Learning",
      url: `https://www.linkedin.com/learning/certificates/${certificateHash}/`,
      kind: "credential",
    },
  };
}

// The BD-ITEC result list names "Md. Jehad" and gives the exam date (2023-04-29).
// The site's TLS certificate expired on 2026-08-31; verify-content-links handles that warning.
export const feResultListEvidence = {
  label: "BD-ITEC result list (PDF)",
  url: "https://registration.bditec.gov.bd/results/Result_Apr_2023.pdf",
  kind: "credential",
} as const;

// Maps Credly Google AI badges to their matching Coursera specialization/course IDs from LinkedIn.
const credlyCourseraIdMap: Record<string, string> = {
  "Google AI Professional Certificate": "NGQ1LTWUIX76",
  "Google AI for App Deployment": "GAAPZ0O7XUVJ",
  "Google AI for App Building": "754JK93K6LFB",
  "Google AI for Content Creation": "70FBY7W2ISUQ",
  "Google AI for Writing and Communicating": "97TW8O8R5C70",
  "Google AI for Research and Insights": "QZMQ75OW0USU",
  "Google AI for Brainstorming and Planning": "0N1ZD1AYI5M1",
  "Google AI Fundamentals": "DHK3IWP8A4YB",
};

const credlyCredentials: CredentialInput[] = liveSnapshot.credly.badges.map((badge) => {
  const isCloud =
    badge.issuer.toLowerCase().includes("google cloud") ||
    badge.title.toLowerCase().includes("cloud");
  const isAi =
    badge.title.toLowerCase().includes("ai") ||
    badge.title.toLowerCase().includes("agent");

  return {
    slug: badge.slug,
    title: badge.title,
    issuer: badge.issuer,
    issueDate: badge.issuedAt,
    credentialId: credlyCourseraIdMap[badge.title],
    category: isCloud && !badge.title.includes("ADK") ? "cloud" : isAi ? "ai" : "cloud",
    source: "credly",
    imageUrl: badge.imageUrl,
    description: badge.description || undefined,
    skills: badge.skills.length > 0 ? badge.skills : undefined,
    verification: {
      label: "Verify on Credly",
      url: badge.verificationUrl,
      kind: "credential",
    },
  };
});

const curatedCredentials: CredentialInput[] = [
  {
    slug: "build-with-codex-geeksforgeeks",
    title: "Build with Codex – Certificate of Completion",
    issuer: "GeeksforGeeks",
    issueDate: "2026-12-16",
    category: "ai",
    source: "other",
    imageUrl:
      "https://media.geeksforgeeks.org/auth-certificates/1797445800/3b233843699450b9d93c10ca3d2f2ca7.png",
    description:
      "Hands-on certificate of completion covering agentic coding workflows and software automation with OpenAI Codex.",
    skills: ["AI Agents", "Agentic Coding"],
    verification: {
      label: "View GeeksforGeeks certificate",
      url: "https://media.geeksforgeeks.org/auth-certificates/1797445800/3b233843699450b9d93c10ca3d2f2ca7.png",
      kind: "credential",
    },
  },
  linkedinLearningCredential(
    "learning-docker-linkedin",
    "Learning Docker",
    "2026-06-15",
    "4fcb9ea17e56ca4325c9b45fb817d2362e8bc52d6baede3eb39546142066837b",
    ["Docker", "Containers", "DevOps"],
    "cloud",
  ),
  linkedinLearningCredential(
    "comptia-a-plus-practice-exam-1",
    "Practice Exam 1 for CompTIA A+ (220-1101)",
    "2026-06-10",
    "8b90621e230e325816b00a2098d035fad02b883a1bb41687db825776ed4c6b51",
    ["Computer Networking", "Technical Support", "Hardware"],
    "professional",
  ),
  linkedinLearningCredential(
    "build-ai-agents-n8n-linkedin",
    "Build AI Agents and Automate Workflows with n8n",
    "2025-08-20",
    "3ca1cd84a08658d53da727eab924f0fa0cbe02f08b77d8bb9a1783c3d09732fc",
    ["AI Agents", "Generative AI", "Workflow Automation", "REST APIs"],
    "ai",
  ),
  linkedinLearningCredential(
    "practical-github-actions-linkedin",
    "Practical GitHub Actions",
    "2025-08-18",
    "ba2cd45a6f2a8642fb27606872310140ba8b84e7b3c66b642e19757eef4d975b",
    ["GitHub Actions", "CI/CD", "DevOps"],
    "cloud",
  ),
  linkedinLearningCredential(
    "postgresql-essential-training-linkedin",
    "PostgreSQL Essential Training",
    "2025-08-15",
    "eeb23c290ac94fb283d459f537bd90b98b2e53395de4fcc7d1980a7e0a1590e8",
    ["PostgreSQL", "SQL", "Databases"],
    "technical",
  ),
  courseraCredential(
    "redux-in-javascript-and-react",
    "Redux in JavaScript and React",
    "Scrimba",
    "2025-06-21",
    "5ZCZMRX1USJM",
    {
      category: "technical",
      grade: "100%",
      description:
        "Built and managed complex React state using Redux stores, hooks, middleware, and combined reducers.",
      skills: ["JavaScript", "React", "Redux", "Redux Thunk", "State Management"],
    },
  ),
  courseraCredential(
    "programming-for-everybody",
    "Programming for Everybody (Getting Started with Python)",
    "University of Michigan",
    "2025-02-26",
    "00A4KKSQZL0W",
    {
      category: "academic",
      description:
        "Python programming fundamentals, data structures, control flow, and computational problem solving.",
      skills: ["Python", "Programming Fundamentals"],
    },
  ),
  courseraCredential("version-control", "Version Control", "Meta", "2025-01-13", "RD30I3GU51V8", {
    category: "technical",
    grade: "100%",
    description:
      "Git workflows, Linux command-line navigation, branching, merging, and collaborative repository management.",
    skills: ["Git", "GitHub", "Linux", "Bash", "Version Control"],
  }),
  courseraCredential(
    "play-it-safe-manage-security-risks",
    "Play It Safe: Manage Security Risks",
    "Google",
    "2025-01-13",
    "IIJCF7WGK3QH",
    {
      category: "professional",
      grade: "93.76%",
      description:
        "Risk management frameworks (NIST RMF), security audits, SIEM tooling, and incident response playbooks.",
      skills: ["Cybersecurity", "NIST RMF", "Security Audits", "Information Security"],
    },
  ),
  courseraCredential("react-basics", "React Basics", "Meta", "2025-01-09", "7AU09OGA4MJA", {
    category: "technical",
    grade: "97.50%",
    description:
      "Reusable components, state and props architecture, interactive forms, and scalable React project patterns.",
    skills: ["React", "JavaScript", "Front-End Development", "REST APIs"],
  }),
  courseraCredential(
    "tailwind-product-card",
    "Tailwind CSS Practice Project: Build a Product Card",
    "Scrimba",
    "2024-10-21",
    "V4SSW7RYV3JM",
    {
      category: "technical",
      grade: "93.33%",
      description:
        "Utility-first styling with CSS Grid, responsive layouts, transitions, and polished UI components.",
      skills: ["Tailwind CSS", "CSS Grid", "Responsive Web Design"],
    },
  ),
  courseraCredential("learn-tailwind-css", "Learn Tailwind CSS", "Scrimba", "2024-10-19", "D4433BD0R7CM", {
    category: "technical",
    grade: "100%",
    description:
      "Responsive web design and component systems using Tailwind CSS utility primitives.",
    skills: ["Tailwind CSS", "CSS", "Web Design", "Responsive Web Design"],
  }),
  courseraCredential(
    "introduction-to-front-end-development",
    "Introduction to Front-End Development",
    "Meta",
    "2024-09-30",
    "UPHB7UE0MNUW",
    {
      category: "technical",
      grade: "99%",
      description:
        "Foundations of semantic HTML, CSS architecture, responsive web design, and modern UI frameworks.",
      skills: ["HTML", "CSS", "JavaScript", "Responsive Web Design"],
    },
  ),
  courseraCredential(
    "full-stack-laravel-and-php",
    "Master Full-Stack Web Development with Laravel & PHP",
    "Board Infinity",
    "2024-09-27",
    "BQSO2OQ1I46K",
    {
      category: "technical",
      grade: "96.49%",
      description:
        "Full-stack application architecture with PHP, Laravel, Symfony components, MySQL, and REST APIs.",
      skills: ["PHP", "Laravel", "MySQL", "REST APIs"],
    },
  ),
  courseraCredential(
    "foundations-of-cybersecurity",
    "Foundations of Cybersecurity",
    "Google",
    "2024-09-24",
    "EYB4DJXXLV9S",
    {
      category: "professional",
      grade: "95.05%",
      description:
        "Core security domains, NIST CSF, threat landscapes, security ethics, and analyst tooling.",
      skills: ["Cybersecurity", "NIST CSF", "Information Security"],
    },
  ),
  {
    slug: "fundamental-it-engineer-examination",
    title:
      "Fundamental IT Engineer Examination (FE) of the Information Technology Engineers Examination (ITEE)",
    issuer: "ITPEC, BCC, BD-ITEC",
    issueDate: "2023-04-29",
    dateLabel: "Exam date",
    badgeLabel: "National Achievement",
    credentialId: "Passer #FE2023APR00005",
    category: "professional",
    source: "national-exam",
    imageUrl: "/evidence/itee-fe-certificate.webp",
    description:
      "National-level IT engineering certification administered by ITPEC and Bangladesh Computer Council — one of only 19 passers nationwide in April 2023.",
    skills: ["Software Engineering", "Algorithms", "Systems Architecture", "IT Management"],
    verification: feResultListEvidence,
  },
  {
    slug: "early-childhood-development-autism-awareness",
    title: "Early Childhood Development and Autism Awareness",
    issuer: "Udyon Foundation",
    issueDate: "2020-01-23",
    category: "professional",
    source: "other",
    imageUrl: "/evidence/udyon-ecd-autism-cert.webp",
    description:
      "Specialized certificate course in Early Childhood Development and Autism Awareness conferred jointly by Montgomery County Community College, Ekattor Foundation, and Udyon Foundation in Dhaka.",
    skills: ["Early Childhood Development", "Autism Awareness", "Social Development"],
    verification: {
      label: "View certificate on LinkedIn",
      url: "https://www.linkedin.com/in/jehadurre/overlay/Certifications/469835586/treasury/?profileId=ACoAADHQ56kBK7txsXxumZRUL6DkWZQneQ7xbkI",
      kind: "credential",
    },
  },
];

export const credentials: readonly CredentialInput[] = [
  ...credlyCredentials,
  ...curatedCredentials,
].sort(
  (left, right) =>
    right.issueDate.localeCompare(left.issueDate) ||
    left.slug.localeCompare(right.slug),
);
