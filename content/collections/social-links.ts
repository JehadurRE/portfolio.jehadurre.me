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
    slug: "credly",
    label: "Credly Badges",
    platform: "other",
    url: "https://www.credly.com/users/jehadurre",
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
  {
    slug: "x-twitter",
    label: "X (Twitter)",
    platform: "other",
    url: "https://x.com/jehadur_rahman",
  },
  {
    slug: "npm",
    label: "npm Packages",
    platform: "other",
    url: "https://www.npmjs.com/package/bijoy2unicode",
  },
  {
    slug: "pub-dev",
    label: "pub.dev Publisher",
    platform: "other",
    url: "https://pub.dev/publishers/jehadurre.me/packages",
  },
  {
    slug: "pypi",
    label: "PyPI",
    platform: "other",
    url: "https://pypi.org/project/arb-metadata-tools/",
  },
  {
    slug: "hashnode",
    label: "Hashnode",
    platform: "other",
    url: "https://hashnode.com/@jehadurre",
  },
  {
    slug: "bluesky",
    label: "Bluesky",
    platform: "other",
    url: "https://bsky.app/profile/jehadurre.bsky.social",
  },
] satisfies readonly SocialLinkInput[];
