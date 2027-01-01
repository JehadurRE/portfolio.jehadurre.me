import { authoredProjects } from "./collections/authored-projects";
import { caseStudies } from "./collections/case-studies";
import { contributions } from "./collections/contributions";
import { credentials } from "./collections/credentials";
import { journeyEntries } from "./collections/journey-entries";
import { navigation } from "./collections/navigation";
import { profileFacts } from "./collections/profile-facts";
import { researchOutputs } from "./collections/research-outputs";
import { socialLinks } from "./collections/social-links";
import { writing } from "./collections/writing";
import { validateContentRepository } from "./validation";

export const contentRepository = validateContentRepository({
  profileFacts,
  authoredProjects,
  contributions,
  caseStudies,
  researchOutputs,
  journeyEntries,
  credentials,
  writing,
  socialLinks,
  navigation,
});

export * from "./schemas";
export * from "./validation";
