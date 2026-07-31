# Technical Assignment — Hebrew ↔ English Flashcards App

> Distilled from the official Citizen Café assignment brief (PDF). This is the
> source of truth for scope. When in doubt, do the simple thing well.

## Goal

A public web app where users study Hebrew vocabulary with flashcards. Users pick
a **tier → level → (type)** combination and flip cards between the Hebrew prompt
and the English answer. Built end-to-end: schema, API, UI. **~4 hours soft
target — quality over speed.**

## Tech stack

| Requirement | Detail |
|---|---|
| Next.js App Router | latest stable — **required** |
| Tailwind CSS | plain Tailwind only — **required** |
| PostgreSQL | Neon free tier — **required** |
| Vercel | Hobby plan deployment — **required** |
| Prisma | strongly recommended, optional |
| UI libraries | Radix, shadcn, etc. — all fine |

## Vocabulary taxonomy

Three tiers → colour-coded levels → some levels have **types** (content packs at
the same mastery level, different content).

| Tier | Levels | Types |
|---|---|---|
| Foundation — core vocabulary | Red, Orange, Pink, Yellow | none |
| Flow — conversational fluency | Light Blue, Blue, Lime, Green | none |
| Freedom — native-level mastery | Dark Green, Turquoise, Indigo, Purple | Dark Green ×4, Turquoise ×4, Indigo ×6, Purple none |

**Leaf nodes** (a level, or a level + type): 4 + 4 + 4 + 4 + 6 + 1 = **23**.
Each leaf gets ~10 Hebrew↔English pairs (~230 total).

## Vocabulary generation

- Generated offline with an AI assistant, pasted into a seed file, seeded into Neon.
- **No live LLM calls inside the app.**
- Pairs just need to be plausible for the level — energy goes into the code.
- Example seed shape: `{ level: "Red", type: null, pairs: [{ hebrew, english }, ...] }`

## Frontend requirements

1. **Tier dropdown** — selecting a tier filters the Level dropdown to that tier's levels.
2. **Level dropdown** — either shows cards immediately (no types), or reveals a
   **Type dropdown** for Dark Green / Turquoise / Indigo.
3. **Flashcard viewer** — shows the Hebrew word; tap/click reveals the English.
   Controls: **Next** and **Shuffle**.
4. **No auth** — public-facing, no login.

## Design guidance

Use the Citizen Café Design Bible (`docs/design-bible.md`) — colour system,
typography, spacing, brand personality — as **inspiration for informed
decisions, not a pixel-perfect spec**.

> "Simple and effective beats elaborate and messy. One well-considered screen is
> worth more than ten cluttered ones."

## What to submit

- Public GitHub repo (public before submitting)
- Live Vercel deployment URL
- `.env` contents (disposable Neon DB — credentials discarded after review)
- README in the repo: key decisions, schema rationale, trade-offs, what you'd do with more time

## Evaluation criteria

- **Code quality** — naming, modularity, readability
- **Data model** — schema handles the full taxonomy cleanly
- **Git hygiene** — meaningful commits, sensible history
- **UX care** — does it feel good? is the flip satisfying?
- **README** — clear decisions, honest trade-offs
- **AI usage** — using AI tools well is encouraged

Submission is final.
