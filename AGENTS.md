<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project purpose

This repo is a **job-application technical assignment** for Citizen Café: a
Hebrew ↔ English flashcards web app. The full brief lives in
@docs/assignment.md — read it before making scope or design decisions.
Hard constraints: Next.js App Router + plain Tailwind + Neon Postgres + Vercel;
no auth; no live LLM calls in the app (vocabulary is seeded offline).
The reviewers grade code quality, a clean data model for the tier → level → type
taxonomy, **git hygiene (meaningful commits)**, UX feel (the card flip matters),
and an honest README. Simple and polished beats elaborate and messy.

# Architecture

Application code lives under `src/` (`src/app`, `src/components`, `src/lib`, `src/hooks`).
The API follows a strict layered architecture — see @docs/api-architecture.md:
routes (`src/app/api/**/route.ts`) are thin entry points only; business logic in
`src/services/`; all database access in `src/repositories/`; Zod validation in
`src/validators/`. `prisma/` and `migrations/` stay at the repo root.
Tests (Vitest) live in a `__tests__/` folder beside the module under test
(e.g. `src/lib/__tests__/shuffle.test.ts`) — not as sibling `.test.ts` files.
Code comments: only where they carry a non-obvious constraint or "why".
Never narrate what the next line does — no filler comments.

# Design

All UI work must follow the Citizen Café design bible — see @docs/design-bible.md.
It defines the brand tokens (yellow `#F9E24C`, charcoal `#373230`, warm off-white
surfaces), the dual-type system (Fedra for headlines/voice, Assistant for UI/body),
the reusable module families, and hard guardrails (no pure-white backgrounds, no
sans-only headlines, yellow as emphasis not wallpaper). Check new UI against its
acceptance criteria (§17) before considering it done.
