# Squadron

Squadron is an app for tracking your video games.

## Tech stack

### API (`@squadron/api`)

- **Node.js, TypeScript, and Hono** power the HTTP API. The `@hono/node-server` adapter serves Hono on Node.js.
- **PostgreSQL** stores application data. The `pg` driver manages the pool of database connections.
- **Drizzle ORM** defines the PostgreSQL schema in TypeScript and provides type-safe database queries. **Drizzle Kit** generates SQL migrations from schema changes and applies the checked-in migrations to the database.
- **Zod** validates environment variables at startup. **dotenv** loads the API’s `.env` file for Drizzle Kit.
- **tsx** runs the TypeScript server and restarts it on changes. **tsdown** builds the API and migration runner for deployment, and **Vitest** runs the API tests.

[API source](apps/api)

### Mobile (`@squadron/mobile`)

- **React Native and TypeScript** provide the app’s UI, and **Expo** provides the development server and platform tooling. **React Native Web** supports running the app in a browser.
- **Expo Router** maps files to screens and handles navigation between tabs and detail screens.
- **Expo Image** displays game covers and profile images. **AsyncStorage** saves the user’s appearance preference on the device.

[Mobile source](apps/mobile)

### Shared packages

- **`@squadron/shared`** exports TypeScript types for games, library entries, and profiles, along with the app name, status labels, and helpers for cover URLs, playtime, and ratings. Both apps can reuse these definitions.

[Shared source](packages/shared)

**pnpm workspaces** manage dependencies and link the local packages. **ESLint** and **Prettier** handle linting and formatting across the repo.

## Run locally

Use Node.js 26 (as specified in `.nvmrc`) and pnpm 12.18.0. Run `pnpm install` from the repository root before starting either app.

### API

Install and start Docker with Docker Compose. From the repository root, run these commands for a fresh local setup.

```bash
cp -n apps/api/.env.example apps/api/.env
pnpm db:up
pnpm --filter @squadron/api db:migrate
pnpm api
```

The example `.env` sets `DATABASE_URL` to the PostgreSQL instance from Docker Compose, which listens on port `5432`. If you already have an `apps/api/.env`, check that its `DATABASE_URL` points to your local database before applying migrations.

The API defaults to port `3000`. In a second terminal, verify that the server is running and can reach PostgreSQL.

```bash
curl --fail http://localhost:3000/health
```

Expect `{"status":"ok","database":"up"}`. To stop the API, press `Ctrl+C`. Run `pnpm db:down` to stop PostgreSQL. The database data persists in the Docker volume.

### Mobile

```bash
pnpm mobile
```

`pnpm mobile` starts the Expo development server. Press `i` for an iOS simulator or `a` for an Android emulator if you have one set up.
