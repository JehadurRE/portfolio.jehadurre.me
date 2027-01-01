import type { SocialLinkInput } from "../schemas";

export const socialLinks = [
  {
    slug: "email",
    label: "Email",
    platform: "email",
    url: "mailto:emran.jehadur@gmail.com",
  },
  {
    slug: "github",
    label: "GitHub",
    platform: "github",
    url: "https://github.com/JehadurRE",
  },
  {
    slug: "linkedin",
    label: "LinkedIn",
    platform: "linkedin",
    url: "https://www.linkedin.com/in/jehadurre",
  },
  {
    slug: "google-scholar",
    label: "Google Scholar",
    platform: "google-scholar",
    url: "https://scholar.google.com/citations?user=xfSa-0oAAAAJ&hl=en",
  },
  {
    slug: "researchgate",
    label: "ResearchGate",
    platform: "researchgate",
    url: "https://www.researchgate.net/profile/Md-Jehad",
  },
  {
    slug: "dev-community",
    label: "DEV Community",
    platform: "other",
    url: "https://dev.to/jehadurre",
  },
] satisfies readonly SocialLinkInput[];
