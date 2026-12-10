Here is the updated **`PROJECT_CONTEXT.md`** reflecting the completion of all 12 phases, including the automated E2E API verification script (`verify-api.js`), the root `README.md`, and the full frontend/backend production state.

---

# `PROJECT_CONTEXT.md`

## 1. Project Overview

A full-stack Personal Finance Tracker web application (**Vaulta**) built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and powered by Redis for caching and distributed rate limiting. The platform enables users to log and monitor income and expenses across distinct accounts/wallets, observe real-time liquid spendable balances independently of locked savings, set category-based monthly spending limits, monitor savings goals, schedule recurring bills, export ledger data to CSV, and view interactive financial visualizations in both Light and Dark themes.

---

## 2. Functional Requirements (100% Implemented)

### Core Transactions & Financial Modeling

* **Transaction Types:** Income and Expense.
* **Account Model:** Multi-account architecture (`Cash`, `Bank Account`, `Savings`, `Digital Wallet`, `Credit Card`, `Other`) with custom color badges.
* **Available Balance Toggle:** Every account includes an `includeInAvailableBalance` boolean to compute **Available Spendable Balance** independently of locked or long-term savings.
* **Account Balance Synchronization:**
* Creating an expense deducts from the linked account balance; income credits it.
* Updating or deleting a transaction automatically rolls back the prior amount and recalculates the linked account balance (including cross-account reassignments).


* **Categories:** Default system categories for both Income and Expenses, plus an `"Others"` category supported by conditional custom descriptive notes (`categoryDetails`).
* **Currencies:** Base currency default is Philippine Peso (`PHP`), with support for major global currencies (`USD`, `EUR`, `GBP`, `JPY`, `SGD`). Transactions compute and store `exchangeRateToBase` and `amountInBase` at write time so historical aggregations remain fast and unaffected by exchange rate fluctuations.
* **Recurring Transactions:** Supports automated scheduling with frequency intervals (`daily`, `weekly`, `monthly`, `yearly`), tracking `nextOccurrence`, and automatically spawning due entries upon read.

### Budgets & Savings Goals

* **Monthly Budgets:** Spending limits assigned per expense category, scoped to specific months and years, dynamically enriched with actual monthly spent amounts, remaining balance, percentage consumed, and threshold alerts (`safe`, `warning` at ≥80%, `exceeded` at ≥100%).
* **Savings Goals:** Target amounts, accumulated savings, optional deadlines, quick deposit/withdrawal contribution controls, progress percentage calculation, and automated completion status (`isAchieved`).

### Authentication, Security & Validation

* **User Attributes:** `firstName` (required), `lastName` (optional), `email` (required, unique), `password` (required, hashed with `bcryptjs`), `profilePicture` (optional), `mobileNumber` (optional), `baseCurrency` (default `PHP`).
* **Session Architecture:** Stateless JSON Web Token (JWT) workflow passed via `Authorization: Bearer <token>` and persisted client-side in `localStorage` (`ft_token` & `ft_user`) with automatic `401` session expiration handling.
* **Password Reset:** Direct in-app password reset (`POST /api/auth/reset-password`).
* **Third-Party Auth Ready:** Sparse `googleId` field supported on the `User` schema for future Google OAuth2 integration.
* **Backend Hardening:** `helmet` HTTP security headers, `10kb` JSON/URL-encoded body payload limit, recursive NoSQL operator sanitization (`sanitizeMiddleware.js`), route parameter ObjectId validation & payload validation (`validateMiddleware.js`), and Redis-backed rate limiters (`authLimiter`: 10 req / 15 min on `/api/auth`; `apiLimiter`: 120 req / 1 min on `/api`).

### Dashboard, Analytics & UI/UX

* **Theme Switcher:** Live Light & Dark Mode toggle (`data-bs-theme="light" | "dark"`) persisted in `localStorage` (`ft_theme`).
* **Visual Design:** Soft modern Indigo/Violet color palette (`#4648d4` primary, `#6b38d4` secondary, `#f8f9ff` light surface, `#0f111a` dark surface), Plus Jakarta Sans typography with tabular numerals, soft pastel badges for Income/Expenses, and `16px` rounded cards.
* **Responsive Navigation:** Glassmorphic Top Navbar with full navigation links on tablet/desktop (`>= 768px`) and fixed Bottom Tab Bar on mobile screens (`< 768px`).
* **Summary KPIs:** Available Spendable Balance, Total Net Balance, Monthly Income, Monthly Expenses, Net Monthly Savings, and live Redis cache status indicator (`HIT`/`MISS`).
* **Charts:** Theme-aware 6-Month Cashflow trend bar chart (`CashflowChart.jsx`) and Current Month Expense Category Breakdown doughnut chart (`CategoryDoughnutChart.jsx`) built with Chart.js (`react-chartjs-2`).
* **Filtering Presets & CSV Export:** `this_month`, `last_month`, `ytd`, `all`, type/account filters, and client-side `.csv` generator (`exportCsv.js`).

---

## 3. Technology Stack & Installed Dependencies

### Backend (`backend/` / `financeTrackerAPI/`)

* **Runtime:** Node.js (v18+)
* **Web Framework:** Express.js (`v4.19.2`)
* **Database Engine:** MongoDB Atlas via Mongoose ODM (`v8.5.1`)
* **In-Memory Cache & Limiter:** Redis (`v4.7.0`), `rate-limit-redis` (`v4.x`)
* **Authentication & Security:** `bcryptjs` (`v2.4.3`), `jsonwebtoken` (`v9.0.2`), `helmet`, `cors` (`v2.8.5`, `exposedHeaders: ['X-Cache']`), `express-rate-limit` (`v7.3.1`)
* **Environment & Lifecycle:** `dotenv` (`v16.4.5`), `nodemon` (`v3.1.4`)

### Frontend (`frontend/`)

* **Framework & Bundler:** React.js + Vite (configured on port `3000`)
* **Routing:** `react-router-dom`
* **UI Framework & Icons:** `bootstrap` (v5.3+), `bootstrap-icons`
* **HTTP Client:** `axios`
* **Notifications:** `sweetalert2`
* **Visualizations:** `chart.js`, `react-chartjs-2`

---

## 4. Architecture & System Design Decisions

1. **Non-Containerized Native/Cloud Infrastructure:**
* Connects directly to MongoDB Atlas cluster and native/cloud Redis server without Docker.


2. **Port Allocation & CORS Alignment:**
* Backend runs on port `4000` (`PORT=4000`), Frontend runs on port `3000` (`CLIENT_URL=http://localhost:3000`), with `exposedHeaders: ['X-Cache']` enabled so the React client can inspect Redis cache hits.


3. **Redis Connection Serialization & Fail-Open Caching:**
* `config/redis.js` guards connections via a shared `connectionPromise`, and `rateLimiter.js` awaits `connectRedis()` inside `sendCommand` to prevent `ClientClosedError` race conditions at startup.
* `cacheService.js` scopes keys per user (`ft:<domain>:<userId>[:<query>]`) and fails open to MongoDB if Redis is temporarily unavailable.


4. **Mongoose 8+ Async Hooks:**
* `pre('save')` hooks in `User.js` and `Goal.js` use Promise-based execution without `next()` callbacks.


5. **Normalized Base Currency Conversion:**
* Transactions persist both original currency amounts and normalized base values (`amountInBase`) based on `exchangeRateToBase` recorded at entry time.


6. **Account Balance Integrity:**
* `transactionController.js` manages balance adjustments and reverse rollbacks on creation, modification (including account reassignment), and deletion. `accountController.js` blocks deletion if transactions remain linked.


7. **Standardized Response Envelope:**
* All endpoints return `{ success, message, data, meta }` via `apiResponse.js`.



---

## 5. Complete Folder Structure

```text
finance-tracker/
├── PROJECT_CONTEXT.md                  # [Complete] Master project state & architecture handover
├── README.md                           # [Complete] Full repository setup, API & testing guide
├── backend/ (financeTrackerAPI/)       # [Complete]
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                   # Mongoose Atlas connection
│   │   │   └── redis.js                # Redis client with shared connectionPromise
│   │   ├── constants/
│   │   │   ├── categories.js           # Default income & expense categories
│   │   │   └── currencies.js           # Supported currencies & PHP default
│   │   ├── controllers/
│   │   │   ├── authController.js       # Register, login, direct password reset
│   │   │   ├── userController.js       # Get & update profile + cache invalidation
│   │   │   ├── accountController.js    # Accounts CRUD, balances + cache invalidation
│   │   │   ├── transactionController.js# Transactions CRUD, balance sync + cache invalidation
│   │   │   ├── budgetController.js     # Monthly budgets CRUD & spending stats
│   │   │   ├── goalController.js       # Savings goals CRUD & contributions
│   │   │   └── dashboardController.js  # KPIs, category breakdown, 6-mo cashflow
│   │   ├── middleware/
│   │   │   ├── errorMiddleware.js      # 404 & global exception interceptors
│   │   │   ├── authMiddleware.js       # JWT Bearer verification (protect)
│   │   │   ├── cacheMiddleware.js      # Redis cache-aside middleware (X-Cache)
│   │   │   ├── rateLimiter.js          # Redis-backed authLimiter & apiLimiter
│   │   │   ├── sanitizeMiddleware.js   # Recursive NoSQL operator sanitizer
│   │   │   └── validateMiddleware.js   # Request body & ObjectId parameter validators
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Account.js
│   │   │   ├── Transaction.js
│   │   │   ├── Budget.js
│   │   │   └── Goal.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   ├── accountRoutes.js
│   │   │   ├── transactionRoutes.js
│   │   │   ├── budgetRoutes.js
│   │   │   ├── goalRoutes.js
│   │   │   └── dashboardRoutes.js
│   │   ├── services/
│   │   │   ├── recurringService.js     # Recurring schedule evaluator & spawner
│   │   │   └── cacheService.js         # Redis get/set/pattern-del helpers
│   │   ├── utils/
│   │   │   ├── apiResponse.js          # Standard API response factory
│   │   │   └── generateToken.js        # JWT token signer
│   │   ├── app.js                      # Express pipeline, Helmet, CORS & route mounts
│   │   └── server.js                   # Server entry & graceful shutdown
│   ├── verify-api.js                   # Automated E2E API smoke-test script
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── frontend/                           # [Complete]
    ├── index.html                      # Plus Jakarta Sans font & data-bs-theme
    ├── vite.config.js                  # Configured on port 3000
    ├── .env
    ├── .env.example
    ├── package.json
    └── src/
        ├── api/
        │   ├── axiosInstance.js        # JWT request interceptor & 401 handler
        │   ├── authApi.js              # Register, login, reset-password, profile APIs
        │   ├── accountApi.js           # Accounts CRUD API wrapper
        │   ├── transactionApi.js       # Transactions & categories API wrapper
        │   ├── budgetApi.js            # Monthly budgets API wrapper
        │   ├── goalApi.js              # Savings goals & contribute API wrapper
        │   └── dashboardApi.js         # Dashboard summary API + X-Cache reader
        ├── components/
        │   ├── common/
        │   │   ├── TopNavbar.jsx       # Glassmorphic top nav + theme toggle + user badge
        │   │   ├── BottomNavbar.jsx    # Mobile fixed bottom navigation bar (< 768px)
        │   │   ├── AppLayout.jsx       # Master shell container
        │   │   ├── ProtectedRoute.jsx  # Private route guard
        │   │   ├── LoadingSpinner.jsx  # Indigo loading indicator
        │   │   └── ErrorBoundary.jsx   # React runtime render error recovery UI
        │   └── dashboard/
        │       ├── CashflowChart.jsx         # Theme-aware 6-month Bar Chart (Chart.js)
        │       └── CategoryDoughnutChart.jsx # Theme-aware Expense Doughnut Chart (Chart.js)
        ├── context/
        │   ├── ThemeContext.jsx        # Light/Dark theme state & localStorage
        │   └── AuthContext.jsx         # Auth session state & profile actions
        ├── hooks/
        │   └── useAlert.js             # Theme-aware SweetAlert2 wrapper
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── ResetPassword.jsx
        │   ├── Profile.jsx             # Live profile editing wired to backend
        │   ├── Dashboard.jsx           # Live KPIs, Chart.js graphs, recent tx & budgets
        │   ├── Transactions.jsx        # Full CRUD, filters, recurring & CSV export
        │   ├── Accounts.jsx            # Full CRUD & spendable vs total balance cards
        │   ├── Budgets.jsx             # Monthly category caps & progress bars
        │   ├── Goals.jsx               # Savings goals CRUD & deposit/withdraw controls
        │   └── NotFound.jsx            # Styled 404 recovery screen
        ├── styles/
        │   └── theme.css               # Stitch Indigo/Violet Light & Dark design tokens
        ├── utils/
        │   ├── formatters.js           # Currency (₱) & Date formatters
        │   └── exportCsv.js            # Client-side CSV generator & downloader
        ├── App.jsx                     # ErrorBoundary, Public/Protected routes & 404 fallback
        └── main.jsx                    # Bootstrap CSS, Icons & theme.css entry

```

---

## 6. Database Models & API Endpoints Summary

### Models

* **`User`**: `firstName`, `lastName`, `email`, `password` (`select: false`), `profilePicture`, `mobileNumber`, `baseCurrency` (default `'PHP'`), `googleId`.
* **`Account`**: `user`, `name`, `accountType`, `currency`, `balance`, `includeInAvailableBalance`, `color`.
* **`Transaction`**: `user`, `account`, `type` (`income`|`expense`), `category`, `categoryDetails`, `amount`, `currency`, `exchangeRateToBase`, `amountInBase`, `transactionDate`, `description`, `isRecurring`, `recurringFrequency`, `nextOccurrence`.
* **`Budget`**: `user`, `category`, `monthlyLimit`, `month`, `year`.
* **`Goal`**: `user`, `title`, `targetAmount`, `currentAmount`, `targetDate`, `isAchieved`.

### Endpoints

* `GET /api/health`
* `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/reset-password`
* `GET /api/users/profile` *(Cached 3600s)*, `PUT /api/users/profile`
* `POST /api/accounts`, `GET /api/accounts`, `GET /api/accounts/:id`, `PUT /api/accounts/:id`, `DELETE /api/accounts/:id`
* `GET /api/transactions/categories`, `POST /api/transactions`, `GET /api/transactions` *(Cached 600s)*, `GET /api/transactions/:id`, `PUT /api/transactions/:id`, `DELETE /api/transactions/:id`
* `POST /api/budgets`, `GET /api/budgets`, `GET /api/budgets/:id`, `DELETE /api/budgets/:id`
* `POST /api/goals`, `GET /api/goals`, `GET /api/goals/:id`, `PUT /api/goals/:id`, `PATCH /api/goals/:id/contribute`, `DELETE /api/goals/:id`
* `GET /api/dashboard/summary` *(Cached 900s)*

---

## 7. Environment Variables Specification

### Backend (`backend/.env`)

| Variable | Description | Example / Default |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | Backend server port | `4000` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:3000` |
| `MONGO_URI` | MongoDB Atlas URI | `mongodb+srv://...` |
| `REDIS_URL` | Redis server URI | `redis://localhost:6379` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `your_jwt_secret_key` |
| `JWT_EXPIRE` | Token lifetime | `30d` |

### Frontend (`frontend/.env`)

| Variable | Description | Example / Default |
| --- | --- | --- |
| `VITE_API_URL` | Backend API base endpoint | `http://localhost:4000/api` |

---

## 8. Final Project Status

* **Completed Phases:** Phases 1 through 12 (100% complete).
* **Documentation:** `README.md` and `PROJECT_CONTEXT.md` finalized.
* **Verification Tooling:** `backend/verify-api.js` E2E smoke test and `frontend` production build verified.
* **Known Issues / Bugs:** None.
* **Optional Future Enhancements:**
* Cloud deployment (e.g., Render/Railway for Express API + Vercel/Netlify for React Vite build + Upstash Redis).
* Google OAuth2 sign-in integration using the existing `googleId` field on `User`.