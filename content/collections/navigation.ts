import type { NavigationItemInput } from "../schemas";

export const navigation = [
  { slug: "work", label: "Work", href: "/work", order: 1 },
  { slug: "research", label: "Research", href: "/research", order: 2 },
  { slug: "journey", label: "Journey", href: "/#journey", order: 3 },
  { slug: "writing", label: "Writing", href: "/writing", order: 4 },
  { slug: "contact", label: "Contact", href: "/#contact", order: 5 },
] satisfies readonly NavigationItemInput[];
