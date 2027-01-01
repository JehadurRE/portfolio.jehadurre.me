import type { ProfileFactsInput } from "../schemas";

export const profileFacts = [
  {
    slug: "profile",
    name: "Jehadur Rahman Emran",
    handle: "JehadurRE",
    headline:
      "Software engineer and researcher building Bangla and Unicode tools, developer infrastructure, full-stack products, and applied machine-learning work.",
    summary:
      "I build public software for Bangla and other low-resource scripts, TypeScript and Flutter libraries, developer tools, full-stack applications, and research prototypes.",
    contactStatement:
      "Bring me the language, tooling, or research problem that needs a clear technical path.",
    company: "Cloud Connect AI",
    location: "Dhaka, Bangladesh",
    availability:
      "Open to collaboration on developer tooling, AI infrastructure, and language technology.",
    remoteAvailability: "Remote-work availability is not publicly stated.",
    opportunityStatus:
      "Open to research and open-source collaboration; employment availability is not publicly stated.",
    email: "emran.jehadur@gmail.com",
    resumePath: "/resume.pdf",
    specialties: [
      "Bangla and Unicode tooling",
      "Developer infrastructure",
      "Full-stack products",
      "Cross-platform development",
      "Applied machine learning",
    ],
  },
] satisfies readonly ProfileFactsInput[];
