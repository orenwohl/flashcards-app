---
name: scaffold
description: Scaffold new features in this project with a strict services-layer architecture — all business logic and all Prisma access live in the services/ folder, and routes (pages, layouts, API route handlers, server actions) only receive and return, with zero logic. Use this skill whenever the user asks to create, add, or scaffold a feature, page, API route, endpoint, form flow, data model, or any new functionality — even if they don't say the word "scaffold". Also use it when reviewing or refactoring code that has logic or database access inside a route or component.
---

# Scaffold: services-first feature scaffolding

This project separates **wiring** from **logic**:

- `services/` — the only home for business logic: Prisma queries, validation, computation, error decisions.
- `app/` — routes are dumb pipes: receive input → call a service → render or return the result. Nothing else.

Data access goes through **Prisma Next**, and services are the only files that import the `db` client from `@/prisma/db`. A feature is consumed two ways, both thin: server components call services directly, and **API route handlers under `app/api/`** expose the same services over HTTP for client-side and external consumers. The route handler and the page are siblings calling the same service — logic is never duplicated into either. When writing queries, contract changes, or migrations, load the installed `prisma-next-queries` / `prisma-next-contract` / `prisma-next-migrations` skills first — the API differs from classic Prisma.

Why: routes are tied to the framework (and this project runs a Next.js version with breaking changes — see below). Services are plain TypeScript — testable without a server, reusable from a page, a server action, or a cron job without rewriting anything. And when Prisma access is confined to services, changing the schema means updating one folder, not hunting queries across the app.

## Before writing any route code

This is NOT the Next.js you know. Read the relevant guide in `node_modules/next/dist/docs/` (start at `index.md`, App Router docs under `01-app/`) before writing pages or server actions. Conventions from training data may be wrong here.

## Folder layout

```
services/
  types.ts                 # shared ServiceResult<T> type all services return
  <feature>/
    <feature>.service.ts   # business logic + Prisma queries — exported plain async functions
    <feature>.actions.ts   # server actions ("use server") — thin wrappers over the service
    <feature>.types.ts     # input/output types for the feature
    __tests__/
      <feature>.test.ts    # tests for the service — every feature ships with one
    index.ts               # re-exports the public surface
app/
  <route>/page.tsx         # server component — calls service, passes data to components
  api/<route>/route.ts     # route handler — parses request → calls service → toResponse(...)
components/
  <feature>/               # feature components (presentational, receive data via props)
prisma/
  contract.prisma          # the data contract (models) — edit here, then `pnpm contract:emit`
  db.ts                    # the Prisma Next client — imported ONLY by services
lib/
  errors.ts                # shared error utility (see below)
  ...                      # other cross-cutting helpers only — not feature logic
```

For a tiny feature a single `services/<feature>.ts` file is fine; split into a folder when it grows.

## The hard rule: routes only receive and return

A route is a pass-through, nothing more: it **receives** input and **returns** output. Everything in between is the service's job. Concretely, a page, layout, route handler, or server action may only:

1. Receive input (params, searchParams, request body, form data)
2. Hand it to a service function
3. Return what came back: JSX, `toResponse(...)`, the service result to the client, `redirect(...)`, `notFound()`, etc.

There is no logic in a route. Not "a little" logic, not "just this once": no `if` chains on business state, no calculations, no data shaping, no Prisma imports, no validation rules. The only branching allowed is relaying a decision the service already made (e.g. `!result.ok → notFound()`). If a page or action grows past ~15 lines of body, logic is leaking — stop and move it into the service.

**Example — page (correct):**

```tsx
// app/menu/page.tsx
import { getMenu } from "@/services/menu";
import { MenuList } from "@/components/menu/menu-list";
import { notFound } from "next/navigation";

export default async function MenuPage() {
  const result = await getMenu();
  if (!result.ok) notFound();
  return <MenuList items={result.data} />;
}
```

**Example — API route handler (correct):**

```ts
// app/api/orders/route.ts
import { createOrder } from "@/services/orders";
import { toResponse } from "@/lib/errors";

export async function POST(request: Request) {
  const body = await request.json();
  return toResponse(await createOrder(body), 201);
}
```

**Example — server action (correct):**

```ts
// services/orders/orders.actions.ts
"use server";
import { createOrder } from "./orders.service";
import type { CreateOrderInput } from "./orders.types";

export async function createOrderAction(input: CreateOrderInput) {
  return createOrder(input);
}
```

**Example — service (all the substance):**

```ts
// services/orders/orders.service.ts
import { db } from "@/prisma/db";
import { fail, tryService } from "@/lib/errors";
import type { ServiceResult } from "@/services/types";
import { createOrderSchema, type CreateOrderInput, type Order } from "./orders.types";

export async function createOrder(input: CreateOrderInput): Promise<ServiceResult<Order>> {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  return tryService(async () => {
    return db.orm.Order.create({ /* ... */ });
  });
}
```

**Anti-example (never do this):** importing `db` from `@/prisma/db` in a page or component, validating fields or computing totals inside `page.tsx` or a server action body.

## Error handling: one shared utility in lib/

Nobody hand-rolls error objects or try/catch-per-query. `lib/errors.ts` is the single place errors are shaped, so every service in the project fails the same way:

```ts
// lib/errors.ts
import type { ServiceResult } from "@/services/types";

export function ok<T>(data: T): ServiceResult<T> {
  return { ok: true, data };
}

export function fail(error: string, status?: number): ServiceResult<never> {
  return { ok: false, error, status };
}

// Wraps a service body: unexpected throws (Prisma errors, etc.) become a uniform failure
export async function tryService<T>(fn: () => Promise<T>): Promise<ServiceResult<T>> {
  try {
    return ok(await fn());
  } catch (e) {
    console.error(e);
    return fail("Something went wrong", 500);
  }
}

// Route handlers never hand-roll responses: this is the single result → HTTP mapping
export function toResponse<T>(result: ServiceResult<T>, okStatus = 200): Response {
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status ?? 400 });
  }
  return Response.json(result.data, { status: okStatus });
}
```

with the shared result type all services return:

```ts
// services/types.ts
export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status?: number };
```

If these files (or `lib/prisma.ts`) don't exist yet, create them as part of the first scaffold. Expected failures use `fail(...)` with a clear message; unexpected ones are caught once by `tryService` — never scattered try/catch blocks, and never a thrown error escaping a service to the route.

## Service conventions

- Export plain async functions, not classes. One feature = one module.
- Services return the shared `ServiceResult<T>` from `services/types.ts` rather than throwing for expected failures — the service decides what counts as failure; routes and components just relay it.
- Services are the only files that import `db` from `@/prisma/db`. Pages, actions files, and components never do.
- Validate inputs at the service boundary with **Zod**: schemas live in `<feature>.types.ts` (derive the TS types with `z.infer`), and a failed parse returns `fail(...)` — it never throws.
- Services never import from `app/` and never touch framework request/response objects — they take typed inputs and return typed outputs. That's what keeps them callable from anywhere.
- Server actions live in `<feature>.actions.ts` with `"use server"` and stay as thin as the example above — they exist only so client components can reach the service.
- Types for a feature live next to its service in `<feature>.types.ts` and are imported by both the route and the components.

## Component conventions

- **Server components by default; `"use client"` only when needed.** A component becomes a client component only when it actually uses interactivity — event handlers, `useState`/`useEffect`, browser APIs, or a client-only library. Everything else stays a server component: it renders faster, ships zero JS to the browser, and can receive data straight from a service. Push the `"use client"` boundary to the smallest leaf that needs it — an interactive button inside a static card means the *button* is the client component, not the card. Never mark a component client "just in case", and never fetch data inside a client component — the server passes it down as props.
- Build components to be **reusable**: they receive data and callbacks via props, hold no feature-specific fetching or business decisions, and compose the shadcn primitives in `components/ui/` rather than reinventing them.
- Keep a component file **under ~350 lines**. This is a signal, not a ritual: when a file approaches that size it is almost certainly doing more than one job — extract sub-components, move repeated JSX into a mapped list, or pull shared pieces up into `components/ui/`. A small focused component is what makes it reusable in the first place. Don't artificially split a naturally small component just to have more files.

## Tests: every feature ships with one

Every scaffolded feature includes a test file for its service, in a `__tests__` directory next to the code it tests (`services/<feature>/__tests__/<feature>.test.ts`) — the standard convention test runners pick up automatically. This is the payoff of the services architecture — services are plain TypeScript, so they test without a server or a browser; only Prisma needs mocking (or a test database).

- Test the service's public functions: the happy path plus the failure results (`{ ok: false, ... }`) the service can return.
- Don't test routes or actions — they contain no logic by design, so there is nothing to test there.
- If the project has no test runner configured yet, set up Vitest minimally (`vitest` as a devDependency and a `"test": "vitest run"` script) before writing the first test — check `package.json` first rather than assuming.
- Run the tests after scaffolding and make sure they pass before calling the feature done.

## Scaffolding steps

When asked to scaffold feature `<feature>`:

1. Read the relevant `node_modules/next/dist/docs/` guide for the route type you're creating.
2. If the feature needs new data, update `prisma/contract.prisma`, run `pnpm contract:emit`, and apply it to the database (load the `prisma-next-migrations` skill for the update/migration flow).
3. Create `services/<feature>/` with types, service, actions (if client components need mutations), and `index.ts`.
4. Create the page(s) and the API route handler(s) in `app/` as thin wrappers per the rule above — `app/api/<route>/route.ts` for anything consumed over HTTP.
5. Create presentational components in `components/<feature>/` — reusable, props-driven, under ~350 lines each, composed from the existing `components/ui/` shadcn primitives.
6. Write `services/<feature>/__tests__/<feature>.test.ts` covering the service's public functions, and run the tests.
7. Stub unimplemented service functions with a clear `// TODO` and a typed signature, so the wiring compiles even before the logic is written.
