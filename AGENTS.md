<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Portfolio Project Guidelines

Personal portfolio and interactive AI persona platform for **Jehosue (Jeho) Biscarra**, built with Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript, MongoDB Atlas, Google Gemini AI, and a Python backend.

## Project Structure

- `app/` — Next.js App Router pages (`/`, `/certifications`, `/admin`) and API routes (`/api/*`)
- `components/` — Feature-organized UI components:
  - `layout/` — `site-nav.tsx`, `site-footer.tsx`, `theme-toggle.tsx`
  - `sections/` — `hero.tsx`, `about.tsx`, `projects.tsx`, `skills.tsx`, `credentials.tsx`, `contact.tsx`
  - `projects/` — `project-card.tsx`, `project-modal.tsx`
  - `certifications/` — `certification-wall.tsx`, `cert-issuer-logos.tsx`
  - `widgets/` — `ai-chat.tsx`, `buy-me-a-coffee-button.tsx`, `buy-me-a-coffee-modal.tsx`, `github-heatmap.tsx`, `bat-swarm.tsx`
  - `shared/` — `brand-icons.tsx`, `reveal.tsx`, `typewriter.tsx`
  - `admin/` — Admin dashboard views and moderation panels
- `lib/` — Portfolio data, AI knowledge base, MongoDB utilities, security, and visitor memory
- `backend/` — Python backend service & mirrored chatbot knowledge base
- `public/` — Active static assets (`documents/`, `icons/`, `images/`, `videos/`)
- `docs/` — Deployment guides, roadmap, and technical specifications

## Git Commit Rules

When committing changes, **create separate commits per file**. Do NOT bundle multiple file changes into a single commit. Each file gets its own commit with a descriptive message specific to that file's changes.

For example, if `README.md`, `lib/portfolio-data.ts`, and `components/sections/hero.tsx` all changed:
- Commit 1: `git add README.md` → commit with README-specific message
- Commit 2: `git add lib/portfolio-data.ts` → commit with data-specific message
- Commit 3: `git add components/sections/hero.tsx` → commit with hero-specific message

This keeps git history clean and easy to review, revert, or cherry-pick per file.
