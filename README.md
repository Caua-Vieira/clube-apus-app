# Clube APUS App

App for the APUS Pathfinder Club (São Roque/SP, Brazil): schedule, announcements with push notifications, digital registration form, contacts and club information.

## Structure

```
apps/
  mobile/   App (Expo + React Native + Expo Router)
  api/      API (Express + TypeORM + PostgreSQL)
packages/
  shared/   Types and Zod schemas used by both the app and the API
```

`apps/mobile` and `apps/api` never import from each other, only from `@apus/shared`.

## Conventions

- **Code is in English:** folders, files, identifiers, database tables/columns, API routes, app routes, comments and commits.
- **User-facing text is in Portuguese:** screen copy, API error messages shown in the app, and Zod validation messages.
- Database naming: plural `snake_case` tables (`leadership_users`), `snake_case` columns (`starts_at`).

Domain glossary:

| Portuguese | Code |
|---|---|
| Direção / diretoria | `leadership` |
| Membro, pais | `member` |
| Código do clube | `accessCode` |
| Evento / reunião / acampamento | `Event` / `meeting` / `campout` |
| Aviso | `Announcement` |
| Anexo | `EventAttachment` |
| Cargo | `position` |

## Prerequisites

- Node 22 (see `.nvmrc`)
- Local PostgreSQL for development (or a test database on Neon)
- **Expo Go** app on your phone

## First run

```bash
npm install                      # installs everything and builds @apus/shared

cp apps/api/.env.example apps/api/.env       # then set DATABASE_URL and JWT_SECRET
cp apps/mobile/.env.example apps/mobile/.env # then set your PC's IP

npm run migration:run -w @apus/api           # creates the tables
npm run club:set-code -w @apus/api -- APUS2027
npm run seed:leadership -w @apus/api -- --name "Cauã" --email you@example.com --position "Diretor" --password "a-strong-password"
```

## Day to day

In two terminals:

```bash
npm run dev:api      # API at http://localhost:3333
npm run dev:mobile   # starts Expo; scan the QR code with Expo Go
```

Phone and PC must be on the same Wi-Fi network. If you change `packages/shared`, run `npm run build:shared` (or `npm run dev -w @apus/shared` to rebuild on save).

## Migrations

The schema only changes through migrations (`synchronize` is off).

```bash
# after changing an entity:
npm run migration:generate -w @apus/api -- src/database/migrations/ChangeName
npm run migration:run -w @apus/api
```

Entity columns always declare an explicit `type`: `tsx` doesn't emit the decorator metadata TypeORM would use to infer it.

## Checks

```bash
npm run typecheck    # shared, API and app
```

## Deploy (API on Render)

- Root directory: `apps/api`
- Build: `cd ../.. && npm install && npm run build -w @apus/api`
- Start: `npm run migration:run:prod && npm start`
- Variables: `DATABASE_URL` (Neon, with `?sslmode=require`), `JWT_SECRET`, `NODE_ENV=production`

## Workflow

- `main` is always stable.
- Each change lives in its own branch (`feat/...`, `fix/...`, `refactor/...`) with a pull request into `main`.
