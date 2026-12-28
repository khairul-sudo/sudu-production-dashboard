# SuDu AI ERP - Production Order Dashboard

This is a production order management dashboard built for the SuDu AI pre-task. It lets manufacturing managers view active orders, create new ones, filter/sort the queue, and move jobs through `Pending`, `In Progress`, and `Completed` states.

- **Live Demo:** https://sudu.khairulamin.dev
- **API Health Check:** https://sudu-production-order-api-iiy7.onrender.com/api/health
- **Demo Login:** `manager@sudu.ai` / `SuduErp2026!` *(pre-filled with a 1-click login button)*

> Note: The backend runs on Render's free tier, so the very first login request after idle time may take ~30-50 seconds to wake up.

Under the hood it's a Vue 3 + Pinia frontend talking to an Express.js + SQLite API, with JWT auth and a lightweight priority scoring module to help surface urgent orders first.

## Why This Matters (For Non-Technical Stakeholders)

A lot of time on the factory floor gets burned on manual spreadsheet updates, chasing job statuses across lines, and figuring out what to run next whenever a rush order lands. This dashboard helps move toward SuDu AI's goal of automating 80% of routine operations by taking care of that sorting and tracking automatically. As soon as a manager logs a new order, the system scores how urgent it is based on due date, batch size, and what's already running on the line, so the most important jobs float straight to the top. Updating a job takes one click and instantly refreshes the numbers everyone else sees. That lets supervisors stop babysitting spreadsheets and focus their time on the exceptions that actually need a human call.

## What's Included

- **Order dashboard (Vue 3 + Pinia)**: Displays Order ID (`PO-1001`), Product Name, Quantity, AI Priority Score, Status, and Due Date. Supports search, status filtering, and sorting by priority, due date, quantity, or newest first.
- **Create order form**: Validates product name, whole-number quantity, and due date inline. Shows a live preview of the priority score before you submit.
- **Status updates**: One-click button to move orders forward (`Pending` -> `In Progress` -> `Completed` -> `Pending`), plus a compact dropdown if a manager needs to jump directly to a specific status.
- **Accessibility & responsiveness**: Uses semantic landmarks, skip links, linked form labels, `role="alert"` error messages, a polite `aria-live` announcer for status changes, and a card-style table layout on smaller screens/tablets.
- **REST API (Node.js + Express)**:
  - `GET /api/orders` - Returns filtered, sorted, paginated orders along with KPI summary counts.
  - `POST /api/orders` - Validates input, generates the `PO-xxxx` code, calculates the priority score, and saves the order.
  - `PATCH /api/orders/:id` - Updates status and recalculates priority.
  - `POST /api/auth/login` and `GET /api/auth/me` - Issues and checks JWT bearer tokens.
- **JWT auth (optional bonus)**: `/api/orders` routes require a Bearer token. Passwords are hashed with Node's built-in `crypto.scryptSync` and checked with `crypto.timingSafeEqual`.
- **Priority scoring engine (optional bonus)**: Scores orders from 0 to 100 (`Critical`, `High`, `Normal`, `Low`) with a short explanation like `"Due tomorrow • High-volume batch"`.
- **Tests**: 12 backend tests (Jest + Supertest) and 5 frontend tests (Vitest + Vue Test Utils).

## Running It Locally

You'll need Node.js 18+ and npm 9+ (I tested this on Node 24).

```bash
git clone https://github.com/khairul-sudo/sudu-production-dashboard.git
cd sudu-production-dashboard
npm run install:all
npm install
```

Default settings work out of the box, so you don't need a `.env` file to run it locally. If you want to change the port or JWT secret:

```bash
cp backend/.env.example backend/.env
```

Start both the API (`http://localhost:4000`) and the frontend (`http://localhost:5173`):

```bash
npm run dev
```

You can also run them separately with `npm run dev:backend` and `npm run dev:frontend`.

On first startup the backend creates `backend/data/production_orders.sqlite` with WAL mode enabled, seeds 6 sample orders, and creates a demo manager account. The login screen has these pre-filled so you can just click the demo login button:

- Email: `manager@sudu.ai`
- Password: `SuduErp2026!`

### Running Tests

```bash
# Run everything
npm test

# Or run separately
npm run test:backend
npm run test:frontend
```

### Quick API Check with cURL

```bash
# 1. Get a token
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"manager@sudu.ai","password":"SuduErp2026!"}'

# 2. Fetch orders
curl http://localhost:4000/api/orders \
  -H "Authorization: Bearer <TOKEN>"

# 3. Create an order
curl -X POST http://localhost:4000/api/orders \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"productName":"Precision Harmonic Gearset","quantity":450,"dueDate":"2027-01-05"}'

# 4. Change status
curl -X PATCH http://localhost:4000/api/orders/1 \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status":"Completed"}'
```

## Deployment (Render + Vercel)

Config files are included (`render.yaml` and `frontend/vercel.json`) if you want to deploy a live copy:

1. **Backend on Render**: Go to Render -> **New +** -> **Blueprint**, select this repo, and deploy `sudu-production-order-api`. Copy the generated service URL (e.g. `https://sudu-production-order-api.onrender.com`). Note that Render's free tier uses an ephemeral disk, so SQLite re-seeds the 6 demo orders whenever the service restarts.
2. **Frontend on Vercel**: Import this repo in Vercel, set **Root Directory** to `frontend`, and add the environment variable:
   - `VITE_API_BASE_URL` = `https://<your-render-url>.onrender.com/api`
3. *(Optional)* In Render, set `CORS_ORIGIN` to your exact Vercel URL instead of `*`.

## Tech Choices

- **Vue 3 + Vite**: Clean `<script setup>` syntax, fast dev server, and Vue 3 is preferred over Vue 2 for new work.
- **Pinia**: Replaces Vuex with way less boilerplate. I split state into `authStore` and `orderStore` so each stays small and easy to follow.
- **Express.js**: Simple and familiar. I separated code into routes, middleware, controllers, services, and repositories so the business logic isn't tied to Express.
- **SQLite (WAL mode)**: Easy for anyone reviewing the repo because there's no database server to spin up. It uses `better-sqlite3` and falls back to Node's built-in `node:sqlite` if native bindings aren't available on newer Node versions.
- **JWT + `crypto.scrypt`**: Stateless auth works cleanly if the API ever scales to multiple instances. Using Node's built-in `scrypt` also avoids `bcrypt` native build headaches on Windows.
- **Jest + Supertest / Vitest + Vue Test Utils**: Jest + Supertest runs full HTTP checks against an in-memory SQLite DB, and Vitest fits straight into the existing Vite config.

## Architecture

```mermaid
flowchart LR
  subgraph Client["Vue 3 SPA (Vite)"]
    UI["Components\n(OrderTable, CreateOrderForm, KPIs)"]
    Store["Pinia Stores\n(orderStore, authStore)"]
    API["Fetch Client + JWT"]
    UI --> Store --> API
  end

  subgraph Backend["Express REST API"]
    MW["Middleware\n(Helmet, CORS, JWT, Validation)"]
    CTRL["Controllers"]
    SVC["Services\n(orderService, priorityEngine)"]
    REPO["orderRepository"]
    MW --> CTRL --> SVC --> REPO
  end

  subgraph Storage["Database"]
    DB[("SQLite (WAL Mode)")]
  end

  API -- "JSON + Bearer JWT" --> MW
  REPO -- "Prepared SQL" --> DB
```

Folder structure:

```text
sudu-production-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/env.js
│   │   ├── db/
│   │   │   ├── schema.sql
│   │   │   ├── connection.js
│   │   │   └── seed.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── validate.js
│   │   │   └── errorHandler.js
│   │   ├── repositories/orderRepository.js
│   │   ├── services/
│   │   │   ├── orderService.js
│   │   │   └── priorityEngine.js
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── stores/
    │   ├── services/api.js
    │   └── utils/priorityPreview.js
    └── tests/
```

## Scaling Up & Microservices Path

For a prototype this size SQLite is plenty, and I already put in a few basics so it doesn't fall over early:

- `GET /api/orders` does server-side filtering, sorting, and pagination (`limit` capped at 200) instead of shipping the whole table to the browser.
- `schema.sql` includes a composite index on `(status, priority_score DESC, due_date ASC)` for the default queue view.
- Auth is stateless JWT, so running multiple API containers behind a load balancer doesn't need sticky sessions.

If this needed to handle tens of thousands of orders across multiple plants, here is what I'd change:

1. **Move to PostgreSQL + cursor pagination**: Swap SQLite for managed Postgres with PgBouncer pooling and read replicas. Replace `LIMIT/OFFSET` with keyset pagination on `(priority_score, due_date, id)` so deep pages stay fast.
2. **Cache KPIs & push updates**: Put the summary counts in Redis and invalidate them on writes. Add SSE or WebSockets so operators on the floor see status updates live without polling every few seconds.
3. **Table virtualization**: Add virtual scrolling (like `vue-virtual-scroller`) if shift managers ever open 500+ rows at once, plus debounced search input.
4. **Ops basics**: Rate limiting at the gateway, structured logs (Pino), and OpenTelemetry traces once multiple services are involved.

For splitting this into microservices later, `orderService` and `priorityEngine` are already isolated from Express and SQL, so they map cleanly onto separate services:

```mermaid
flowchart TB
  GW["API Gateway\n(TLS, Rate Limit, JWT)"]

  subgraph Services["Microservices"]
    AUTH["Auth / RBAC Service"]
    ORD["Production Order Service\n(Postgres + Outbox)"]
    INV["Inventory & BOM Service"]
    AI["AI Scheduling Service"]
    NOTIFY["Alerts / Shop-Floor Live Feed"]
  end

  BUS[["Kafka / RabbitMQ"]]

  GW --> AUTH
  GW --> ORD
  ORD -- "OrderCreated /\nOrderStatusChanged" --> BUS
  BUS --> AI
  BUS --> INV
  BUS --> NOTIFY
  AI -- "OrderPriorityRecalculated" --> BUS
  BUS --> ORD
```

The Order Service would own the source of truth and publish domain events via the transactional outbox pattern. The AI Scheduling service can recalculate priorities asynchronously using real machine load and BOM stock levels without slowing down `POST /api/orders`, and Inventory can reserve materials when a job switches to `In Progress`.

## Testing Strategy

I kept tests focused on the places most likely to break:

- **Priority logic (`backend/tests/priorityEngine.test.js`)**: Unit tests with a fixed `referenceDate` so results never flake based on what day you run them. Checks critical urgent orders, small urgent vs. huge future orders, the +5 `In Progress` bonus, and completed orders dropping to 0.
- **API integration (`backend/tests/orders.api.test.js`)**: Uses Supertest against the real Express app and a fresh `:memory:` SQLite DB per test. Covers login/401 auth rejection, creating valid orders, rejecting bad quantities and fake dates like `2026-02-30`, filtering by status, status updates, and 404/400 responses.
- **Frontend components (`frontend/tests/*.spec.js`)**: Uses Vitest + Vue Test Utils to check that `OrderTable.vue` renders columns, emits the right next status, shows the empty state, and sets proper `aria-label` text. Also checks `CreateOrderForm.vue` inline `role="alert"` errors and live AI score preview.

Next steps for CI would be a GitHub Actions workflow running these on every PR, plus a small Playwright smoke test for login -> create -> update status.

## Assumptions

- **Workflow**: New orders start as `Pending`. The main action button steps through `Pending` -> `In Progress` -> `Completed` (and lets you reopen to `Pending`). The dropdown lets supervisors override directly.
- **Quantities**: Modeled as positive whole numbers (up to 1,000,000). Decimal units like liters or kg would just need a `unit_of_measure` column and a loosened validator.
- **Overdue dates**: Past dates are allowed on creation so backlogged jobs can still be entered; they automatically get the full urgency score.
- **Evaluator login**: `/api/orders` is locked behind JWT auth, so I seeded a demo manager user and pre-filled the login form to keep testing quick.
- **Timezones**: Dates are treated as `YYYY-MM-DD` and normalized to UTC midnight when counting days remaining so scores don't shift across servers.

## AI Usage Log

I built the project layout, Express layers, SQLite schema/driver wrapper, `scrypt` JWT auth, Pinia stores, Vue components, and test suites myself. I used AI (ChatGPT/Claude) in three specific spots where I wanted a quick sanity check on tricky math or edge cases:

### 1. Non-linear priority scoring formula

**Prompt:**
> "I am building a manufacturing order priority scorer (0-100) in Node.js based on `quantity` and `dueDate`. If I use a simple linear weighted sum, a 10,000-unit order due in 30 days outscores a 40-unit urgent order due tomorrow, which breaks shop-floor dispatch rules. Give me a clean mathematical formula combining exponential decay for `daysUntilDue` and logarithmic scaling for `quantity` so due-date urgency dominates while batch volume breaks ties."

**Output used:**
```javascript
function computePriority(quantity, daysUntilDue) {
  // Urgency: 0..70 pts with exponential decay (half-life ~5 days)
  const k = 0.14;
  const urgency = daysUntilDue <= 0
    ? 70
    : 70 * Math.exp(-k * daysUntilDue);

  // Volume: 0..30 pts scaled logarithmically up to 5,000 units
  const maxRefQty = 5000;
  const volume = Math.min(
    30,
    (Math.log10(Math.max(1, quantity)) / Math.log10(maxRefQty)) * 30
  );

  return Math.min(100, Math.max(1, Math.round(urgency + volume)));
}
```

**What I changed:**
In `backend/src/services/priorityEngine.js`, I kept the decay constant and `log10` scaling, then rebalanced the weights to 65 urgency + 30 volume + a +5 bonus for `In Progress` orders so active jobs don't get bumped mid-run. I also zeroed out `Completed` orders, added UTC midnight normalization + an injectable `referenceDate` for deterministic tests, and added the `priorityLevel` / `priorityReason` text shown in the table.

### 2. Catching fake calendar dates in JavaScript

**Prompt:**
> "In JavaScript, `new Date('2026-02-30')` doesn't throw Invalid Date—it silently rolls over to March 2, 2026, so `/^\d{4}-\d{2}-\d{2}$/` + `!isNaN(Date.parse(str))` lets invalid due dates slip into SQLite. What is the cleanest zero-dependency check in Node.js to verify a `YYYY-MM-DD` string is a real Gregorian calendar date?"

**Output used:**
```javascript
function isRealIsoDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}
```

**What I changed:**
Dropped this into `isValidIsoCalendarDate()` in `backend/src/middleware/validate.js` so bad dates return a `400 VALIDATION_ERROR` instead of silently rolling over, and added a test case for `2026-02-30` in `backend/tests/orders.api.test.js`.

### 3. Screen-reader announcements when rows re-sort

**Prompt:**
> "In my Vue 3 table sorted by priority score, clicking 'Start Production' updates the row's status and recalculates its priority, which can move the row to a new position in the table. From a WCAG accessibility perspective, how should I announce the status transition to screen-reader users without putting `aria-live` on the entire `<tbody>` (which reads out the whole table on every refresh)?"

**Output used:**
> Avoid putting `aria-live` on `<table>` or `<tbody>` because DOM re-ordering makes screen readers re-announce whole rows. Instead:
> 1. Put a single hidden status element outside the table (`<div class='sr-only' role='status' aria-live='polite' aria-atomic='true'>{{ announcement }}</div>`).
> 2. Update `announcement` with a short message (e.g. `'Order PO-1001 updated to In Progress'`) after the PATCH succeeds.
> 3. Give each row button an explicit `aria-label` with the Order ID, current status, and next status.

**What I changed:**
Wired an `announcement` field into `orderStore.js` for both create and update actions, hooked it up to a single `sr-only` live region in `App.vue`, and added contextual `aria-label` attributes on each status button in `OrderTable.vue` (checked in `OrderTable.spec.js`).
