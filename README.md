# Hebrew ↔ English Flashcards

A technical assignment for Citizen Café: a public, no-auth web app for
studying Hebrew vocabulary with flashcards. Pick a Tier, a Level, and (where
the curriculum has one) a Type, then flip through a deck of ~10 Hebrew↔English
cards with **Next** and **Shuffle**.

**Live demo:** https://flashcards-app-indol.vercel.app

**Stack:** Next.js 16 (App Router) · Tailwind CSS 4 · Prisma Next ·
Neon Postgres · shadcn/base-ui · Vitest · deployed on Vercel (Hobby).

## Running locally

```bash
pnpm install

# .env
DATABASE_URL="postgresql://..."   # Neon connection string

pnpm prisma-next migrate   # applies the two committed migrations (baseline + init_taxonomy)
pnpm db:seed                # wipes and re-inserts the taxonomy + ~230 cards (idempotent)
pnpm dev                    # http://localhost:3000
pnpm test                   # Vitest: seed data, services, viewer component
```

`pnpm prisma-next migrate` reads `DATABASE_URL` from `.env` via the project's
`prisma-next.config.ts` — no extra flags needed once `.env` is in place.

## Schema rationale

The taxonomy is **Tier → Level → Pack → Card**:

```prisma
model Tier  { id, name, sortOrder, ... }
model Level { id, name, color, sortOrder, tierId → Tier }
model Pack  { id, name (nullable), sortOrder, levelId → Level }
model Card  { id, hebrew, english, packId → Pack }
```

A "type" in the brief (Dark Green ×4, Turquoise ×4, Indigo ×6) is just
**another pack under the same level** — not a different kind of thing. Every
level owns one or more packs; levels without types get exactly one pack with
`name: null`. Every card belongs to exactly one pack, so there's a single
foreign key on `Card`, no nullable "type" column, and no separate "typed
level" vs "plain level" model. The Type dropdown itself is derived from data,
not hardcoded: the UI shows it only when `level.packs.length > 1`. This keeps
the 23-leaf taxonomy (4 + 4 + 4 + 4 + 6 + 1) expressible as plain rows instead
of special-cased branches in the schema or the code.

**Considered and rejected: a `translations` JSON column.** An earlier option
was collapsing `hebrew`/`english` into a single `translations: { he, en }`
JSON field on `Card`, for hypothetical future languages. Rejected because:

- JSON loses database-level integrity — no `NOT NULL` per language, no way to
  guarantee both keys exist, and a typo'd key (`"hebrw"`) only fails at
  runtime, not at write time.
- It weakens Prisma's generated typing — the column becomes `any`/`unknown`
  shaped instead of two typed string fields.
- Hebrew and English aren't symmetric "just more languages" here — one is the
  prompt, the other is the answer. Collapsing them into a generic bag hides
  that asymmetry instead of modeling it.

If more languages were ever genuinely needed, the right normalized shape is a
`CardTranslation(cardId, lang, text)` table — one row per language, a real
foreign key back to `Card`, full DB integrity, and no schema change to add a
language. That's a bigger lift than this assignment calls for, so `Card`
keeps two plain columns and the alternative is recorded here rather than
built.

## Architecture

Routes → services → repositories → Prisma Next, per `docs/api-architecture.md`:

- `src/app/api/**/route.ts` — thin entry points: parse, validate (Zod), call
  a service, return JSON. No business logic, no direct DB access.
- `src/services/` — `taxonomyService`, `cardsService`. Own the mapping from
  repository shapes to response DTOs.
- `src/repositories/` — `taxonomyRepository`, `cardsRepository`. Only place
  in the app that imports the Prisma Next client (`@/lib/db`).
- `src/validators/` — Zod schemas at the API boundary (e.g. `packIdSchema`).

**Two endpoints:**

| Endpoint | Returns |
|---|---|
| `GET /api/taxonomy` | Full tree: tiers → levels (name, color) → packs (id, name). Powers all three dropdowns from one call. |
| `GET /api/packs/[id]/cards` | The cards of one pack; 400 on a malformed id, 404 on an unknown one. |

**RSC/client boundary.** `src/app/page.tsx` is a Server Component that calls
`taxonomyService.getTaxonomy()` directly — no self-HTTP round-trip to fetch
data the server process already has in-process. The interactive part of the
screen (`FlashcardsScreen`, a Client Component) owns the selection state and
fetches a pack's cards from `GET /api/packs/[id]/cards` when the user
resolves a leaf. Both the direct-service path and the API route exist and are
exercised: the API is the public contract (and what the client actually
calls), the RSC shortcut is a documented optimization for the page's own
initial load, not a shortcut that bypasses the layering — the RSC still only
talks to the service layer, never to a repository.

**Prisma Next realities that shaped the repository layer.** This project
pins `@prisma-next/postgres@0.16`, which has two behaviors that don't match
classic Prisma intuition:

- Accessors are namespace-qualified: `db.orm.public.Tier`, not `db.orm.Tier`.
  The flat form is `undefined` at runtime on this version.
- This version doesn't expose inverse relations to `.include()` from the
  parent side — only the owning-side FK (`Level.tier`, `Pack.level`) is in
  the contract, with no derived `Tier.levels` / `Level.packs` to eager-load.

`taxonomyRepository.findTree()` therefore runs three flat, independently
ordered queries (`Tier`, `Level`, `Pack`) and nests them in memory with
`.filter()` by foreign key, rather than one nested `.include()` query. It's
three round-trips instead of one, but the tables are tiny (3 / 12 / 23 rows)
and it's the correct API surface for this Prisma Next version, not a
workaround.

## Design decisions

- **Tokens from the design bible** (`docs/design-bible.md`), not the live
  site: a warm off-white `#F2F1EC` page field (white reserved for raised
  surfaces like cards, per the bible's "clean fields" allowance), charcoal
  `#373230` text, brand yellow `#F9E24C` used strictly as an accent — primary
  CTA, the headline's marker highlight, level-color dots — never as
  background wallpaper.
- **Two-typeface system**: **Assistant** (Google Fonts) for UI and body text
  — it's the brand's actual UI typeface and has first-class Hebrew glyph
  support, which the flashcards need directly for `dir="rtl"` Hebrew prompts.
  **Frank Ruhl Libre** stands in for the bible's specified **Fedra** on
  headlines and card faces — Fedra is a commercial font Citizen Café licenses
  and this project has no license for it; Frank Ruhl Libre is an
  openly-licensed serif with a comparable editorial, culturally-Hebrew
  register, used consistently instead.
- **Live-site research informed copy, not color.** Studying the live Citizen
  Café site surfaced real copy and structure (tier taglines, the 1–12
  level numbering used across tiers, the "yalla" voice) that the assignment
  brief doesn't specify — those are used verbatim/adapted where they don't
  conflict with anything. Where the live site's *visual* choices disagree
  with the design bible (the live site uses dark/navy buttons and a
  white/cream background; the bible mandates yellow CTAs and warm off-white),
  the bible wins, per the assignment's own instruction that the bible governs
  design.
- **Flip motion.** The card is a real 3D `rotateY` flip (~400–500ms) on
  click/tap or Space, respecting `prefers-reduced-motion` (transitions are
  disabled outright rather than just shortened). Shuffle plays a separate,
  smaller riffle flourish (a ghost card peeks out and retreats, ~400ms total)
  also gated on the same media query.
- **The answer-leak fix.** Early on, clicking **Next** while a card was
  face-up would carry the flip transition into the *next* card's rotation,
  briefly showing its English answer mid-turn before snapping back to
  Hebrew — the flip animation doesn't know "which card" it's showing, so
  animating through 180° on a state change leaks whatever is behind it.
  Fixed by detecting "advancing from a flipped card" and, only in that case,
  applying the position/flip-reset with `transition-none` for one frame
  (an instant snap, re-armed on the next animation frame) instead of letting
  the 500ms flip transition run. Flipping by hand still gets the full
  animation; only the leak path is short-circuited. Covered by a regression
  test (`flashcard-viewer.test.tsx`, "Next from a flipped card... no answer
  leak").
- **No `useMemo`, deliberately.** Every derived value in the flashcards screen
  (resolved tier/level, whether to show the Type dropdown, the card at the
  current shuffled position) is recomputed on render instead of memoized.
  The data scale is fixed and tiny — 3 tiers, 12 levels, 23 packs, ~10 cards
  per deck — so there's nothing here expensive enough to justify the
  bookkeeping cost of memoization; a `.filter()` over 12 rows is not a
  hotspot. Deck resets on leaf change use React's `key={resolvedPackId}`
  remount instead of a stored "previous pack" comparison, which also avoids
  the classic "reset state in a `useEffect`" anti-pattern. The React
  Compiler's ESLint rule (`no setState in an effect that only mirrors a prop
  update`) enforces this project-wide rather than leaving it to convention.

## Testing

Vitest (+ jsdom + Testing Library), scoped to prove testing discipline within
the assignment's time budget, not to chase coverage:

- **Seed data integrity** (`seed/__tests__/data.test.ts`) — every one of the
  23 taxonomy leaves has exactly one vocabulary entry, each has 8–12 pairs,
  every Hebrew string matches the Hebrew Unicode script *and* carries niqqud
  (vowel points), no duplicate Hebrew words within a pack.
- **Service unit tests** (`src/services/__tests__/`) — `taxonomyService` maps
  a mocked repository tree to the dropdown-ready DTO shape; `cardsService`
  returns `null` for an unknown pack without querying cards, and passes
  through repository results otherwise. Repositories are mocked in both.
- **Component test** (`src/components/flashcards/__tests__/`) — the
  flashcard viewer starts face-down, flips to reveal English on click, Next
  advances and resets the flip (and wraps at the end), Shuffle keeps the same
  card set, and the answer-leak regression above.

Deliberately **not** covered: end-to-end browser tests (no Playwright run in
CI here), and repository-level tests against a real database — the
repositories are thin enough that mocking them at the service boundary
covers the logic that actually branches.

## Honest trade-offs

- **No `cardCount` on the taxonomy DTO.** The Type dropdown only needs to
  know "is there more than one pack," which `packs.length > 1` already
  answers client-side; a per-pack card count isn't used anywhere in the UI,
  so it wasn't added to the response (YAGNI) even though the repository
  layer could produce it cheaply.
- **The seed is destructive-and-idempotent, not incremental.** `pnpm db:seed`
  deletes all cards/packs/levels/tiers and reinserts them from
  `seed/data.ts` + `seed/taxonomy.ts` every run. That's the right trade for a
  small, fully-generated demo dataset with no user-created data to preserve —
  it would be the wrong pattern for a production seed script sharing a
  database with real writes.
- **No pagination anywhere.** Decks are ~8–12 cards by the taxonomy's own
  design; the taxonomy tree itself is 3/12/23 rows. Neither will grow within
  this app's scope, so paginating either would be complexity with no
  corresponding problem.
- **No progress persistence.** Shuffle/Next state lives in component state
  and resets on refresh or leaf change. There's no auth and no requirement
  to remember anything across visits, so nothing is persisted.

## With more time

- Spaced repetition / "I knew this" tracking, which would need real
  persistence (and, honestly, auth) that's explicitly out of scope here.
- A direction toggle (English→Hebrew prompts, not just Hebrew→English).
- Audio pronunciation per card.
- Playwright E2E coverage of the full selector → flip → next → shuffle flow.
- The `CardTranslation(cardId, lang, text)` normalization described above, if
  a third language were ever a real requirement rather than a hypothetical.

## AI usage

AI tools were used where the brief encourages them. The vocabulary
(~230 Hebrew↔English pairs across 23 packs) was generated offline with an AI
assistant per the brief's prescribed workflow, with niqqud, then spot-checked
— several off glosses and niqqud slips were caught and fixed across review
passes — and its structure (leaf coverage, pair counts, niqqud
presence, no duplicates) is enforced by automated tests rather than trusted
on inspection alone. AI assisted development elsewhere too; every design and
architecture decision in this document was made deliberately and is owned by
the author.
