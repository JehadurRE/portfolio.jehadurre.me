import type {
  Achievement,
  BlogPost,
  Certification,
  Skill,
} from '../lib/supabase';

/**
 * Curated fallback data for the portfolio.
 *
 * This module is intentionally self-contained: it mirrors the `Project`
 * shape from `src/hooks/useProjects.ts` as `CuratedProject` instead of
 * importing it, so the hook can import this data without a circular
 * dependency. The remaining collections use the Supabase row types from
 * `src/lib/supabase.ts` and are shown when the live data source is
 * unavailable.
 */
export interface CuratedProject {
  id: number;
  name: string;
  description: string;
  html_url: string;
  homepage?: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
  topics: string[];
  updated_at: string;
  owner: {
    login: string;
  };
}

export const curatedProjects: CuratedProject[] = [
  {
    id: 1,
    name: 'Bijoy2Unicode',
    description:
      'Converts legacy Bijoy/SutonnyMJ-encoded Bangla text to standard Unicode, with a web tool and reusable packages.',
    html_url: 'https://github.com/JehadurRE/Bijoy2Unicode',
    homepage: 'https://bijoy2unicode.jehadurre.me',
    stargazers_count: 0,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['bangla', 'bijoy', 'unicode', 'text-conversion', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 2,
    name: 'syloti-nagri-bangla-translator',
    description:
      'Translator between Syloti Nagri script and Bangla, making Syloti text easier to read, write, and share.',
    html_url: 'https://github.com/JehadurRE/syloti-nagri-bangla-translator',
    stargazers_count: 0,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['syloti-nagri', 'bangla', 'translator', 'typescript'],
    updated_at: '2026-11-29T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 3,
    name: 'OnneshaAssist',
    description:
      'AI assistant built for the Onnesha learning platform to help learners get answers and guidance.',
    html_url: 'https://github.com/JehadurRE/OnneshaAssist',
    stargazers_count: 0,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['ai-assistant', 'education', 'typescript'],
    updated_at: '2026-11-26T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 4,
    name: 'paperpal-ai-report-pdf',
    description:
      'AI-powered tool that turns research papers into structured PDF reports.',
    html_url: 'https://github.com/JehadurRE/paperpal-ai-report-pdf',
    stargazers_count: 0,
    forks_count: 0,
    language: 'JavaScript',
    topics: ['ai', 'pdf', 'research', 'javascript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 5,
    name: 'arb-metadata-tools',
    description:
      'Python tools for working with ARB localization metadata.',
    html_url: 'https://github.com/JehadurRE/arb-metadata-tools',
    stargazers_count: 2,
    forks_count: 1,
    language: 'Python',
    topics: ['arb', 'localization', 'metadata', 'python'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 6,
    name: 'Lekhok',
    description:
      'A Kotlin writing app for composing and managing text on Android.',
    html_url: 'https://github.com/JehadurRE/Lekhok',
    stargazers_count: 1,
    forks_count: 0,
    language: 'Kotlin',
    topics: ['android', 'kotlin', 'writing'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 7,
    name: 'syloti-converter-api-express',
    description:
      'Express API for converting text between Syloti Nagri and Bangla scripts.',
    html_url: 'https://github.com/JehadurRE/syloti-converter-api-express',
    stargazers_count: 0,
    forks_count: 0,
    language: 'JavaScript',
    topics: ['api', 'express', 'syloti-nagri', 'bangla', 'javascript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 8,
    name: 'markdown-to-google-docs',
    description:
      'Converts Markdown documents into Google Docs while preserving formatting.',
    html_url: 'https://github.com/JehadurRE/markdown-to-google-docs',
    stargazers_count: 1,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['markdown', 'google-docs', 'converter', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 9,
    name: 'openclaw-apple-mail',
    description:
      'Integration that connects OpenClaw with Apple Mail.',
    html_url: 'https://github.com/JehadurRE/openclaw-apple-mail',
    stargazers_count: 0,
    forks_count: 0,
    language: 'JavaScript',
    topics: ['openclaw', 'apple-mail', 'integration', 'javascript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 10,
    name: 'go_router_back_handler',
    description:
      'Flutter package that handles back-button behavior for apps using go_router.',
    html_url: 'https://github.com/JehadurRE/go_router_back_handler',
    stargazers_count: 1,
    forks_count: 0,
    language: 'Dart',
    topics: ['flutter', 'dart', 'go-router', 'navigation'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 11,
    name: 'smart-iptv-viewer',
    description:
      'A smart IPTV viewer for browsing and playing IPTV streams.',
    html_url: 'https://github.com/JehadurRE/smart-iptv-viewer',
    stargazers_count: 3,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['iptv', 'streaming', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 12,
    name: 'JehadurRE',
    description:
      'GitHub profile repository for JehadurRE.',
    html_url: 'https://github.com/JehadurRE/JehadurRE',
    stargazers_count: 1,
    forks_count: 1,
    language: 'Other',
    topics: ['profile', 'github-profile'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 13,
    name: 'bangla-normalize',
    description:
      'Bangla text normalization library (v0.2.0) for TypeScript and Dart, released under the MIT license.',
    html_url: 'https://github.com/JehadurRE/bangla-normalize',
    stargazers_count: 0,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['bangla', 'normalization', 'nlp', 'typescript', 'dart'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 14,
    name: 'jehadurre.me',
    description:
      'Personal website and portfolio of Jehadur Rahman Emran.',
    html_url: 'https://github.com/JehadurRE/jehadurre.me',
    homepage: 'https://jehadurre.me',
    stargazers_count: 0,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['portfolio', 'personal-website', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 15,
    name: 'rightclick-unchained',
    description:
      'Browser extension that restores right-click and text selection on sites that block them.',
    html_url: 'https://github.com/JehadurRE/rightclick-unchained',
    stargazers_count: 0,
    forks_count: 0,
    language: 'JavaScript',
    topics: ['browser-extension', 'javascript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 16,
    name: 'OnneshaLMS',
    description:
      'Onnesha learning management system for delivering and managing online courses.',
    html_url: 'https://github.com/JehadurRE/OnneshaLMS',
    stargazers_count: 0,
    forks_count: 0,
    language: 'TypeScript',
    topics: ['lms', 'education', 'e-learning', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 17,
    name: 'Contextual-Spell-Checker-For-Bangla',
    description:
      'Contextual spell checker for Bangla text that uses surrounding context to suggest corrections.',
    html_url: 'https://github.com/JehadurRE/Contextual-Spell-Checker-For-Bangla',
    stargazers_count: 0,
    forks_count: 0,
    language: 'Python',
    topics: ['bangla', 'spell-checker', 'nlp', 'python'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
  {
    id: 18,
    name: 'Simple-RAG-Chatbot',
    description:
      'A simple retrieval-augmented generation (RAG) chatbot built in Python.',
    html_url: 'https://github.com/JehadurRE/Simple-RAG-Chatbot',
    stargazers_count: 0,
    forks_count: 0,
    language: 'Python',
    topics: ['rag', 'chatbot', 'llm', 'python'],
    updated_at: '2026-01-01T00:00:00Z',
    owner: { login: 'JehadurRE' },
  },
];

export const fallbackCertifications: Certification[] = [
  {
    id: 'cert-redux',
    title: 'Redux',
    issuer: 'Scrimba',
    issue_date: '2025-06-21',
    credential_id: '5ZCZMRX1USJM',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/5ZCZMRX1USJM',
    image_url: '',
    description:
      'State management in React applications with Redux, including stores, actions, and reducers.',
    skills: ['Redux', 'React', 'State Management'],
    category: 'technical',
    created_at: '2025-06-21T00:00:00Z',
    updated_at: '2025-06-21T00:00:00Z',
  },
  {
    id: 'cert-version-control',
    title: 'Version Control',
    issuer: 'Meta',
    issue_date: '2025-01-13',
    credential_id: 'RD30I3GU51V8',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/RD30I3GU51V8',
    image_url: '',
    description:
      'Version control with Git and GitHub, including branching, merging, and collaborative workflows.',
    skills: ['Git', 'GitHub', 'Version Control'],
    category: 'technical',
    created_at: '2025-01-13T00:00:00Z',
    updated_at: '2025-01-13T00:00:00Z',
  },
  {
    id: 'cert-play-it-safe',
    title: 'Play It Safe',
    issuer: 'Google',
    issue_date: '2025-01-13',
    credential_id: 'IIJCF7WGK3QH',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/IIJCF7WGK3QH',
    image_url: '',
    description:
      'Managing security risks, including threats, vulnerabilities, and security controls.',
    skills: ['Cybersecurity', 'Risk Management', 'Security Controls'],
    category: 'professional',
    created_at: '2025-01-13T00:00:00Z',
    updated_at: '2025-01-13T00:00:00Z',
  },
  {
    id: 'cert-react-basics',
    title: 'React Basics',
    issuer: 'Meta',
    issue_date: '2025-01-09',
    credential_id: '7AU09OGA4MJA',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/7AU09OGA4MJA',
    image_url: '',
    description:
      'Foundations of React, including components, props, state, and event handling.',
    skills: ['React', 'JavaScript', 'Front-End Development'],
    category: 'technical',
    created_at: '2025-01-09T00:00:00Z',
    updated_at: '2025-01-09T00:00:00Z',
  },
  {
    id: 'cert-learn-tailwind',
    title: 'Learn Tailwind',
    issuer: 'Scrimba',
    issue_date: '2024-10-24',
    credential_id: 'D4433BD0R7CM',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/D4433BD0R7CM',
    image_url: '',
    description:
      'Building responsive user interfaces with the Tailwind CSS utility-first framework.',
    skills: ['Tailwind CSS', 'CSS', 'Responsive Design'],
    category: 'technical',
    created_at: '2024-10-24T00:00:00Z',
    updated_at: '2024-10-24T00:00:00Z',
  },
  {
    id: 'cert-tailwind-product-card',
    title: 'Tailwind Product Card',
    issuer: 'Scrimba',
    issue_date: '2024-10-21',
    credential_id: 'V4SSW7RYV3JM',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/V4SSW7RYV3JM',
    image_url: '',
    description:
      'Hands-on project building a product card component with Tailwind CSS.',
    skills: ['Tailwind CSS', 'CSS', 'UI Components'],
    category: 'technical',
    created_at: '2024-10-21T00:00:00Z',
    updated_at: '2024-10-21T00:00:00Z',
  },
  {
    id: 'cert-intro-front-end',
    title: 'Intro Front-End',
    issuer: 'Meta',
    issue_date: '2024-09-30',
    credential_id: 'UPHB7UE0MNUW',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/UPHB7UE0MNUW',
    image_url: '',
    description:
      'Introduction to front-end development with HTML, CSS, and JavaScript.',
    skills: ['HTML', 'CSS', 'JavaScript', 'Front-End Development'],
    category: 'technical',
    created_at: '2024-09-30T00:00:00Z',
    updated_at: '2024-09-30T00:00:00Z',
  },
  {
    id: 'cert-mastering-laravel-php',
    title: 'Mastering Laravel Framework and PHP',
    issuer: 'Board Infinity',
    issue_date: '2024-09-27',
    credential_id: 'BQSO2OQ1I46K',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/BQSO2OQ1I46K',
    image_url: '',
    description:
      'Building web applications with PHP and the Laravel framework.',
    skills: ['PHP', 'Laravel', 'Back-End Development'],
    category: 'technical',
    created_at: '2024-09-27T00:00:00Z',
    updated_at: '2024-09-27T00:00:00Z',
  },
  {
    id: 'cert-foundations-of-cybersecurity',
    title: 'Foundations of Cybersecurity',
    issuer: 'Google',
    issue_date: '2024-09-24',
    credential_id: 'EYB4DJXXLV9S',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/EYB4DJXXLV9S',
    image_url: '',
    description:
      'Core cybersecurity concepts, including security domains, threats, and risk management.',
    skills: ['Cybersecurity', 'Risk Management', 'Network Security'],
    category: 'professional',
    created_at: '2024-09-24T00:00:00Z',
    updated_at: '2024-09-24T00:00:00Z',
  },
  {
    id: 'cert-fe-exam',
    title:
      'Fundamental IT Engineer Examination (FE) of Information Technology Engineers Examination (ITEE)',
    issuer: 'ITPEC, BCC, BD-ITEC',
    issue_date: '2023-04-29',
    credential_id: 'Passer #FE2023APR00005',
    verification_url:
      'https://registration.bditec.gov.bd/results/Result_Apr_2023.pdf',
    image_url: '',
    description:
      'Passed the Fundamental IT Engineer Examination (FE), covering IT fundamentals, software development, and management.',
    skills: ['IT Fundamentals', 'Software Development', 'Systems Analysis'],
    category: 'professional',
    created_at: '2023-04-29T00:00:00Z',
    updated_at: '2023-04-29T00:00:00Z',
  },
  {
    id: 'cert-programming-for-everybody',
    title: 'Programming for Everybody',
    issuer: 'University of Michigan',
    issue_date: '2022-02-26',
    credential_id: '00A4KKSQZL0W',
    verification_url:
      'https://www.coursera.org/account/accomplishments/verify/00A4KKSQZL0W',
    image_url: '',
    description:
      'Introduction to programming in Python, including data structures and problem solving.',
    skills: ['Python', 'Programming Fundamentals'],
    category: 'academic',
    created_at: '2022-02-26T00:00:00Z',
    updated_at: '2022-02-26T00:00:00Z',
  },
];

export const fallbackAchievements: Achievement[] = [
  {
    id: 'achievement-run-4-climate-2025',
    title: 'Run 4 Climate 2025 – Finisher',
    description:
      'Finished the Run 4 Climate 2025 event, supporting climate awareness through sport.',
    date: '2025-02-25',
    category: 'milestone',
    icon: 'medal',
    details:
      'Completed Run 4 Climate 2025 as a finisher on 25 February 2025.',
    created_at: '2025-02-25T00:00:00Z',
    updated_at: '2025-02-25T00:00:00Z',
  },
  {
    id: 'achievement-fe-exam',
    title: 'FE Exam',
    description:
      'Passed the Fundamental IT Engineer Examination (FE) of the Information Technology Engineers Examination (ITEE).',
    date: '2023-04-18',
    category: 'award',
    icon: 'award',
    details:
      'Passer #FE2023APR00005 in the April 2023 FE examination administered by ITPEC, BCC, and BD-ITEC.',
    created_at: '2023-04-18T00:00:00Z',
    updated_at: '2023-04-18T00:00:00Z',
  },
  {
    id: 'achievement-research-excellence-award',
    title: 'Research Excellence Award',
    description:
      'Received the Research Excellence Award in recognition of research work.',
    date: '2022-12-05',
    category: 'award',
    icon: 'trophy',
    details: 'Awarded on 5 December 2022 for excellence in research.',
    created_at: '2022-12-05T00:00:00Z',
    updated_at: '2022-12-05T00:00:00Z',
  },
  {
    id: 'achievement-chemistry-olympiad-2016',
    title: 'Finalist of 7th Bangladesh Chemistry Olympiad 2016',
    description:
      'Reached the final round of the 7th Bangladesh Chemistry Olympiad 2016.',
    date: '2017-02-06',
    category: 'award',
    icon: 'flask',
    details:
      'National finalist in the 7th Bangladesh Chemistry Olympiad 2016.',
    created_at: '2017-02-06T00:00:00Z',
    updated_at: '2017-02-06T00:00:00Z',
  },
  {
    id: 'achievement-sher-e-bangla-smriti-britti-2013',
    title: 'Sher E Bangla Smriti Britti 2013',
    description:
      'Received the Sher E Bangla Smriti Britti scholarship in 2013.',
    date: '2013-12-06',
    category: 'award',
    icon: 'graduation-cap',
    details: 'Awarded the Sher E Bangla Smriti Britti on 6 December 2013.',
    created_at: '2013-12-06T00:00:00Z',
    updated_at: '2013-12-06T00:00:00Z',
  },
];

export const fallbackBlogPosts: BlogPost[] = [
  {
    id: 'blog-github-activity-react',
    title: 'Showcasing Your GitHub Activity in React: A Complete Guide',
    slug: 'showcasing-your-github-activity-in-react-a-complete-guide',
    excerpt:
      'A complete guide to fetching and showcasing your GitHub activity inside a React application.',
    content:
      'A complete guide to fetching and showcasing your GitHub activity inside a React application.',
    category: 'Tutorial',
    tags: ['React', 'GitHub', 'API', 'Tutorial'],
    published_at: '2026-07-27T00:00:00Z',
    read_time: 6,
    is_published: true,
    views: 0,
    created_at: '2026-07-27T00:00:00Z',
    updated_at: '2026-07-27T00:00:00Z',
  },
  {
    id: 'blog-portfolio-vite-react-supabase',
    title: 'How I architected my portfolio with Vite + React + Supabase',
    slug: 'how-i-architected-my-portfolio-with-vite-react-supabase',
    excerpt:
      'How this portfolio is architected with Vite, React, and Supabase, from data modeling to deployment.',
    content:
      'How this portfolio is architected with Vite, React, and Supabase, from data modeling to deployment.',
    category: 'Tutorial',
    tags: ['Vite', 'React', 'Supabase', 'Portfolio', 'Architecture'],
    published_at: '2026-07-27T00:00:00Z',
    read_time: 6,
    is_published: true,
    views: 0,
    created_at: '2026-07-27T00:00:00Z',
    updated_at: '2026-07-27T00:00:00Z',
  },
  {
    id: 'blog-research-management-system',
    title: 'Deep Dive: Building the Research Management System',
    slug: 'deep-dive-building-the-research-management-system',
    excerpt:
      'A deep dive into building a research management system for organizing papers and collaborations.',
    content:
      'A deep dive into building a research management system for organizing papers and collaborations.',
    category: 'Project',
    tags: ['Research', 'Project', 'Full-Stack'],
    published_at: '2026-07-27T00:00:00Z',
    read_time: 5,
    is_published: true,
    views: 0,
    created_at: '2026-07-27T00:00:00Z',
    updated_at: '2026-07-27T00:00:00Z',
  },
  {
    id: 'blog-state-of-web-performance',
    title:
      'The State of Web Performance: Vite, React, and the Death of Create React App',
    slug: 'the-state-of-web-performance-vite-react-and-the-death-of-create-react-app',
    excerpt:
      'Why Vite replaced Create React App and what it means for modern web performance.',
    content:
      'Why Vite replaced Create React App and what it means for modern web performance.',
    category: 'Industry',
    tags: ['Vite', 'React', 'Web Performance', 'Create React App'],
    published_at: '2026-07-27T00:00:00Z',
    read_time: 4,
    is_published: true,
    views: 0,
    created_at: '2026-07-27T00:00:00Z',
    updated_at: '2026-07-27T00:00:00Z',
  },
  {
    id: 'blog-form-validation-react-hook-form-zod',
    title: 'Effortless Form Validation with React Hook Form and Zod',
    slug: 'effortless-form-validation-with-react-hook-form-and-zod',
    excerpt:
      'Type-safe, effortless form validation in React using React Hook Form together with Zod schemas.',
    content:
      'Type-safe, effortless form validation in React using React Hook Form together with Zod schemas.',
    category: 'Tools',
    tags: ['React Hook Form', 'Zod', 'Forms', 'Validation', 'TypeScript'],
    published_at: '2026-07-27T00:00:00Z',
    read_time: 4,
    is_published: true,
    views: 0,
    created_at: '2026-07-27T00:00:00Z',
    updated_at: '2026-07-27T00:00:00Z',
  },
  {
    id: 'blog-multi-cloud-certifications',
    title:
      'How I Approached Multi-Cloud Certifications as a Full-Stack Developer',
    slug: 'how-i-approached-multi-cloud-certifications-as-a-full-stack-developer',
    excerpt:
      'My approach to earning multi-cloud certifications while working as a full-stack developer.',
    content:
      'My approach to earning multi-cloud certifications while working as a full-stack developer.',
    category: 'Career',
    tags: ['Cloud', 'Certifications', 'Career', 'Full-Stack'],
    published_at: '2026-07-27T00:00:00Z',
    read_time: 4,
    is_published: true,
    views: 0,
    created_at: '2026-07-27T00:00:00Z',
    updated_at: '2026-07-27T00:00:00Z',
  },
  {
    id: 'blog-ml-in-software-engineering-research-practice',
    title:
      'Machine Learning in Software Engineering: Bridging Research and Practice',
    slug: 'machine-learning-in-software-engineering-bridging-research-and-practice',
    excerpt:
      'How machine learning research translates into practical software engineering.',
    content:
      'How machine learning research translates into practical software engineering.',
    category: 'Research',
    tags: ['Machine Learning', 'Software Engineering', 'Research'],
    published_at: '2026-07-13T00:00:00Z',
    read_time: 4,
    is_published: true,
    views: 0,
    created_at: '2026-07-13T00:00:00Z',
    updated_at: '2026-07-13T00:00:00Z',
  },
  {
    id: 'blog-scalable-react-typescript',
    title: 'Building Scalable React Applications with TypeScript',
    slug: 'building-scalable-react-applications-with-typescript',
    excerpt:
      'Patterns and practices for building scalable React applications with TypeScript.',
    content:
      'Patterns and practices for building scalable React applications with TypeScript.',
    category: 'Uncategorized',
    tags: ['React', 'TypeScript', 'Scalability'],
    published_at: '2025-06-28T00:00:00Z',
    read_time: 8,
    is_published: true,
    views: 0,
    created_at: '2025-06-28T00:00:00Z',
    updated_at: '2025-06-28T00:00:00Z',
  },
  {
    id: 'blog-future-of-ml-in-software-engineering',
    title: 'The Future of Machine Learning in Software Engineering',
    slug: 'the-future-of-machine-learning-in-software-engineering',
    excerpt:
      'Where machine learning is taking software engineering, and what developers should prepare for.',
    content:
      'Where machine learning is taking software engineering, and what developers should prepare for.',
    category: 'Uncategorized',
    tags: ['Machine Learning', 'Software Engineering', 'Future'],
    published_at: '2024-01-10T00:00:00Z',
    read_time: 12,
    is_published: true,
    views: 0,
    created_at: '2024-01-10T00:00:00Z',
    updated_at: '2024-01-10T00:00:00Z',
  },
  {
    id: 'blog-optimizing-database-performance',
    title: 'Optimizing Database Performance for Web Applications',
    slug: 'optimizing-database-performance-for-web-applications',
    excerpt:
      'Practical techniques for optimizing database performance in web applications.',
    content:
      'Practical techniques for optimizing database performance in web applications.',
    category: 'Uncategorized',
    tags: ['Database', 'Performance', 'Web Applications'],
    published_at: '2024-01-05T00:00:00Z',
    read_time: 10,
    is_published: true,
    views: 0,
    created_at: '2024-01-05T00:00:00Z',
    updated_at: '2024-01-05T00:00:00Z',
  },
  {
    id: 'blog-modern-css-techniques',
    title: 'Modern CSS Techniques for Better User Experiences',
    slug: 'modern-css-techniques-for-better-user-experiences',
    excerpt:
      'Modern CSS techniques that improve layout, responsiveness, and overall user experience.',
    content:
      'Modern CSS techniques that improve layout, responsiveness, and overall user experience.',
    category: 'Uncategorized',
    tags: ['CSS', 'User Experience', 'Front-End'],
    published_at: '2024-01-01T00:00:00Z',
    read_time: 6,
    is_published: true,
    views: 0,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
];

export const fallbackSkills: Skill[] = [
  {
    id: 'skill-frontend-development',
    name: 'Frontend Development',
    category: 'frontend',
    technologies: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    icon: 'layout',
    proficiency_level: 5,
    years_experience: 4,
    description:
      'Building fast, accessible, responsive web interfaces with React, Next.js, TypeScript, and Tailwind CSS.',
    is_featured: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'skill-backend-development',
    name: 'Backend Development',
    category: 'backend',
    technologies: ['Node.js', 'Python', 'Express.js', 'FastAPI'],
    icon: 'server',
    proficiency_level: 5,
    years_experience: 4,
    description:
      'Designing and building APIs and server-side applications with Node.js, Python, Express.js, and FastAPI.',
    is_featured: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'skill-cloud-devops',
    name: 'Cloud & DevOps',
    category: 'cloud',
    technologies: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
    icon: 'cloud',
    proficiency_level: 4,
    years_experience: 3,
    description:
      'Deploying and operating applications on AWS with Docker, Kubernetes, and CI/CD pipelines.',
    is_featured: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'skill-database-management',
    name: 'Database Management',
    category: 'database',
    technologies: ['PostgreSQL', 'MongoDB', 'Redis', 'Supabase'],
    icon: 'database',
    proficiency_level: 4,
    years_experience: 3,
    description:
      'Modeling, querying, and optimizing data with PostgreSQL, MongoDB, Redis, and Supabase.',
    is_featured: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'skill-machine-learning',
    name: 'Machine Learning',
    category: 'research',
    technologies: ['Python', 'TensorFlow', 'PyTorch', 'Scikit-learn'],
    icon: 'brain',
    proficiency_level: 4,
    years_experience: 2,
    description:
      'Researching and building machine learning models with Python, TensorFlow, PyTorch, and Scikit-learn.',
    is_featured: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'skill-dev-tools',
    name: 'Dev Tools',
    category: 'tools',
    technologies: ['Git', 'GitHub', 'VS Code'],
    icon: 'wrench',
    proficiency_level: 5,
    years_experience: 4,
    description:
      'Day-to-day development workflow with Git, GitHub, and VS Code.',
    is_featured: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'skill-mobile-development',
    name: 'Mobile Development',
    category: 'mobile',
    technologies: ['Flutter', 'Dart', 'React Native', 'Expo', 'Kotlin'],
    icon: 'smartphone',
    proficiency_level: 4,
    years_experience: 3,
    description:
      'Building cross-platform and native mobile apps with Flutter, Dart, React Native, Expo, and Kotlin.',
    is_featured: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];
