# API Architecture

Build the API using **Next.js App Router** following clean architecture principles.

## API Location

All API endpoints live under `src/app/api/`, each endpoint in a `route.ts` file:

```text
src/
└── app/
    └── api/
        ├── menu/
        │   ├── route.ts
        │   └── [id]/
        │       └── route.ts
        └── orders/
            ├── route.ts
            └── [id]/
                └── route.ts
```

## Route Handlers

Route handlers must remain very thin. They only:

* Parse request parameters
* Validate input (Zod, via `src/validators/`)
* Call the appropriate service
* Return the HTTP response

Business logic must **never** be written inside `route.ts`.

```ts
// src/app/api/orders/route.ts
import { OrdersService } from '@/services/orders.service';

export async function GET() {
  return Response.json(await OrdersService.getAll());
}
```

## Folder Structure

```text
src/
├── app/
│   └── api/          # route.ts entry points only — no logic
├── services/         # business logic, application rules, authorization; orchestrates repositories
├── repositories/     # Prisma queries, database access only — no business logic
├── validators/       # Zod schemas for request (and response) validation
├── lib/              # db client re-export, auth helpers, utilities, shared config
├── types/            # shared TypeScript types, DTOs, interfaces
└── middleware/       # middleware helpers
prisma/               # Prisma Next contract + runtime client (stays at repo root)
migrations/           # Prisma Next migration refs (stays at repo root)
```

> Note: unlike the generic template, `prisma/` and `migrations/` stay at the repo
> root — `prisma-next.config.ts` and the CLI expect them there. Application code
> imports the client via `@/lib/db` (which re-exports `prisma/db.ts`).

## Database

Prisma Next is the ORM. Only repositories may communicate with the db client.
Services must never execute Prisma queries directly.

## Validation

Validate every request with Zod before calling the service layer. Return
appropriate HTTP status codes for validation errors.

## API Design

Use REST conventions:

```text
GET    /api/orders
POST   /api/orders
GET    /api/orders/:id
PATCH  /api/orders/:id
DELETE /api/orders/:id
```

## Code Quality

* Keep files small.
* Prefer reusable services.
* Avoid duplicated logic.
* Use TypeScript everywhere.
* Separate responsibilities clearly.
* Write scalable code that is easy to maintain.
