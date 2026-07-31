# Hebrew ↔ English Flashcards App — Design Spec

Date: 2026-07-31
Status: approved by Oren (brainstorming session)
Source requirements: `docs/assignment.md` · Design language: `docs/design-bible.md`

## Overview

A public, no-auth web app where users study Hebrew vocabulary with flashcards.
The user picks **Tier → Level → (Type)**, gets a deck of ~10 cards, sees the
Hebrew word, flips to reveal the English, and moves through the deck with
**Next** and **Shuffle**. Built end-to-end (schema → seed → API → UI) on
Next.js 16 App Router + Tailwind 4 + Neon Postgres + Prisma Next, deployed to
Vercel. Scope: the assignment brief plus focused polish — no extra features.

## Naming

The app (package name, GitHub repo, Vercel project) is **`flashcards-app`** —
the name used in the assignment's submission placeholders. `package.json` is
already renamed. The local folder rename (`citizen_cafe` → `flashcards-app`)
is blocked while this session holds the directory; do it after closing the
session/IDE — it has no effect on git history or the submission.

## Data model (Prisma Next contract)

Chosen approach: **Tier → Level → Pack → Card**. Every level owns one or more
content packs; a "type" in the brief is simply a pack, and levels without types
have exactly one pack. Every card belongs to exactly one leaf — no nullable
foreign keys, no dual card kinds.

```prisma
model Tier {
  id        Int     @id @default(autoincrement())
  name      String  @unique            // Foundation / Flow / Freedom
  sortOrder Int
  levels    Level[]
}

model Level {
  id        Int     @id @default(autoincrement())
  name      String                     // Red, Orange, ... Purple
  color     String                     // hex used by the UI accent
  sortOrder Int
  tierId    Int
  tier      Tier    @relation(...)
  packs     Pack[]
  @@unique([tierId, name])
}

model Pack {
  id        Int     @id @default(autoincrement())
  name      String?                    // null = single pack; else "Pack 1"...
  sortOrder Int
  levelId   Int
  level     Level   @relation(...)
  cards     Card[]
  @@unique([levelId, sortOrder])
}

model Card {
  id      Int    @id @default(autoincrement())
  hebrew  String                       // with niqqud
  english String
  packId  Int
  pack    Pack   @relation(...)
  @@index([packId])
}
```

UI rule derived from data, not hardcoded: `level.packs.length > 1` ⇒ show the
Type dropdown. Totals: 3 tiers, 12 levels, 23 packs (Dark Green ×4,
Turquoise ×4, Indigo ×6, all others ×1), ~230 cards.

**Considered and rejected — JSON translations field.** A
`translations: { he, en }` JSON column was considered for future-language
flexibility and rejected: JSON loses DB-level integrity (no NOT NULL per
language, key typos surface only at runtime), weakens Prisma typing, and the
card's two sides are asymmetric roles (prompt vs. answer), not generic i18n
content. If more languages were ever needed, the right move is a normalized
`CardTranslation(cardId, lang, text)` table — same flexibility, full
integrity. This reasoning goes in the README trade-offs section.

## Seed

- `seed/data.ts` — vocabulary in the brief's suggested shape
  (`{ level, type, pairs: [{ hebrew, english }] }`), ~10 pairs per leaf,
  Hebrew with niqqud, difficulty plausible per level. Generated offline by AI
  (exactly the workflow the brief prescribes); no LLM calls in the app.
- `seed/index.ts` — idempotent script (delete-all then insert in FK order)
  using the Prisma Next client. Run via `pnpm db:seed`.
- Taxonomy structure (tier/level/color/pack counts) lives in the seed as data,
  so the DB is the single source of truth at runtime.

## API

Per `docs/api-architecture.md` (thin routes → services → repositories, Zod in
validators):

| Endpoint | Returns |
|---|---|
| `GET /api/taxonomy` | Full tree: tiers → levels (name, color) → packs (id, name, card count). Powers all three dropdowns in one call. |
| `GET /api/packs/[id]/cards` | The cards of one pack. `id` validated with Zod; 404 for unknown pack. |

Data-flow decision: the home page (Server Component) calls the taxonomy
**service directly** (no HTTP round-trip to ourselves); the client fetches
cards through the API route when a leaf is selected. Both routes exist and
work — the API is the public contract, the RSC shortcut is a documented
optimization.

## UI / UX

Single screen (`/`), styled from the Design Bible — inspiration, not
pixel-perfect:

- **Surfaces:** warm off-white `#F2F1EC` page, white cards with thin
  `#D2CEC6` borders, charcoal `#373230` text, yellow `#F9E24C` strictly as
  accent (primary CTA, marker highlights, progress).
- **Type:** Assistant (Google Fonts, the brand's real UI font, Hebrew
  support) for UI/body; **Frank Ruhl Libre** as the serif display substitute
  for the commercial Fedra (documented trade-off in README).
- **Layout:** slim header (wordmark left) → large serif headline with a
  yellow marker word → selector row (Tier / Level / conditional Type — styled
  shadcn Selects) → flashcard stage → footer strip.
- **Flashcard:** large card; Hebrew word big, `dir="rtl"`, with niqqud.
  Click/tap or Space flips with a restrained 3D flip (~400 ms,
  `prefers-reduced-motion` respected). English side carries a subtle yellow
  accent. Controls: **Next** (yellow, dark text), **Shuffle** (secondary,
  reshuffles + resets position), progress counter `3 / 10`. Arrow key = Next.
- **States:** empty (invite to pick a level), loading skeleton, styled error.
  Nothing browser-default.
- Card order is served stable; Shuffle randomizes client-side.

## Testing

Vitest (+ jsdom + React Testing Library), small and focused — proof of
testing culture within the time budget:

1. **Seed data validation** — 23 leaves, expected pack counts per level,
   ~10 pairs each, `hebrew` contains Hebrew characters, `english` non-empty.
2. **Service unit tests** — taxonomy service returns the dropdown-ready tree;
   cards service passes through repository results (repositories mocked).
3. **Component test** — flashcard viewer: starts on Hebrew, flip reveals
   English, Next advances + resets flip, Shuffle keeps the same card set.

`pnpm test` in CI-less mode; run before every commit that touches covered code.

## Documentation

- **README.md** (English, submission-facing): what/why, setup + env, schema
  rationale (why Pack), API shape, key decisions, honest trade-offs, "with
  more time" list, AI-usage notes.
- Inline JSDoc on services/repositories where intent isn't obvious.
- Existing `docs/` (assignment, design bible, API architecture, this spec)
  ships in the repo — it documents the AI-assisted process, which the brief
  explicitly encourages.
- During implementation, consult `node_modules/next/dist/docs/` before
  writing Next.js code (repo rule — this Next version has breaking changes).

## Git plan (graded criterion)

Public GitHub repo `flashcards-app`. Meaningful commits, roughly:

1. `chore: project scaffold (Next 16, Tailwind 4, shadcn, Prisma Next, docs)`
2. `feat: taxonomy schema (Tier → Level → Pack → Card) + migration`
3. `feat: vocabulary seed — 23 packs, ~230 cards`
4. `feat: taxonomy + cards API (validators, services, repositories)`
5. `test: seed validation + service/component tests`
6. `feat: flashcard screen (selectors, viewer, flip)`
7. `style: design-bible polish + motion`
8. `docs: README`

## Deployment

Push to GitHub → import in Vercel dashboard (Hobby) → set `DATABASE_URL`
(existing disposable Neon) → verify live URL. Smoke-test the deployed app
(dropdown flow + flip) before submitting. Submission also includes `.env`
contents per the brief.

## Out of scope (README "with more time")

Progress tracking, spaced repetition, Hebrew→English direction toggle, audio,
E2E tests, saved decks, admin editing. Listed as future work, not built.
