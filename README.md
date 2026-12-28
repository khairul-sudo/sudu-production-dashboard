# SuDu AI ERP — Production Order Dashboard

A full-stack **Production Order Management & AI Dispatch Dashboard** built for **SuDu AI’s** AI-driven ERP & Manufacturing Execution System (MES) platform. Manufacturing managers can schedule production runs, track real-time work-in-progress (WIP) KPIs, filter high-volume order queues, and transition shop-floor order statuses—backed by JWT-secured REST endpoints, SQLite persistence, and an explainable AI Priority Scoring Engine.

---

## Business Value & Alignment with SuDu AI’s 80% Automation Goal
*(For Non-Technical & Executive Stakeholders)*

In traditional manufacturing environments, plant managers and shift supervisors lose hours every day reconciling spreadsheets, manually recalculating which shop-floor job should run next when urgent orders arrive, and chasing status updates across production lines. This Production Order Dashboard directly advances SuDu AI’s mission of automating 80% of routine operational work by turning manual scheduling and status tracking into a self-prioritizing digital workflow: the moment an order is entered, the built-in AI dispatch scoring engine automatically weighs delivery urgency, batch size, and active line continuity to surface critical jobs at the top of the queue, while single-click status updates immediately recalculate priorities and live plant KPIs across the floor. Instead of spending their shift performing repetitive triage and data entry, managers only need to intervene on the 20% of high-judgment exceptions—accelerating throughput, reducing missed delivery dates, and creating a clean operational data foundation for downstream ERP and supply-chain automation.

---

## Key Features

### Core Requirements
- **Vue 3 + Pinia Single-Page Dashboard**: Reactive Composition API architecture with dedicated `orders` and `auth` Pinia stores.
- **Complete Production Order Lifecycle**:
  - **View & Filter**: Displays Order ID (`PO-1001`), Product Name, Quantity, AI Priority Score, Status (`Pending`, `In Progress`, `Completed`), and Due Date with instant search, status filtering, and multi-column sorting.
  - **Create Orders**: Validated scheduling form with Product Name, numeric Quantity, native Due Date picker, and a **live AI priority preview** prior to submission.
  - **Update Status**: Single-click workflow progression button (`Pending` → `In Progress` → `Completed` → `Pending`) paired with a direct status selector for flexible overrides.
- **Responsive & Accessible (WCAG 2.1 AA)**: Skip-to-content navigation, semantic landmarks, explicit `<label>` bindings, `aria-invalid` / `role="alert"` field feedback, non-disruptive `aria-live="polite"` screen-reader announcements, visible `:focus-visible` rings, and a responsive mobile card transformation for shop-floor tablets.
- **RESTful Node.js + Express API**:
  - `GET /api/orders` — Paginated, filterable, sortable order retrieval with aggregated KPI summary metadata.
  - `POST /api/orders` — Strict calendar and numeric validation with automated order code generation and AI priority scoring.
  - `PATCH /api/orders/:id` — Validated status transitions with dynamic priority recalculation.
  - Structured HTTP status codes (`200`, `201`, `400`, `401`, `404`, `500`) and consistent error envelopes.

### Bonus Features Implemented
1. **JWT-Based Authentication (`/api/auth/login`, `/api/auth/me`)**:
   - Protects `/api/orders` endpoints using signed Bearer tokens (`jsonwebtoken`) and salted password hashing via Node’s `crypto.scryptSync` + constant-time `crypto.timingSafeEqual`.
   - Includes pre-filled demo credentials and a **1-Click Demo Manager Login** in the UI for zero-friction evaluation.
2. **Explainable AI Priority Scoring Engine**:
   - Computes a `0–100` priority score, tier (`Critical`, `High`, `Normal`, `Low`), and human-readable rationale (e.g., `"Due tomorrow • High-volume batch"`) based on exponential lead-time urgency, logarithmic batch volume, and active WIP continuity.
3. **Full-Stack Automated Testing**:
   - **Backend**: 12 unit & HTTP integration tests using **Jest + Supertest** against isolated `:memory:` SQLite instances.
   - **Frontend**: 5 component & accessibility tests using **Vitest + Vue Test Utils**.

---

## Quick Start & Local Setup

### Prerequisites
- **Node.js** `>= 18.0.0` (tested on Node 20 LTS, 22 LTS, and 24)
- **npm** `>= 9.0.0`

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/khairul-sudo/sudu-production-dashboard.git
cd sudu-production-dashboard
npm run install:all
npm install
```

### 2. Environment Configuration (Optional)
Sensible development defaults work out of the box without creating a `.env` file. To customize ports or JWT secrets:
```bash
cp backend/.env.example backend/.env
```

### 3. Run the Full-Stack Application
Start both the Express API (`http://localhost:4000`) and Vite Vue 3 frontend (`http://localhost:5173`) concurrently:
```bash
npm run dev
```
*(Alternatively, run `npm run dev:backend` and `npm run dev:frontend` in separate terminals.)*

On first boot, the backend automatically initializes the SQLite schema (`backend/data/production_orders.sqlite`), enables WAL mode, and seeds 6 realistic manufacturing orders plus a demo Plant Manager account:
- **Demo Email**: `manager@sudu.ai`
- **Demo Password**: `SuduErp2026!`

### 4. Run Automated Tests
```bash
# Run both backend (Jest) and frontend (Vitest) test suites
npm test

# Or run individually:
npm run test:backend
npm run test:frontend
```

### 5. Sample API Verification via cURL
```bash
# 1. Authenticate and obtain a JWT token
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"manager@sudu.ai","password":"SuduErp2026!"}'

# 2. List production orders
curl http://localhost:4000/api/orders \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"

# 3. Create a production order
curl -X POST http://localhost:4000/api/orders \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"productName":"Precision Harmonic Gearset","quantity":450,"dueDate":"2027-01-05"}'

# 4. Update order status
curl -X PATCH http://localhost:4000/api/orders/1 \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status":"Completed"}'
```

---

## Technical Choices & Justifications

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | **Vue 3 (Composition API) + Vite** | Provides fine-grained reactivity, modular `<script setup>` ergonomics, smaller bundle footprint than Vue 2, and near-instant Vite HMR/build performance. |
| **State Management** | **Pinia** | Official Vue 3 successor to Vuex; eliminates mutation boilerplate, offers clean modular store separation (`useAuthStore`, `useOrderStore`), and simplifies unit testing. |
| **Backend Runtime & API** | **Node.js + Express.js** | Mature, lightweight HTTP layer structured into strict layered modules (`routes` → `middleware` → `controllers` → `services` → `repositories`) so business rules remain framework-agnostic. |
| **Database** | **SQLite (WAL Mode)** | Zero external daemon required for reviewers while supporting ACID transactions, parameterized prepared statements, and composite B-Tree indexes. Uses `better-sqlite3` with an automatic adapter fallback to Node’s built-in `node:sqlite` (`DatabaseSync`) so the project runs seamlessly across Node 18–24 without C++ build-tool friction. |
| **Security** | **JWT + `crypto.scrypt` + Helmet** | Stateless Bearer authentication ready for horizontal scaling; memory-hard `scrypt` + `timingSafeEqual` avoids native `bcrypt` compilation issues while maintaining strong cryptographic guarantees. |
| **Testing** | **Jest + Supertest / Vitest + Vue Test Utils** | Jest + Supertest exercises real Express middleware chains against isolated `:memory:` SQLite databases; Vitest shares Vite’s transform pipeline for fast DOM/component assertions. |

---

## High-Level Architecture Overview

### Current Modular Monolith Architecture
```mermaid
flowchart LR
  subgraph Client["Vue 3 SPA (Vite)"]
    UI["Accessible Components\n(OrderTable, CreateOrderForm, KPIs)"]
    Store["Pinia State Layer\n(orderStore, authStore)"]
    API["Fetch Client + JWT Interceptor"]
    UI --> Store --> API
  end

  subgraph Backend["Node.js + Express REST API"]
    MW["Middleware Pipeline\n(Helmet, CORS, JWT Auth, Input Validator)"]
    CTRL["Controllers\n(orderController, authController)"]
    SVC["Domain Services\n(orderService, AI priorityEngine)"]
    REPO["Repository Layer\n(orderRepository)"]
    MW --> CTRL --> SVC --> REPO
  end

  subgraph Storage["Persistence"]
    DB[("SQLite (WAL Mode)\nComposite Indexes")]
  end

  API -- "HTTPS / JSON\nBearer JWT" --> MW
  REPO -- "Prepared SQL" --> DB
```

### Project Directory Layout
```text
sudu-production-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/env.js              # Centralized environment configuration
│   │   ├── db/
│   │   │   ├── schema.sql             # Normalized tables + composite indexes
│   │   │   ├── connection.js          # SQLite WAL connection & test DI hooks
│   │   │   └── seed.js                # Idempotent seed data & demo manager user
│   │   ├── middleware/
│   │   │   ├── auth.js                # JWT verification + scrypt password hashing
│   │   │   ├── validate.js            # Strict calendar & numeric input validation
│   │   │   └── errorHandler.js        # Centralized AppError & JSON error envelopes
│   │   ├── repositories/              # Pure data-access SQL queries & pagination
│   │   ├── services/                  # Business logic & AI Priority Scoring Engine
│   │   ├── controllers/               # HTTP request/response mapping
│   │   ├── routes/                    # Express routers (/api/auth, /api/orders)
│   │   ├── app.js                     # Express factory (decoupled for Supertest)
│   │   └── server.js                  # HTTP bootstrap & graceful SIGTERM shutdown
│   └── tests/                         # Jest unit & API integration tests
└── frontend/
    ├── src/
    │   ├── components/                # Modular, accessible Vue 3 UI components
    │   ├── stores/                    # Pinia stores (authStore, orderStore)
    │   ├── services/api.js            # Centralized REST client
    │   └── utils/priorityPreview.js   # Live client-side AI score estimator
    └── tests/                         # Vitest + Vue Test Utils component suites
```

---

## Scalability & Evolution to Microservices

### 1. Handling Tens of Thousands of Orders in Production
Even in this prototype, several forward-looking foundations are already built into the codebase:
- **Server-Side Filtering, Sorting & Pagination**: `GET /api/orders` accepts `page`, `limit` (capped at 200), `status`, `search`, and `sortBy` rather than dumping unbounded tables over the wire.
- **Composite Indexing**: `schema.sql` defines `idx_orders_status_priority ON production_orders (status, priority_score DESC, due_date ASC)` so filtered priority queues execute via index scans rather than full-table sorts.
- **Stateless Authentication**: Signed JWTs carry user claims (`sub`, `role`), allowing horizontal API replication without sticky session affinity.

To scale from thousands to **millions of production orders across multi-plant tenants**, I would evolve the stack along four axes:
1. **PostgreSQL + Keyset (Cursor) Pagination**: Replace SQLite with managed PostgreSQL fronted by **PgBouncer** connection pooling and read replicas. Replace `LIMIT / OFFSET` with **keyset pagination** (`WHERE (priority_score, due_date, id) < (:lastScore, :lastDue, :lastId)`) to keep deep-page reads $O(\log N)$ instead of degrading linearly.
2. **Redis Caching & Real-Time Push**: Cache aggregated plant KPI summaries (`meta.summary`) in Redis with event-driven invalidation on `POST`/`PATCH`, and broadcast live status transitions via **Server-Sent Events (SSE)** or WebSockets so 50+ shop-floor terminals stay synchronized without polling storms.
3. **Frontend Virtualization**: Introduce row virtualization (`vue-virtual-scroller`) when managers inspect dense 500+ row shift views, paired with debounced server-side search.
4. **Horizontal Load Balancing & Observability**: Deploy stateless Node containers behind an L7 load balancer (ALB / NGINX) with rate limiting, OpenTelemetry distributed tracing, and structured JSON logging (Pino).

### 2. Extending into a Distributed Microservices ERP/MES Architecture
Because `orderService` and `priorityEngine` are cleanly decoupled from HTTP and SQL details, the module can be split along **Domain-Driven Design (DDD) bounded contexts** as SuDu AI grows:

```mermaid
flowchart TB
  GW["API Gateway / BFF\n(TLS, Rate Limiting, JWT Verification)"]

  subgraph CoreServices["ERP / MES Microservices"]
    AUTH["Identity & Tenant RBAC Service"]
    ORD["Production Order Service\n(PostgreSQL + Outbox Table)"]
    INV["Inventory & BOM Service"]
    AI["AI Scheduling & Optimization Service\n(ML Inference / Constraint Solver)"]
    NOTIFY["Shop-Floor Telemetry & Alert Service\n(WebSockets / Webhook Dispatch)"]
  end

  BUS[["Event Broker (Kafka / RabbitMQ)"]]

  GW --> AUTH
  GW --> ORD
  ORD -- "Publishes: OrderCreated,\nOrderStatusChanged" --> BUS
  BUS --> AI
  BUS --> INV
  BUS --> NOTIFY
  AI -- "Publishes: OrderPriorityRecalculated" --> BUS
  BUS --> ORD
```

- **Order Management Service**: Owns the canonical lifecycle of production orders and writes domain events (`OrderCreated`, `OrderStatusUpdated`) atomically using the **Transactional Outbox Pattern**.
- **AI Scheduling & Dispatch Service**: Subscribes asynchronously to order events alongside real-time machine telemetry, material availability (BOM), and historical cycle times—publishing `OrderPriorityRecalculated` events back without blocking user-facing `POST /api/orders` latency.
- **Inventory & MES Execution Services**: Automatically reserve raw materials when an order transitions from `Pending` → `In Progress` via choreography/saga patterns with idempotent consumers.

---

## Testing Strategy

Our testing strategy follows the **Testing Pyramid** to maximize confidence per millisecond of execution time:

1. **Domain Unit Tests (`backend/tests/priorityEngine.test.js`)**:
   - Pure, fast (<5ms) deterministic tests injecting a fixed `referenceDate` into `calculateOrderPriority`.
   - Verifies boundary conditions: urgent high-volume critical scoring, preventing distant large batches from starving imminent small orders, `+5` WIP continuity boosts, and zeroing out completed orders.
2. **API Contract & Integration Tests (`backend/tests/orders.api.test.js`)**:
   - Exercises the full Express HTTP stack (`helmet`, `JWT auth`, `validation middleware`, `controllers`, `services`, `repositories`, and real SQLite SQL constraints) via **Supertest**.
   - Each test provisions a fresh `:memory:` SQLite database (`beforeEach`) for 100% isolation and zero filesystem side effects.
   - Covers happy paths (`200`, `201`) and failure modes (`401` missing/bad JWT, `400` negative/decimal quantities, `400` impossible calendar dates like `2026-02-30`, `400` invalid status enums, and `404` missing order IDs).
3. **Frontend Component & Accessibility Tests (`frontend/tests/*.spec.js`)**:
   - Uses **Vitest + Vue Test Utils** in `jsdom` to verify `OrderTable.vue` column rendering, status workflow button emissions, empty states, ARIA labels, and `CreateOrderForm.vue` inline `role="alert"` validation + live AI score preview rendering.
4. **Production Next Steps**:
   - Add **Playwright** end-to-end smoke tests in CI (GitHub Actions) covering login → order creation → status transition, and **Pact** contract tests prior to microservice extraction.

---

## Assumptions Made During Development

1. **Order Workflow Transitions**: Orders default to `Pending` on creation. The primary row button advances orders through the standard manufacturing lifecycle (`Pending` → `In Progress` → `Completed`), with an option to reopen a `Completed` order to `Pending` (plus an inline dropdown for direct supervisor overrides).
2. **Integer Quantities**: Manufacturing units are modeled as discrete positive integers (`1` to `1,000,000`). Fractional quantities (e.g. continuous chemical liters/kg) were assumed out of scope for discrete part manufacturing but could be supported via a `unit_of_measure` column.
3. **Historical / Overdue Dates**: The API validates that `dueDate` is a real ISO calendar date (`YYYY-MM-DD`). Past dates are permitted when importing/logging backlogged shop-floor orders and automatically receive maximum urgency (`65/65` urgency points) in the AI Priority Engine.
4. **Authentication UX for Evaluators**: All `/api/orders` endpoints enforce Bearer JWT authentication to satisfy the security bonus requirement; to ensure effortless grading, demo manager credentials are seeded automatically and pre-filled on the login screen with a 1-click sign-in action.
5. **Timezone Consistency**: Due dates represent plant-local calendar dates normalized to UTC midnight during day-delta calculations so priority scores do not drift across server timezones.

---

## AI Usage Log

### Approach & Scope of AI Assistance
I designed and implemented the core system architecture, layered Express API (`routes`, `controllers`, `services`, `repositories`), SQLite schema/driver setup, `scrypt`-based JWT authentication middleware, Pinia state management stores, Vue 3 dashboard components, and the Jest/Vitest test suites myself.

During development, I selectively used an AI assistant (**ChatGPT / Claude**) strictly as a technical sounding board for **three tricky algorithmic and edge-case problems** where mathematical calibration or subtle browser/accessibility behavior benefited from rapid iteration:
1. Calibrating a non-linear MES dispatch priority curve so massive future orders do not starve small urgent orders.
2. Catching silent JavaScript `Date` rollover bugs on impossible calendar dates (such as `2026-02-30`).
3. Preventing keyboard focus loss and screen-reader spam when status updates dynamically re-sort rows in an ARIA-accessible table.

---

### Instance 1: Mathematical Calibration of the Multi-Factor AI Priority Scoring Curve

- **Exact Prompt Provided to AI:**
  > "I am building a manufacturing order priority scorer (0-100) in Node.js based on `quantity` and `dueDate`. If I use a simple linear weighted sum, a 10,000-unit order due in 30 days outscores a 40-unit urgent order due tomorrow, which breaks shop-floor dispatch rules. Give me a clean mathematical formula combining exponential decay for `daysUntilDue` and logarithmic scaling for `quantity` so due-date urgency dominates while batch volume breaks ties."

- **Relevant Output Received from AI:**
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

- **How I Modified & Incorporated It:**
  I adopted the exponential decay (`k = 0.14`) and `log10` volume normalization concept in `backend/src/services/priorityEngine.js`, then customized it heavily for real MES domain behavior:
  1. Rebalanced weights to `65` max urgency + `30` max volume + a **`+5` WIP continuity bonus** for `In Progress` orders to minimize costly machine changeover thrashing (Little’s Law).
  2. Added `Completed` status short-circuiting (`priorityScore = 0`) so finished runs drop out of active dispatch queues.
  3. Built deterministic `toUtcMidnightMs()` normalization and injected an optional `referenceDate` parameter so unit tests (`priorityEngine.test.js`) remain 100% deterministic regardless of server clock or timezone.
  4. Added human-readable explainability metadata (`priorityLevel` and `priorityReason`) so managers understand *why* an order received its score.

---

### Instance 2: Strict Calendar Date Validation Without Silent JS Date Rollover

- **Exact Prompt Provided to AI:**
  > "In JavaScript, `new Date('2026-02-30')` doesn't throw Invalid Date—it silently rolls over to March 2, 2026, so `/^\\d{4}-\\d{2}-\\d{2}$/` + `!isNaN(Date.parse(str))` lets invalid due dates slip into SQLite. What is the cleanest zero-dependency check in Node.js to verify a `YYYY-MM-DD` string is a real Gregorian calendar date?"

- **Relevant Output Received from AI:**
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

- **How I Modified & Incorporated It:**
  I integrated this UTC round-trip check directly into `isValidIsoCalendarDate()` inside `backend/src/middleware/validate.js` so `POST /api/orders` rejects impossible dates like `2026-02-30` with a structured `400 VALIDATION_ERROR` payload, and wrote an explicit regression test in `backend/tests/orders.api.test.js` verifying that `2026-02-30` is rejected.

---

### Instance 3: Accessible Screen-Reader Feedback When Dynamic Priority Sorting Moves Table Rows

- **Exact Prompt Provided to AI:**
  > "In my Vue 3 table sorted by priority score, clicking 'Start Production' updates the row's status and recalculates its priority, which can move the row to a new position in the table. From a WCAG accessibility perspective, how should I announce the status transition to screen-reader users without putting `aria-live` on the entire `<tbody>` (which reads out the whole table on every refresh)?"

- **Relevant Output Received from AI:**
  > "Avoid placing `aria-live` on `<table>` or `<tbody>` because DOM re-ordering causes assistive technologies to re-announce entire rows verbosely. Instead:
  > 1. Place a single visually hidden status container outside the table (`<div class='sr-only' role='status' aria-live='polite' aria-atomic='true'>{{ announcement }}</div>`).
  > 2. Update `announcement` with a concise action summary (e.g., `'Order PO-1001 updated to In Progress'`) after the PATCH resolves.
  > 3. Give each row's action button an explicit contextual `aria-label` naming the Order ID, current status, and target status."

- **How I Modified & Incorporated It:**
  I added an `announcement` state property in my Pinia `useOrderStore` (`frontend/src/stores/orderStore.js`) that populates concise messages on both `createOrder` and `updateOrderStatus`, bound it to a single `sr-only` `aria-live="polite"` region in `frontend/src/App.vue`, and added dynamic contextual `aria-label` attributes on every row action button in `frontend/src/components/OrderTable.vue` (verified in `OrderTable.spec.js`).
