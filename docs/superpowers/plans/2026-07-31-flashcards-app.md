# Hebrew ↔ English Flashcards App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Citizen Café flashcards assignment end-to-end — schema, seed, API, UI, tests, README — per the approved spec (`docs/superpowers/specs/2026-07-31-flashcards-design.md`).

**Architecture:** Layered Next.js 16 App Router app: Prisma Next contract (Tier → Level → Pack → Card) on Neon Postgres; thin route handlers → services → repositories with Zod validation; a single-screen client UI (selector dropdowns + flashcard viewer) styled from the Citizen Café design bible.

**Tech Stack:** Next.js 16.2.12 (App Router), React 19, Tailwind CSS 4, shadcn (pre-vendored in `src/components/ui/`), Prisma Next `@prisma-next/postgres` 0.16, Zod 4, Vitest + Testing Library, Vercel.

## Global Constraints

- Package manager is **pnpm**; Node **>= 24** (`package.json` engines). `package.json` `"type": "module"`.
- App name everywhere user-visible: **flashcards-app** (repo/Vercel) / "Hebrew Flashcards · Citizen Café" (page title).
- **No auth. No live LLM calls in the app.** Vocabulary is static seed data.
- Layered architecture is mandatory (`docs/api-architecture.md`): `route.ts` files contain **zero logic**; business logic in `src/services/`; all DB access in `src/repositories/`; Zod schemas in `src/validators/`. App code imports the db client only via `@/lib/db`.
- Prisma Next, not classic Prisma: edit `prisma/contract.prisma`, then `pnpm prisma-next contract emit`; **never** edit `prisma/contract.json` / `contract.d.ts` / `migrations/**/ops.json` by hand. Relations are declared on the owning side only; back-references are derived (lowercase plural of child model: `Tier` → `.levels`, `Level` → `.packs`, `Pack` → `.cards`).
- This Next.js has breaking changes vs. training data — consult `node_modules/next/dist/docs/` when unsure. Known: route-handler `params` is a **Promise** (`await ctx.params`); `RouteContext<'/path/[param]'>` is a global type helper.
- Brand tokens (design bible): background `#F2F1EC`, charcoal `#373230`, yellow `#F9E24C` (accent/CTA only, charcoal text on yellow), border `#D2CEC6`, muted text `#716C66`. Fonts: Assistant (UI/body), Frank Ruhl Libre (serif display — Fedra substitute). No pure-white page background; nothing browser-default.
- **Git rules (hard):** never run `git add`/`git commit` without first showing the user the exact commit message + a summary of what will be staged and receiving explicit approval. No AI attribution (no `Co-Authored-By`) in commit messages. Read-only git commands are fine.
- `.env` (already present, gitignored) holds `DATABASE_URL` for the disposable Neon DB; the same DB serves dev and the Vercel deployment.
- After every code task: `pnpm test` green before the commit step.
- **Test layout:** every test lives in a `__tests__/` folder beside the module it tests (e.g. `src/lib/__tests__/shuffle.test.ts`, `seed/__tests__/data.test.ts`) — never colocated as a sibling `.test.ts` file.

## File Structure

```text
seed/
  taxonomy.ts          # tier/level/color/pack-count definitions (source of truth for structure)
  data.ts              # 23 vocabulary entries, brief-shaped { level, type, pairs }
  __tests__/data.test.ts  # validates data covers the taxonomy exactly
  index.ts             # idempotent seed script (pnpm db:seed)
prisma/contract.prisma # Tier / Level / Pack / Card models
src/
  lib/shuffle.ts           # Fisher-Yates (+ test)
  types/flashcards.ts      # TaxonomyDto, TierDto, LevelDto, PackDto, CardDto
  validators/pack-id.validator.ts
  repositories/taxonomy.repository.ts
  repositories/cards.repository.ts
  services/taxonomy.service.ts   (+ test)
  services/cards.service.ts      (+ test)
  app/api/taxonomy/route.ts
  app/api/packs/[id]/cards/route.ts
  components/flashcards/
    flashcards-screen.tsx  # client: selection state + cards fetch
    selector-row.tsx       # Tier / Level / Type selects
    flashcard-viewer.tsx   # flip / next / shuffle / progress (+ test)
  app/page.tsx             # RSC: taxonomyService → <FlashcardsScreen>
  app/layout.tsx           # fonts, metadata, header
  app/globals.css          # brand token overrides
vitest.config.ts
README.md
```

---

### Task 1: Vitest tooling + shuffle utility

**Files:**
- Create: `vitest.config.ts`, `src/lib/shuffle.ts`, `src/lib/__tests__/shuffle.test.ts`
- Modify: `package.json` (devDeps, scripts)

**Interfaces:**
- Consumes: nothing.
- Produces: `shuffle<T>(items: readonly T[]): T[]` (pure, returns a new array). Test commands `pnpm test` / `pnpm test:watch` for all later tasks.

- [ ] **Step 1: Install test dependencies**

Run: `pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event`

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  test: {
    environment: 'node', // component tests opt into jsdom via a file docblock
  },
});
```

Add to `package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 3: Write the failing test** — `src/lib/__tests__/shuffle.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { shuffle } from './shuffle';

describe('shuffle', () => {
  it('returns a new array with the same members', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).not.toBe(input);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]); // input not mutated
  });

  it('handles empty and single-element arrays', () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle(['x'])).toEqual(['x']);
  });

  it('produces a different order eventually (sanity, not determinism)', () => {
    const input = Array.from({ length: 20 }, (_, i) => i);
    const changed = Array.from({ length: 10 }, () => shuffle(input)).some(
      (r) => r.some((v, i) => v !== input[i]),
    );
    expect(changed).toBe(true);
  });
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `pnpm test`
Expected: FAIL — cannot resolve `./shuffle`.

- [ ] **Step 5: Implement** — `src/lib/shuffle.ts`

```ts
/** Fisher-Yates shuffle. Pure — returns a new array. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `pnpm test` — Expected: PASS (3 tests).

- [ ] **Step 7: Commit (user approval required first)**

Present to the user for approval, then run:

```bash
git add vitest.config.ts src/lib/shuffle.ts src/lib/__tests__/shuffle.test.ts package.json pnpm-lock.yaml
git commit -m "chore: set up Vitest with a first unit test (shuffle helper)"
```

---

### Task 2: Taxonomy definitions + vocabulary seed data

**Files:**
- Create: `seed/taxonomy.ts`, `seed/data.ts`, `seed/__tests__/data.test.ts`
- Modify: `tsconfig.json` (add `"allowImportingTsExtensions": true` to compilerOptions — Node 24 runs `.ts` files natively but requires explicit `.ts` extensions on relative imports; this flag keeps `tsc`/Next happy since the project is `noEmit`)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `TAXONOMY: TierDef[]` where `TierDef = { name: string; levels: LevelDef[] }`, `LevelDef = { name: string; color: string; packCount: number }`
  - `VOCABULARY: VocabEntry[]` where `VocabEntry = { level: string; type: number | null; pairs: { hebrew: string; english: string }[] }` (`type` is 1-based; `null` for single-pack levels)

- [ ] **Step 1: Create `seed/taxonomy.ts`** (exact structure and colors)

```ts
export interface LevelDef {
  name: string;
  color: string;
  packCount: number;
}

export interface TierDef {
  name: string;
  levels: LevelDef[];
}

// Source: assignment brief. Level order within a tier is progression order.
export const TAXONOMY: TierDef[] = [
  {
    name: 'Foundation',
    levels: [
      { name: 'Red', color: '#D6493B', packCount: 1 },
      { name: 'Orange', color: '#E8853D', packCount: 1 },
      { name: 'Pink', color: '#E17BA4', packCount: 1 },
      { name: 'Yellow', color: '#F9E24C', packCount: 1 },
    ],
  },
  {
    name: 'Flow',
    levels: [
      { name: 'Light Blue', color: '#8FC7E8', packCount: 1 },
      { name: 'Blue', color: '#3E7BC4', packCount: 1 },
      { name: 'Lime', color: '#B5D643', packCount: 1 },
      { name: 'Green', color: '#4E9E56', packCount: 1 },
    ],
  },
  {
    name: 'Freedom',
    levels: [
      { name: 'Dark Green', color: '#2F6B47', packCount: 4 },
      { name: 'Turquoise', color: '#3FB5AE', packCount: 4 },
      { name: 'Indigo', color: '#4B4E9E', packCount: 6 },
      { name: 'Purple', color: '#8455A5', packCount: 1 },
    ],
  },
];
```

- [ ] **Step 2: Write the failing test** — `seed/__tests__/data.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { VOCABULARY } from './data.ts';
import { TAXONOMY } from './taxonomy.ts';

const HEBREW = /\p{Script=Hebrew}/u;

/** Every leaf the taxonomy implies: level name + 1-based type (null when single pack). */
function expectedLeaves(): Array<{ level: string; type: number | null }> {
  return TAXONOMY.flatMap((tier) =>
    tier.levels.flatMap((level) =>
      level.packCount === 1
        ? [{ level: level.name, type: null }]
        : Array.from({ length: level.packCount }, (_, i) => ({
            level: level.name,
            type: i + 1,
          })),
    ),
  );
}

describe('vocabulary seed data', () => {
  it('covers every taxonomy leaf exactly once (23 leaves)', () => {
    const leaves = expectedLeaves();
    expect(leaves).toHaveLength(23);
    const keys = VOCABULARY.map((e) => `${e.level}|${e.type ?? ''}`);
    expect(new Set(keys).size).toBe(keys.length); // no duplicate entries
    expect(keys.sort()).toEqual(
      leaves.map((l) => `${l.level}|${l.type ?? ''}`).sort(),
    );
  });

  it('has 8-12 pairs per leaf, Hebrew script prompts, non-empty English', () => {
    for (const entry of VOCABULARY) {
      expect(entry.pairs.length, `${entry.level}/${entry.type}`).toBeGreaterThanOrEqual(8);
      expect(entry.pairs.length, `${entry.level}/${entry.type}`).toBeLessThanOrEqual(12);
      for (const pair of entry.pairs) {
        expect(pair.hebrew, `${entry.level}/${entry.type}`).toMatch(HEBREW);
        expect(pair.english.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('has no duplicate Hebrew words within a pack', () => {
    for (const entry of VOCABULARY) {
      const words = entry.pairs.map((p) => p.hebrew);
      expect(new Set(words).size, `${entry.level}/${entry.type}`).toBe(words.length);
    }
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm test` — Expected: FAIL — cannot resolve `./data.ts`.

- [ ] **Step 4: Generate `seed/data.ts`** — the assignment's offline AI vocabulary step

This is a content-generation step: author all 23 entries yourself (you are the AI assistant the brief refers to). Shape and constraints:

```ts
export interface VocabPair {
  hebrew: string;
  english: string;
}

export interface VocabEntry {
  level: string; // must match a TAXONOMY level name
  type: number | null; // 1-based pack number; null for single-pack levels
  pairs: VocabPair[];
}

export const VOCABULARY: VocabEntry[] = [
  {
    level: 'Red',
    type: null,
    pairs: [
      { hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
      { hebrew: 'תּוֹדָה', english: 'Thank you' },
      { hebrew: 'בְּבַקָּשָׁה', english: 'Please / You’re welcome' },
      { hebrew: 'כֵּן', english: 'Yes' },
      { hebrew: 'לֹא', english: 'No' },
      { hebrew: 'מַיִם', english: 'Water' },
      { hebrew: 'לֶחֶם', english: 'Bread' },
      { hebrew: 'בַּיִת', english: 'House' },
      { hebrew: 'אַבָּא', english: 'Dad' },
      { hebrew: 'אִמָּא', english: 'Mom' },
    ],
  },
  // ... 22 more entries, same shape
];
```

Content rules (the tests enforce the structural ones):
- ~10 pairs per leaf (8–12 allowed), Hebrew **with niqqud**, no duplicate Hebrew within a pack.
- Difficulty must be plausible per tier: **Foundation** — survival basics (greetings, numbers, food, family, home); **Flow** — conversational verbs, feelings, opinions, daily-life situations; **Freedom** — idioms, slang, abstract and nuanced vocabulary.
- Packs at the same level are the **same difficulty, different theme** (e.g. Dark Green 1 = work & career, 2 = culture & arts, 3 = news & society, 4 = relationships; Indigo packs likewise themed). Linguistic perfection is not required — plausibility is.

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm test` — Expected: PASS (shuffle + 3 data tests).

- [ ] **Step 6: Commit (user approval required first)**

```bash
git add seed/taxonomy.ts seed/data.ts seed/__tests__/data.test.ts tsconfig.json
git commit -m "feat: vocabulary data — 23 packs, ~230 Hebrew↔English pairs"
```

---

### Task 3: Prisma Next contract + initial migration

**Files:**
- Modify: `prisma/contract.prisma`
- Generated (by CLI, committed as-is): `prisma/contract.json`, `prisma/contract.d.ts`, `migrations/app/<timestamp>_init_taxonomy/**`, `migrations/app/refs/**`

**Interfaces:**
- Consumes: nothing.
- Produces: DB tables `tier`, `level`, `pack`, `card`; typed ORM surface `db.orm.Tier / Level / Pack / Card` with derived back-references `.levels`, `.packs`, `.cards` used by Tasks 4-5.

- [ ] **Step 1: Write the models** — replace the contents of `prisma/contract.prisma`

```prisma
model Tier {
  id        Int    @id @default(autoincrement())
  name      String @unique
  sortOrder Int    @unique
}

model Level {
  id        Int    @id @default(autoincrement())
  name      String
  color     String
  sortOrder Int
  tierId    Int
  tier      Tier   @relation(fields: [tierId], references: [id], onDelete: Cascade)

  @@unique([tierId, name])
  @@unique([tierId, sortOrder])
  @@index([tierId])
}

model Pack {
  id        Int     @id @default(autoincrement())
  name      String? // null = the level's single content set; "Pack N" otherwise
  sortOrder Int
  levelId   Int
  level     Level   @relation(fields: [levelId], references: [id], onDelete: Cascade)

  @@unique([levelId, sortOrder])
  @@index([levelId])
}

model Card {
  id      Int    @id @default(autoincrement())
  hebrew  String
  english String
  packId  Int
  pack    Pack   @relation(fields: [packId], references: [id], onDelete: Cascade)

  @@index([packId])
}
```

Do **not** add `levels Level[]`-style back-reference fields — Prisma Next derives them.

- [ ] **Step 2: Emit the contract**

Run: `pnpm prisma-next contract emit`
Expected: success; `prisma/contract.json` + `prisma/contract.d.ts` regenerate. On `PN-CLI-4003`, read `meta.diagnostics`, fix the PSL, re-emit.

- [ ] **Step 3: Plan the migration**

Run: `pnpm prisma-next migration plan --name init_taxonomy`
Expected: **two** new bundles under `migrations/app/` (the graph is empty and the `db` ref points at the signed empty-contract hash, so the planner emits a baseline `null → empty` plus the delta `empty → current`). `pendingPlaceholders` must be `false` (purely additive DDL — no data transforms). Review with `pnpm prisma-next migration show`.

- [ ] **Step 4: Apply to Neon**

Run: `pnpm prisma-next migrate --db $env:DATABASE_URL` (PowerShell: `pnpm prisma-next migrate --db "$(Get-Content .env | Select-String 'DATABASE_URL' ...)"` is awkward — the config already wires `db.connection` from `.env` via dotenv, so plain `pnpm prisma-next migrate` works).
Expected: both bundles apply; marker advances. On failure, diagnose with `pnpm prisma-next db verify --json` — do not hand-edit generated files.

- [ ] **Step 5: Run tests (regression)**

Run: `pnpm test` — Expected: PASS (unchanged).

- [ ] **Step 6: Commit (user approval required first)**

```bash
git add prisma/ migrations/
git commit -m "feat: taxonomy schema — Tier → Level → Pack → Card + initial migration"
```

---

### Task 4: Seed script

**Files:**
- Create: `seed/index.ts`
- Modify: `package.json` (add script `"db:seed": "node seed/index.ts"`)

**Interfaces:**
- Consumes: `TAXONOMY`, `VOCABULARY` (Task 2); `db` from `prisma/db.ts` (existing); models (Task 3).
- Produces: a fully seeded database — 3 tiers, 12 levels, 23 packs, ~230 cards.

- [ ] **Step 1: Write `seed/index.ts`**

```ts
import { db } from '../prisma/db.ts';
import { VOCABULARY } from './data.ts';
import { TAXONOMY } from './taxonomy.ts';

/** Key for looking up a vocabulary entry by leaf. */
function leafKey(level: string, type: number | null): string {
  return `${level}|${type ?? ''}`;
}

async function main(): Promise<void> {
  const vocabByLeaf = new Map(
    VOCABULARY.map((entry) => [leafKey(entry.level, entry.type), entry.pairs]),
  );

  await db.transaction(async (tx) => {
    // Idempotent: wipe in FK order, then re-insert everything.
    await tx.execute(tx.sql.card.delete().build());
    await tx.execute(tx.sql.pack.delete().build());
    await tx.execute(tx.sql.level.delete().build());
    await tx.execute(tx.sql.tier.delete().build());

    for (const [tierIndex, tierDef] of TAXONOMY.entries()) {
      const tier = await tx.orm.Tier.create({
        name: tierDef.name,
        sortOrder: tierIndex + 1,
      });

      for (const [levelIndex, levelDef] of tierDef.levels.entries()) {
        const level = await tx.orm.Level.create({
          name: levelDef.name,
          color: levelDef.color,
          sortOrder: levelIndex + 1,
          tierId: tier.id,
        });

        for (let packNo = 1; packNo <= levelDef.packCount; packNo++) {
          const type = levelDef.packCount === 1 ? null : packNo;
          const pairs = vocabByLeaf.get(leafKey(levelDef.name, type));
          if (!pairs) {
            throw new Error(`No vocabulary for leaf ${levelDef.name}/${type}`);
          }

          const pack = await tx.orm.Pack.create({
            name: type === null ? null : `Pack ${packNo}`,
            sortOrder: packNo,
            levelId: level.id,
          });

          for (const pair of pairs) {
            await tx.orm.Card.create({
              hebrew: pair.hebrew,
              english: pair.english,
              packId: pack.id,
            });
          }
        }
      }
    }
  });

  const total = await db.orm.Card.aggregate((a) => ({ cards: a.count() }));
  console.log(`Seeded ${total.cards} cards.`);
}

await main();
await db.close(); // Postgres pool keeps the event loop alive otherwise
```

Notes: `create({...})` — auto-increment `id` is omitted. If the ORM rejects omitting it, check the emitted types in `prisma/contract.d.ts`; do not guess. `db.close()` is required or the script hangs.

- [ ] **Step 2: Run the seed**

Run: `pnpm db:seed`
Expected: prints `Seeded ~230 cards.` and exits. Run it **twice** to prove idempotency (same count, no unique-violation errors).

- [ ] **Step 3: Verify data shape in the DB**

Run: `pnpm prisma-next db schema` (read-only) — confirm the four tables exist. Optionally spot-check counts with a tiny inline script using `db.orm.Pack.aggregate`.

- [ ] **Step 4: Run tests (regression)**

Run: `pnpm test` — Expected: PASS.

- [ ] **Step 5: Commit (user approval required first)**

```bash
git add seed/index.ts package.json
git commit -m "feat: idempotent seed script (pnpm db:seed)"
```

---

### Task 5: Types, validator, repositories, services (+ unit tests)

**Files:**
- Create: `src/types/flashcards.ts`, `src/validators/pack-id.validator.ts`, `src/repositories/taxonomy.repository.ts`, `src/repositories/cards.repository.ts`, `src/services/taxonomy.service.ts`, `src/services/cards.service.ts`, `src/services/__tests__/taxonomy.service.test.ts`, `src/services/__tests__/cards.service.test.ts`
- Delete: `src/repositories/.gitkeep`, `src/services/.gitkeep`, `src/validators/.gitkeep`, `src/types/.gitkeep`

**Interfaces:**
- Consumes: `db` via `@/lib/db` (repositories only); models from Task 3.
- Produces (used by Tasks 6-7):
  - Types: `TaxonomyDto { tiers: TierDto[] }`, `TierDto { id: number; name: string; levels: LevelDto[] }`, `LevelDto { id: number; name: string; color: string; packs: PackDto[] }`, `PackDto { id: number; name: string | null }`, `CardDto { id: number; hebrew: string; english: string }`
  - `packIdSchema` — Zod schema coercing a route param string to a positive int
  - `taxonomyService.getTaxonomy(): Promise<TaxonomyDto>`
  - `cardsService.getCardsForPack(packId: number): Promise<CardDto[] | null>` (`null` = pack not found)

Note: `PackDto` deliberately has no `cardCount` (spec mentioned it; dropped as YAGNI — the UI derives progress from the fetched cards). Record this in the README trade-offs.

- [ ] **Step 1: Create `src/types/flashcards.ts`**

```ts
export interface PackDto {
  id: number;
  name: string | null;
}

export interface LevelDto {
  id: number;
  name: string;
  color: string;
  packs: PackDto[];
}

export interface TierDto {
  id: number;
  name: string;
  levels: LevelDto[];
}

export interface TaxonomyDto {
  tiers: TierDto[];
}

export interface CardDto {
  id: number;
  hebrew: string;
  english: string;
}
```

- [ ] **Step 2: Create `src/validators/pack-id.validator.ts`**

```ts
import { z } from 'zod';

/** Route params arrive as strings; coerce and require a positive integer. */
export const packIdSchema = z.coerce.number().int().positive();
```

- [ ] **Step 3: Write the failing service tests**

`src/services/__tests__/taxonomy.service.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { taxonomyService } from './taxonomy.service';
import { taxonomyRepository } from '@/repositories/taxonomy.repository';

vi.mock('@/repositories/taxonomy.repository', () => ({
  taxonomyRepository: { findTree: vi.fn() },
}));

describe('taxonomyService.getTaxonomy', () => {
  beforeEach(() => vi.clearAllMocks());

  it('maps the repository tree to the dropdown-ready DTO', async () => {
    vi.mocked(taxonomyRepository.findTree).mockResolvedValue([
      {
        id: 1,
        name: 'Freedom',
        sortOrder: 3,
        levels: [
          {
            id: 9,
            name: 'Dark Green',
            color: '#2F6B47',
            sortOrder: 1,
            tierId: 1,
            packs: [
              { id: 15, name: 'Pack 1', sortOrder: 1, levelId: 9 },
              { id: 16, name: 'Pack 2', sortOrder: 2, levelId: 9 },
            ],
          },
        ],
      },
    ] as never);

    const result = await taxonomyService.getTaxonomy();

    expect(result).toEqual({
      tiers: [
        {
          id: 1,
          name: 'Freedom',
          levels: [
            {
              id: 9,
              name: 'Dark Green',
              color: '#2F6B47',
              packs: [
                { id: 15, name: 'Pack 1' },
                { id: 16, name: 'Pack 2' },
              ],
            },
          ],
        },
      ],
    });
  });
});
```

`src/services/__tests__/cards.service.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cardsService } from './cards.service';
import { cardsRepository } from '@/repositories/cards.repository';

vi.mock('@/repositories/cards.repository', () => ({
  cardsRepository: { findPack: vi.fn(), findCardsByPack: vi.fn() },
}));

describe('cardsService.getCardsForPack', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns null when the pack does not exist', async () => {
    vi.mocked(cardsRepository.findPack).mockResolvedValue(null);
    expect(await cardsService.getCardsForPack(999)).toBeNull();
    expect(cardsRepository.findCardsByPack).not.toHaveBeenCalled();
  });

  it('returns the pack cards when the pack exists', async () => {
    vi.mocked(cardsRepository.findPack).mockResolvedValue({ id: 1 } as never);
    vi.mocked(cardsRepository.findCardsByPack).mockResolvedValue([
      { id: 7, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
    ]);
    expect(await cardsService.getCardsForPack(1)).toEqual([
      { id: 7, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
    ]);
  });
});
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `pnpm test` — Expected: FAIL — modules not found.

- [ ] **Step 5: Implement repositories**

`src/repositories/taxonomy.repository.ts`:

```ts
import { db } from '@/lib/db';

/** All DB access for the taxonomy tree. No business logic. */
export const taxonomyRepository = {
  /** Full tree, ordered for display: tiers → levels → packs. */
  findTree() {
    return db.orm.Tier
      .select('id', 'name', 'sortOrder')
      .orderBy((t) => t.sortOrder.asc())
      .include('levels', (level) =>
        level
          .select('id', 'name', 'color', 'sortOrder', 'tierId')
          .orderBy((l) => l.sortOrder.asc())
          .include('packs', (pack) =>
            pack
              .select('id', 'name', 'sortOrder', 'levelId')
              .orderBy((p) => p.sortOrder.asc()),
          ),
      )
      .all();
  },
};
```

`src/repositories/cards.repository.ts`:

```ts
import { db } from '@/lib/db';

/** All DB access for packs and cards. No business logic. */
export const cardsRepository = {
  findPack(id: number) {
    return db.orm.Pack.first({ id });
  },

  findCardsByPack(packId: number) {
    return db.orm.Card
      .select('id', 'hebrew', 'english')
      .where({ packId })
      .orderBy((c) => c.id.asc())
      .all();
  },
};
```

- [ ] **Step 6: Implement services**

`src/services/taxonomy.service.ts`:

```ts
import { taxonomyRepository } from '@/repositories/taxonomy.repository';
import type { TaxonomyDto } from '@/types/flashcards';

export const taxonomyService = {
  /** The full tier → level → pack tree, shaped for the selector UI. */
  async getTaxonomy(): Promise<TaxonomyDto> {
    const tiers = await taxonomyRepository.findTree();
    return {
      tiers: tiers.map((tier) => ({
        id: tier.id,
        name: tier.name,
        levels: tier.levels.map((level) => ({
          id: level.id,
          name: level.name,
          color: level.color,
          packs: level.packs.map((pack) => ({ id: pack.id, name: pack.name })),
        })),
      })),
    };
  },
};
```

`src/services/cards.service.ts`:

```ts
import { cardsRepository } from '@/repositories/cards.repository';
import type { CardDto } from '@/types/flashcards';

export const cardsService = {
  /** Cards of one pack in stable order; null when the pack doesn't exist. */
  async getCardsForPack(packId: number): Promise<CardDto[] | null> {
    const pack = await cardsRepository.findPack(packId);
    if (!pack) return null;
    return cardsRepository.findCardsByPack(packId);
  },
};
```

If TypeScript rejects `.include('levels', ...)` / derived back-reference names, check `prisma/contract.d.ts` for the actual relation names and adjust — do not cast to `any`.

- [ ] **Step 7: Run tests to verify they pass**

Run: `pnpm test` — Expected: PASS (all suites).

- [ ] **Step 8: Commit (user approval required first)**

```bash
git add src/types src/validators src/repositories src/services
git commit -m "feat: data access + service layer for taxonomy and cards"
```

---

### Task 6: API route handlers

**Files:**
- Create: `src/app/api/taxonomy/route.ts`, `src/app/api/packs/[id]/cards/route.ts`
- Delete: `src/app/api/.gitkeep`

**Interfaces:**
- Consumes: `taxonomyService.getTaxonomy()`, `cardsService.getCardsForPack(packId)`, `packIdSchema` (Task 5).
- Produces: `GET /api/taxonomy` → `TaxonomyDto` JSON; `GET /api/packs/[id]/cards` → `CardDto[]` JSON | `400 { error }` | `404 { error }`. Consumed by the client fetch in Task 7.

- [ ] **Step 1: Create `src/app/api/taxonomy/route.ts`**

```ts
import { taxonomyService } from '@/services/taxonomy.service';

export async function GET() {
  return Response.json(await taxonomyService.getTaxonomy());
}
```

- [ ] **Step 2: Create `src/app/api/packs/[id]/cards/route.ts`**

```ts
import { cardsService } from '@/services/cards.service';
import { packIdSchema } from '@/validators/pack-id.validator';

export async function GET(
  _request: Request,
  ctx: RouteContext<'/api/packs/[id]/cards'>,
) {
  const { id } = await ctx.params;

  const parsed = packIdSchema.safeParse(id);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid pack id' }, { status: 400 });
  }

  const cards = await cardsService.getCardsForPack(parsed.data);
  if (cards === null) {
    return Response.json({ error: 'Pack not found' }, { status: 404 });
  }

  return Response.json(cards);
}
```

(`RouteContext` is a Next 16 global type generated during `next dev`/`next build`; `params` is a Promise — both verified against `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`.)

- [ ] **Step 3: Verify manually against the seeded DB**

Run: `pnpm dev` (background), then:
- `curl http://localhost:3000/api/taxonomy` → 3 tiers, 12 levels, 23 packs total.
- Pick a pack id from that response: `curl http://localhost:3000/api/packs/<id>/cards` → ~10 cards.
- `curl -i http://localhost:3000/api/packs/999999/cards` → 404.
- `curl -i http://localhost:3000/api/packs/abc/cards` → 400.
Stop the dev server.

- [ ] **Step 4: Run tests (regression)**

Run: `pnpm test` — Expected: PASS.

- [ ] **Step 5: Commit (user approval required first)**

```bash
git add src/app/api
git commit -m "feat: REST API — GET /api/taxonomy, GET /api/packs/[id]/cards"
```

---

### Task 7: Flashcard UI — viewer (TDD), selectors, screen, page

**Files:**
- Create: `src/components/flashcards/flashcard-viewer.tsx`, `src/components/flashcards/__tests__/flashcard-viewer.test.tsx`, `src/components/flashcards/selector-row.tsx`, `src/components/flashcards/flashcards-screen.tsx`
- Modify: `src/app/page.tsx` (replace scaffold content)

**Interfaces:**
- Consumes: `TaxonomyDto`/`CardDto` types, `shuffle`, `/api/packs/[id]/cards`, shadcn `Select`/`Button` from `src/components/ui/`.
- Produces: `<FlashcardsScreen taxonomy={TaxonomyDto} />` (client), `<FlashcardViewer cards={CardDto[]} />` (client), `<SelectorRow taxonomy tierId levelId packId onTierChange onLevelChange onPackChange />`.

- [ ] **Step 1: Write the failing viewer test** — `src/components/flashcards/__tests__/flashcard-viewer.test.tsx`

The flip is CSS-3D, so tests assert state via attributes, not visual visibility: the card button exposes `data-flipped`, and the English face has `aria-hidden` when face-down.

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { FlashcardViewer } from './flashcard-viewer';

const cards = [
  { id: 1, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
  { id: 2, hebrew: 'תּוֹדָה', english: 'Thank you' },
];

afterEach(cleanup);

describe('FlashcardViewer', () => {
  it('starts face-down on the first card with progress 1 / 2', () => {
    render(<FlashcardViewer cards={cards} />);
    const card = screen.getByRole('button', { name: /flip card/i });
    expect(card.getAttribute('data-flipped')).toBe('false');
    expect(screen.getByText('1 / 2')).toBeTruthy();
  });

  it('flips on click to reveal the English side', async () => {
    render(<FlashcardViewer cards={cards} />);
    const card = screen.getByRole('button', { name: /flip card/i });
    await userEvent.click(card);
    expect(card.getAttribute('data-flipped')).toBe('true');
    expect(screen.getByText('Hello / Peace').closest('[aria-hidden]')?.getAttribute('aria-hidden')).toBe('false');
  });

  it('Next advances, resets the flip, and wraps around', async () => {
    render(<FlashcardViewer cards={cards} />);
    const card = screen.getByRole('button', { name: /flip card/i });
    await userEvent.click(card); // flip first card
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(card.getAttribute('data-flipped')).toBe('false');
    expect(screen.getByText('2 / 2')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByText('1 / 2')).toBeTruthy(); // wrapped
  });

  it('Shuffle keeps the same card set and resets to position 1', async () => {
    render(<FlashcardViewer cards={cards} />);
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await userEvent.click(screen.getByRole('button', { name: /shuffle/i }));
    expect(screen.getByText('1 / 2')).toBeTruthy();
    // Whatever the order, the visible Hebrew is one of ours:
    const visible = ['שָׁלוֹם', 'תּוֹדָה'].some((w) => screen.queryByText(w));
    expect(visible).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test` — Expected: FAIL — module not found.

- [ ] **Step 3: Implement `flashcard-viewer.tsx`**

```tsx
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { shuffle } from '@/lib/shuffle';
import type { CardDto } from '@/types/flashcards';

interface FlashcardViewerProps {
  cards: CardDto[];
}

export function FlashcardViewer({ cards }: FlashcardViewerProps) {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // New deck ⇒ stable order, first card, face-down.
  useEffect(() => {
    setOrder(cards.map((_, i) => i));
    setPosition(0);
    setFlipped(false);
  }, [cards]);

  const card = cards[order[position] ?? 0];
  if (!card) return null;

  const next = () => {
    setPosition((p) => (p + 1) % cards.length);
    setFlipped(false);
  };

  const reshuffle = () => {
    setOrder(shuffle(cards.map((_, i) => i)));
    setPosition(0);
    setFlipped(false);
  };

  // Keyboard: Space/Enter flips (native button behavior), ArrowRight advances.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPosition((p) => (p + 1) % cards.length);
        setFlipped(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cards.length]);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <button
        type="button"
        aria-label="Flip card"
        data-flipped={flipped}
        onClick={() => setFlipped((f) => !f)}
        className="group h-72 w-full max-w-xl [perspective:1200px]"
      >
        <div
          className={`relative h-full w-full rounded-lg transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${
            flipped ? '[transform:rotateY(180deg)]' : ''
          }`}
        >
          <div
            aria-hidden={flipped}
            className="absolute inset-0 flex items-center justify-center rounded-lg border border-border bg-card [backface-visibility:hidden]"
          >
            <span dir="rtl" lang="he" className="font-serif text-6xl text-foreground">
              {card.hebrew}
            </span>
          </div>
          <div
            aria-hidden={!flipped}
            className="absolute inset-0 flex items-center justify-center rounded-lg border border-border bg-card [backface-visibility:hidden] [transform:rotateY(180deg)]"
          >
            <span className="text-3xl text-foreground">{card.english}</span>
          </div>
        </div>
      </button>

      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={reshuffle}>
          Shuffle
        </Button>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {position + 1} / {cards.length}
        </span>
        <Button onClick={next}>Next</Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm test` — Expected: PASS. If a shadcn `Button` import breaks under jsdom, check `src/components/ui/button.tsx` for its actual export name.

- [ ] **Step 5: Implement `selector-row.tsx`**

```tsx
'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TaxonomyDto } from '@/types/flashcards';

interface SelectorRowProps {
  taxonomy: TaxonomyDto;
  tierId: number | null;
  levelId: number | null;
  packId: number | null;
  onTierChange: (tierId: number) => void;
  onLevelChange: (levelId: number) => void;
  onPackChange: (packId: number) => void;
}

export function SelectorRow({
  taxonomy,
  tierId,
  levelId,
  packId,
  onTierChange,
  onLevelChange,
  onPackChange,
}: SelectorRowProps) {
  const tier = taxonomy.tiers.find((t) => t.id === tierId) ?? null;
  const level = tier?.levels.find((l) => l.id === levelId) ?? null;
  const showPackSelect = (level?.packs.length ?? 0) > 1;

  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      <Select
        value={tierId?.toString() ?? ''}
        onValueChange={(value) => onTierChange(Number(value))}
      >
        <SelectTrigger className="w-44" aria-label="Tier">
          <SelectValue placeholder="Tier" />
        </SelectTrigger>
        <SelectContent>
          {taxonomy.tiers.map((t) => (
            <SelectItem key={t.id} value={t.id.toString()}>
              {t.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {tier && (
        <Select
          value={levelId?.toString() ?? ''}
          onValueChange={(value) => onLevelChange(Number(value))}
        >
          <SelectTrigger className="w-44" aria-label="Level">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            {tier.levels.map((l) => (
              <SelectItem key={l.id} value={l.id.toString()}>
                <span className="flex items-center gap-2">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: l.color }}
                  />
                  {l.name}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {showPackSelect && level && (
        <Select
          value={packId?.toString() ?? ''}
          onValueChange={(value) => onPackChange(Number(value))}
        >
          <SelectTrigger className="w-44" aria-label="Type">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            {level.packs.map((p) => (
              <SelectItem key={p.id} value={p.id.toString()}>
                {p.name ?? level.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
```

(shadcn `Select` API in this repo may differ from upstream — open `src/components/ui/select.tsx` and match its actual exports before wiring.)

- [ ] **Step 6: Implement `flashcards-screen.tsx`**

```tsx
'use client';

import { useEffect, useState } from 'react';
import { FlashcardViewer } from './flashcard-viewer';
import { SelectorRow } from './selector-row';
import { Skeleton } from '@/components/ui/skeleton';
import type { CardDto, TaxonomyDto } from '@/types/flashcards';

type FetchStatus = 'idle' | 'loading' | 'error' | 'ready';

interface FlashcardsScreenProps {
  taxonomy: TaxonomyDto;
}

export function FlashcardsScreen({ taxonomy }: FlashcardsScreenProps) {
  const [tierId, setTierId] = useState<number | null>(null);
  const [levelId, setLevelId] = useState<number | null>(null);
  const [packId, setPackId] = useState<number | null>(null);
  const [cards, setCards] = useState<CardDto[]>([]);
  const [status, setStatus] = useState<FetchStatus>('idle');

  const tier = taxonomy.tiers.find((t) => t.id === tierId) ?? null;
  const level = tier?.levels.find((l) => l.id === levelId) ?? null;
  const hasTypes = (level?.packs.length ?? 0) > 1;
  // Single-pack levels resolve immediately; typed levels wait for a pack choice.
  const resolvedPackId = level ? (hasTypes ? packId : level.packs[0]!.id) : null;

  useEffect(() => {
    if (resolvedPackId === null) {
      setCards([]);
      setStatus('idle');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    fetch(`/api/packs/${resolvedPackId}/cards`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CardDto[]>;
      })
      .then((data) => {
        if (cancelled) return;
        setCards(data);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [resolvedPackId]);

  return (
    <section className="flex w-full flex-col items-center gap-10">
      <SelectorRow
        taxonomy={taxonomy}
        tierId={tierId}
        levelId={levelId}
        packId={packId}
        onTierChange={(id) => {
          setTierId(id);
          setLevelId(null);
          setPackId(null);
        }}
        onLevelChange={(id) => {
          setLevelId(id);
          setPackId(null);
        }}
        onPackChange={setPackId}
      />

      {status === 'idle' && (
        <p className="text-muted-foreground">
          Pick a tier and level to start practicing.
        </p>
      )}
      {status === 'loading' && <Skeleton className="h-72 w-full max-w-xl rounded-lg" />}
      {status === 'error' && (
        <p className="text-destructive">
          Couldn&apos;t load this deck — please try again.
        </p>
      )}
      {status === 'ready' && cards.length > 0 && <FlashcardViewer cards={cards} />}
      {status === 'ready' && cards.length === 0 && (
        <p className="text-muted-foreground">This deck has no cards yet.</p>
      )}
    </section>
  );
}
```

- [ ] **Step 7: Wire `src/app/page.tsx`** (RSC calls the service directly — no HTTP round-trip)

```tsx
import { FlashcardsScreen } from '@/components/flashcards/flashcards-screen';
import { taxonomyService } from '@/services/taxonomy.service';

export const dynamic = 'force-dynamic'; // taxonomy comes from the DB, not the build

export default async function HomePage() {
  const taxonomy = await taxonomyService.getTaxonomy();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center gap-12 px-6 py-16">
      <h1 className="text-center font-serif text-5xl text-foreground">
        Learn Hebrew, one card at a time
      </h1>
      <FlashcardsScreen taxonomy={taxonomy} />
    </main>
  );
}
```

(Check `node_modules/next/dist/docs` if `dynamic = 'force-dynamic'` has changed in Next 16 — if Cache Components are on, the equivalent may differ.)

- [ ] **Step 8: Verify in the browser**

Run: `pnpm dev` → open `http://localhost:3000`. Walk the flow: Foundation→Red shows cards immediately; Freedom→Dark Green reveals the Type select; flip/Next/Shuffle/progress all work; ArrowRight advances. Stop the server.

- [ ] **Step 9: Run all tests**

Run: `pnpm test` — Expected: PASS.

- [ ] **Step 10: Commit (user approval required first)**

```bash
git add src/components/flashcards src/app/page.tsx
git commit -m "feat: flashcard screen — tier/level/type selectors, flip viewer, next & shuffle"
```

---

### Task 8: Design-bible polish

**Files:**
- Modify: `src/app/globals.css` (token overrides), `src/app/layout.tsx` (fonts, metadata, header/footer)

**Interfaces:**
- Consumes: existing shadcn CSS-variable theme in `globals.css`; design bible `docs/design-bible.md`.
- Produces: brand-styled app; `--font-serif` variable + `font-serif` utility used by page/viewer.

- [ ] **Step 1: Swap fonts in `src/app/layout.tsx`**

Replace the Geist/Noto setup with Assistant (UI, Hebrew+Latin) and Frank Ruhl Libre (serif display, Hebrew+Latin — the licensed-Fedra substitute), and set real metadata:

```tsx
import type { Metadata } from 'next';
import { Assistant, Frank_Ruhl_Libre } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';

const assistant = Assistant({
  subsets: ['latin', 'hebrew'],
  variable: '--font-sans',
});

const frankRuhl = Frank_Ruhl_Libre({
  subsets: ['latin', 'hebrew'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: 'Hebrew Flashcards · Citizen Café',
  description:
    'Study Hebrew vocabulary with flashcards, from Foundation basics to Freedom fluency.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn('h-full antialiased font-sans', assistant.variable, frankRuhl.variable)}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <header className="border-b border-border">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-4">
            <span className="text-sm font-semibold uppercase tracking-[0.2em]">
              Citizen Café <span className="text-muted-foreground">Tel Aviv</span>
            </span>
            <span className="rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              Flashcards
            </span>
          </div>
        </header>
        {children}
        <footer className="mt-auto border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-6 text-xs text-muted-foreground">
            Hebrew ↔ English flashcards · a Citizen Café technical assignment
          </div>
        </footer>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Override brand tokens in `src/app/globals.css`**

In `@theme inline`, map the serif variable: add `--font-serif: var(--font-serif);` (alongside the existing `--font-sans` mapping) so `font-serif` utility resolves to Frank Ruhl Libre. Then override the `:root` block's key variables with brand values (hex is valid):

```css
:root {
  --background: #f2f1ec;   /* warm off-white — never pure white page field */
  --foreground: #373230;   /* charcoal */
  --card: #ffffff;
  --card-foreground: #373230;
  --popover: #ffffff;
  --popover-foreground: #373230;
  --primary: #f9e24c;      /* brand yellow — CTA/accent only */
  --primary-foreground: #373230; /* charcoal on yellow, never white */
  --secondary: #eeece6;
  --secondary-foreground: #373230;
  --muted: #eeece6;
  --muted-foreground: #716c66;
  --accent: #f9e24c;
  --accent-foreground: #373230;
  --border: #d2cec6;
  --input: #d2cec6;
  --ring: #373230;
  /* keep the remaining existing variables (destructive, chart-*, sidebar-*) as-is */
}
```

Leave the `.dark` block untouched (the app doesn't toggle dark mode; page renders light).

- [ ] **Step 3: Add a yellow marker moment to the headline** (design bible: yellow highlights meaning)

In `src/app/page.tsx`, wrap the key word: `Learn Hebrew, <span className="bg-primary px-2">one card</span> at a time` (charcoal text on yellow).

- [ ] **Step 4: Visual QA against the design bible acceptance criteria**

Run `pnpm dev`, check at desktop + mobile widths: warm off-white background (not white); serif headline; yellow only as accent (button, marker, progress accents); thin `#D2CEC6` borders on cards/selects; flip motion ~500 ms and disabled under reduced motion; no browser-default controls. Fix any violation before committing.

- [ ] **Step 5: Run tests + lint**

Run: `pnpm test` and `pnpm lint` — Expected: both clean.

- [ ] **Step 6: Commit (user approval required first)**

```bash
git add src/app/globals.css src/app/layout.tsx src/app/page.tsx
git commit -m "style: Citizen Café design language — brand tokens, Assistant + Frank Ruhl Libre, header"
```

---

### Task 9: README

**Files:**
- Create/Replace: `README.md`

**Interfaces:**
- Consumes: decisions recorded in `docs/superpowers/specs/2026-07-31-flashcards-design.md`.
- Produces: the submission-facing README (graded criterion).

- [ ] **Step 1: Write `README.md`** (English) with exactly these sections:

1. **What this is** — one paragraph + live URL + stack line.
2. **Running locally** — `pnpm install`, `.env` with `DATABASE_URL`, `pnpm prisma-next migrate`, `pnpm db:seed`, `pnpm dev`, `pnpm test`.
3. **Schema rationale** — the Pack model: a "type" is a content pack; every level owns ≥1 pack so every card has exactly one parent and the Type dropdown rule is data-driven (`packs.length > 1`). Include the considered-and-rejected JSON-translations analysis from the spec (integrity, typing, asymmetric prompt/answer roles; the scalable path is a normalized `CardTranslation(cardId, lang, text)`).
4. **Architecture** — thin routes → services → repositories → Prisma Next; Zod at the boundary; RSC calls the taxonomy service directly while the client fetches cards via the public API (documented optimization).
5. **Design decisions** — design-bible tokens; Assistant is the brand's real UI font; Frank Ruhl Libre substitutes the commercial Fedra; yellow as accent only; restrained flip motion with `prefers-reduced-motion`.
6. **Testing** — what's covered (seed-data integrity, service mapping, viewer behavior) and what deliberately isn't (E2E).
7. **Honest trade-offs** — no `cardCount` in the taxonomy DTO (YAGNI); seed wipes-and-reinserts (fine for a demo dataset, not a production pattern); no pagination (decks are ~10 cards by definition).
8. **With more time** — spaced repetition/progress tracking, direction toggle (EN→HE), audio, E2E tests (Playwright), `CardTranslation` normalization for more languages.
9. **AI usage** — brief and honest: AI-assisted throughout (this is encouraged by the brief); vocabulary generated offline by AI per the assignment's instructions; all decisions reviewed and owned by the author.

- [ ] **Step 2: Verify the instructions actually work**

Follow section 2's commands verbatim in order (on the already-seeded DB they must all succeed; `pnpm db:seed` re-runs idempotently).

- [ ] **Step 3: Commit (user approval required first)**

```bash
git add README.md
git commit -m "docs: README — decisions, schema rationale, trade-offs"
```

---

### Task 10: Build, deploy, smoke-test (partially collaborative)

**Files:**
- None expected; fixes only if the build surfaces issues.

**Interfaces:**
- Consumes: everything.
- Produces: public GitHub repo + live Vercel URL — two of the four submission artifacts.

- [ ] **Step 1: Production build locally**

Run: `pnpm build` — Expected: clean build. Fix any type/build errors (each fix gets its own reviewed commit).

- [ ] **Step 2: Create the public GitHub repo and push (user approval required — this publishes the code)**

Confirm with the user, then: `gh repo create flashcards-app --public --source . --push` (or push to a repo they create). Branch stays `master` unless the user asks otherwise.

- [ ] **Step 3: Deploy to Vercel (requires the user's account)**

Options, in order of preference: (a) user imports the GitHub repo in the Vercel dashboard — set env var `DATABASE_URL` to the Neon URL from `.env`, framework auto-detected; or (b) `pnpm dlx vercel` login+deploy together with the user. Do not run any migration on deploy — the shared Neon DB is already migrated and seeded.

- [ ] **Step 4: Smoke-test the live URL**

On the deployed URL: taxonomy loads; Foundation→Red shows cards; Freedom→Indigo shows the Type select with 6 packs; flip/Next/Shuffle work; `/api/packs/999999/cards` returns 404.

- [ ] **Step 5: Final review before submission**

Re-read `docs/assignment.md` "What to Submit" and confirm: public repo URL, Vercel URL, `.env` contents ready to paste, README present. Remind the user the local folder rename to `flashcards-app` is still pending (do after closing the session; cosmetic only).
