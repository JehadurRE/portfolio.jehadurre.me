💡 What:
Wrote a new project deep dive blog post on building an ATS-optimized resume generator with Next.js and React (inspired by the existing 'atsresume' project).

🎯 Why:
This fulfills the requirement of running in WRITE MODE (since all critical BUILD features are currently completed or blocked/pending human action, and it has been more than 2 days since the last blog post). It follows the rotation wheel and focuses on an actual project from Jehad's GitHub.

**Files changed:**
- `content/blog/ats-optimized-resume-nextjs-react.md`: The blog post markdown content.
- `blog-posts/drafts/ats-optimized-resume-nextjs-react.sql`: The SQL insert statement for Supabase.
- `AGENT_LOG.md`: Added the new post to the log and updated human action items.
- `public/sitemap.xml` & `public/rss.xml`: Appended the new blog post route.

**Human Action Items Outstanding:**
- 🚫 Run SQL insert script `blog-posts/drafts/ats-optimized-resume-nextjs-react.sql` in Supabase
- 🚫 Create `public/blog/ats-optimized-resume-nextjs-react-cover.jpg` (1200x630px)
- 🚫 Run SQL insert script `blog-posts/drafts/react-dark-mode-system-preference-localstorage.sql` in Supabase
- 🚫 Create `public/blog/react-dark-mode-system-preference-localstorage-cover.jpg` (1200x630px)

**Running totals:**
- Features complete: 33/33
- Blog posts published: 8

**Build verification status:**
- `pnpm lint` ✅
- `pnpm build` ✅
