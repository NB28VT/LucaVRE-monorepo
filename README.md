# Luca VRE

Luca Virtual Race Engineer (Luca VRE) is a GT3 car setup assistant for [Le Mans Ultimate](https://www.lemansultimate.com/) players.

You pick a car and track, describe handling problems (for example low-speed corner-exit oversteer), and the app asks Anthropic Claude for in-game garage changes that address those deficits. Recommendations are limited to settings available in Le Mans Ultimate GT3 cars.

## Architecture

Monorepo layout:

| Path | Role |
|------|------|
| `server/` | Ruby on Rails JSON API |
| `client/` | React + TypeScript SPA (Vite) |
| `docs/` | Product, architecture, and feature docs |

**Backend**

- Rails `~> 8.1` on Ruby `3.4.9`
- PostgreSQL (Active Record + Solid Cache / Solid Queue / Solid Cable — no Redis required)
- Anthropic Ruby SDK (`anthropic` gem) for diagnostic recommendations
- RSpec + FactoryBot for tests
- Versioned JSON API under `/api/v1`

**Frontend**

- React 19 + TypeScript
- Vite 8 with `@vitejs/plugin-react` (Oxc); React Compiler is not enabled
- Dev server on `http://localhost:5173`, proxies `/api` → `http://localhost:3000`
- TanStack Query + Axios for API calls
- Oxlint for linting
- Playwright for end-to-end tests (`client/tests`)

`client/README.md` and `server/README.md` only point here; this file is the setup source of truth.

**Key domain models**

- **Working Session** — one car + track combination a user is tuning
- **Handling Deficit** — corner speed band, corner phase, and behavior (understeer / oversteer)
- **Diagnostic Log** — one Anthropic submission: structured setup recommendations plus summarized thought process

## Prerequisites

| Dependency | Version / notes |
|------------|-----------------|
| Ruby | `3.4.9` (see `server/.ruby-version`) |
| Bundler | Compatible with the Gemfile lock |
| Node.js | `^20.19.0` or `>=22.12.0` (Vite / Oxlint engines) |
| npm | Comes with Node |
| PostgreSQL | Local server running; databases `lucavre_development` and `lucavre_test` |
| Anthropic API key | Required only for live SDK calls (see below) |

Redis is not required. Cache, jobs, and Action Cable use Postgres-backed Solid adapters.

### Anthropic credentials

The API key is read from Rails credentials:

```ruby
Rails.application.credentials.dig(:anthropic, :api_key)
```

Edit credentials from `server/`:

```bash
bin/rails credentials:edit
```

Expected shape:

```yaml
anthropic:
  api_key: sk-ant-...
```

You also need `server/config/master.key` (or `RAILS_MASTER_KEY`) to decrypt credentials.

### Optional environment variables

| Variable | Purpose |
|----------|---------|
| `DIAGNOSTIC_LIVE_SDK=true` | Use the real Anthropic client in development/test. Default is a mock SDK so local work does not bill Anthropic. |
| `RAILS_MAX_THREADS` | DB pool / Puma threads (default `5` in `database.yml`, `3` in Puma) |
| `PORT` | Rails server port (default `3000`) |

Edit `server/config/database.yml` if your local Postgres username or host differs from the checked-in defaults.

## Local setup

### 1. Clone and enter the repo

```bash
cd LucaVRE
```

### 2. Backend

```bash
cd server
bundle install
bin/rails db:prepare
```

`db:prepare` creates the development database if needed and runs migrations. For a clean slate:

```bash
bin/rails db:reset
```

Or use the setup script (installs gems, prepares the DB, then starts the server unless you pass flags):

```bash
bin/setup --skip-server
```

Confirm Anthropic credentials if you plan to hit the live SDK (`DIAGNOSTIC_LIVE_SDK=true`).

### 3. Frontend

```bash
cd client
npm install
```

Playwright browser binaries should already be installed for this project. Do not run `npx playwright install` unless you are intentionally setting up a new machine and know you need it.

## Running the app

Start both processes (two terminals):

```bash
# Terminal 1 — API
cd server
bundle exec rails server -p 3000
```

```bash
# Terminal 2 — UI
cd client
npm run dev
```

Open `http://localhost:5173`. The Vite proxy forwards `/api/*` to Rails on port 3000.

Live diagnostics (optional):

```bash
cd server
DIAGNOSTIC_LIVE_SDK=true bundle exec rails server -p 3000
```

Without that flag, development uses the mock Anthropic service.

## Tests

### Backend (RSpec)

```bash
cd server
bundle exec rspec
```

Target a single file when iterating:

```bash
bundle exec rspec spec/services/diagnostic_service_spec.rb
```

Do not run live Anthropic calls in specs. Diagnostic request specs stub `DiagnosticService` / the SDK collaborator.

If the test DB is missing tables:

```bash
RAILS_ENV=test bundle exec rails db:migrate
```

### Frontend (Playwright)

```bash
cd client
npx playwright test --config=playwright.config.ts
```

Interactive UI mode:

```bash
npx playwright test --ui
```

Other useful client commands:

```bash
npm run lint    # Oxlint
npm run tsc     # Typecheck
npm run build   # Production build
```

## Documentation

| Doc | Contents |
|-----|----------|
| [`docs/PRD.md`](docs/PRD.md) | Product blueprint and user stories |
| [`docs/architecture/application_overview.md`](docs/architecture/application_overview.md) | High-level tech stack |
| [`docs/architecture/anthropic_sdk_service_architecture.md`](docs/architecture/anthropic_sdk_service_architecture.md) | Anthropic client, system-rules assembler, diagnostic service |
| [`docs/architecture/diagnostic_response_cache.md`](docs/architecture/diagnostic_response_cache.md) | Planned diagnostic response cache |
| [`docs/features/`](docs/features/) | Active feature specifications |
| [`docs/archived/features/`](docs/archived/features/) | Shipped / historical feature and prompt docs |
| [`docs/planning_roadmap.md`](docs/planning_roadmap.md) | Deferred work and links to specs |
