# CLAUDE.md

Guidance for AI coding assistants working in **Jehosue (Jeho) Biscarra's Portfolio** repository.

## Project Structure

- `app/` — Next.js 16 App Router pages (`/`, `/certifications`, `/admin`) and `/api/*` handlers
- `components/` — Organized by domain (`layout/`, `sections/`, `projects/`, `certifications/`, `widgets/`, `shared/`, `admin/`)
- `lib/` — Portfolio data (`portfolio-data.ts`), AI persona knowledge (`jehosue-knowledge.ts`), MongoDB & security helpers
- `backend/` — Python backend service and mirrored `knowledge_base.py`
- `public/` — Active static assets (`documents/`, `icons/`, `images/`, `videos/`)
- `docs/` — Deployment guide, roadmap, and feature specs

## Git Commit Rules

When committing changes, **create separate commits per file**. Do NOT bundle multiple file changes into a single commit. Each file gets its own commit with a descriptive message specific to that file's changes.

For example, if `README.md`, `lib/portfolio-data.ts`, and `components/sections/hero.tsx` all changed:
- Commit 1: `git add README.md` → commit with README-specific message
- Commit 2: `git add lib/portfolio-data.ts` → commit with data-specific message
- Commit 3: `git add components/sections/hero.tsx` → commit with hero-specific message

This makes the git history cleaner and easier to review, revert, or cherry-pick individual changes.
