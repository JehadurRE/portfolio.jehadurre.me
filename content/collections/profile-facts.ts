import type { ProfileFactsInput } from "../schemas";

export const profileFacts = [
  {
    slug: "profile",
    name: "Jehadur Rahman Emran",
    handle: "JehadurRE",
    headline:
      "Software engineer and researcher building Bangla and Unicode tools, developer infrastructure, full-stack products, and applied machine-learning work.",
    summary:
      "I build public software for Bangla and other low-resource scripts, Flutter and TypeScript libraries, zero-dependency systems CLIs, full-stack web products, and applied AI research.",
    about: [
      "As a Software Engineer and Ahsanullah University of Science and Technology (AUST) Computer Science & Engineering graduate, I specialize in full-stack development, developer infrastructure, and language tooling. With hands-on experience across TypeScript, Next.js, React, Flutter/Dart, Python, Laravel, Rust, and cloud platforms, I turn complex requirements into dependable, user-focused software.",
      "My ITEE Fundamental IT Engineer (FE) certification—one of 19 nationwide passers in April 2023—and 14 Google Cloud & Google AI Credly badges reinforce my engineering foundation, while my CRC Press book chapter and ongoing machine-learning research bridge academic rigor with real-world product engineering.",
    ],
    avatarUrl: "https://github.com/JehadurRE.png",
    contactStatement:
      "Bring me the language, tooling, or research problem that needs a clear technical path.",
    company: "Cloud Connect AI",
    location: "Dhaka, Bangladesh",
    availability:
      "Open to collaboration on full-stack engineering, developer tooling, AI infrastructure, and language technology.",
    remoteAvailability:
      "Available for On-site, Hybrid, and Remote roles worldwide (Dhaka, Bangladesh · UTC+6).",
    opportunityStatus:
      "Open to Work — Software Engineering, Full-Stack & Cross-Platform Development, AI Infrastructure, and Research Collaboration.",
    email: "emran.jehadur@gmail.com",
    resumePath: "/resume.pdf",
    specialties: [
      "Bangla and Unicode tooling",
      "Developer infrastructure & CLIs",
      "Full-stack web products",
      "Flutter & cross-platform development",
      "AI agents & MCP infrastructure",
      "Applied machine learning & NLP",
    ],
    languages: [
      {
        name: "Bengali",
        proficiency: "Native or bilingual proficiency",
      },
      {
        name: "English",
        proficiency: "Professional working proficiency",
        detail: "Duolingo English Test Score 129 (Dec 2025)",
      },
      {
        name: "Hindi",
        proficiency: "Limited working proficiency",
      },
    ],
    highlights: [
      "ITEE Fundamental IT Engineer (FE) Passer #FE2023APR00005 (1 of 19 nationwide in Apr 2023)",
      "CRC Press / Taylor & Francis Published Book Chapter Co-Author (2026)",
      "14 Verified Google Cloud & Google AI Credly Digital Badges",
      "15 Published Packages & Extensions across npm, pub.dev, PyPI, VS Code & Chrome Web Store",
      "Ranked in the top 10% of users on Lovable",
    ],
    services: [
      "Full-Stack Web Engineering (Next.js, React, TypeScript, Node.js, Laravel)",
      "Bangla, Syloti & Unicode Text/Document Tooling",
      "AI Agent Infrastructure, MCP Relays & Workflow Automation",
      "Developer CLIs, Libraries & CI Pipelines",
      "Cross-Platform Mobile & Desktop Apps (Flutter, React Native, Expo)",
      "Applied ML Research, Technical Consulting & Architecture Reviews",
    ],
  },
] satisfies readonly ProfileFactsInput[];
