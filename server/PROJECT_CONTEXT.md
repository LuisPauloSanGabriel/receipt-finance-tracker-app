Here is the updated **`PROJECT_CONTEXT.md`** reflecting the completion of **Phase 7** and the entire Backend API.

Below the handover document, I have also prepared a complete, ready-to-paste **Google Stitch UI Design Prompt** tailored specifically to our exact data structures, Bootstrap architecture, KPIs, and Chart.js visualizations so you can generate high-converting UI screens right away.

---

# `PROJECT_CONTEXT.md`

## 1. Project Overview

A full-stack Personal Finance Tracker web application built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and powered by Redis for caching and rate limiting. The platform enables users to log and monitor income and expenses across distinct accounts/wallets, observe real-time spendable balances, set category-based monthly spending limits, monitor savings goals, schedule recurring bills, and view financial visualizations.

---

## 2. Functional Requirements

### Core Transactions & Financial Modeling

* **Transaction Types:** Income and Expense.
* **Account Model:** Multi-account architecture (`Cash`, `Bank Account`, `Savings`, `Digital Wallet`, `Credit Card`, `Other`).
* **Available Balance Toggle:** Every account includes an `includeInAvailableBalance` boolean to calculate liquid/spendable balance independently of locked or long-term savings.
* **Account Balance Synchronization:**
* Creating an expense deducts from the linked account balance; income credits it.
* Updating or deleting a transaction automatically rolls back the prior amount and recalculates the linked account balance (including cross-account switches).


* **Categories:** Default system categories for both Income and Expenses, plus an `"Others"` category supported by custom descriptive notes (`categoryDetails`).
* **Currencies:** Base currency default is Philippine Peso (`PHP`), with support for major global currencies (`USD`, `EUR`, `GBP`, `JPY`, `SGD`). Transactions compute and store `exchangeRateToBase` and `amountInBase` at write time so aggregations remain fast and unaffected by exchange rate changes.
* **Recurring Transactions:** Supports automated scheduling with frequency intervals (`daily`, `weekly`, `monthly`, `yearly`), tracking `nextOccurrence`, and automatically spawning due entries upon read.

### Budgets & Goals

* **Monthly Budgets:** Spending limits assigned per expense category, scoped to specific months and years, dynamically enriched with actual monthly spent amounts, remaining balance, percentage consumed, and status thresholds (`safe`, `warning` at ≥80%, `exceeded` at ≥100%).
* **Savings Goals:** Target amounts, accumulated savings, optional deadlines, dedicated contribution/withdrawal endpoint, progress percentage calculation, and automated completion status (`isAchieved`).

### Authentication & User Profiles

* **User Attributes:** `firstName` (required), `lastName` (optional), `email` (required, unique), `password` (required, hashed), `profilePicture` (optional), `mobileNumber` (optional), `baseCurrency` (default `PHP`).
* **Session Architecture:** Stateless JSON Web Token (JWT) workflow passed in the `Authorization: Bearer <token>` header and persisted client-side in `localStorage`.
* **Password Reset:** Direct in-app password reset (no external email service dependency).
* **Third-Party Auth:** Google OAuth2 integration support (via `googleId` sparse field).

### Dashboard & Analytics

* **Summary KPIs:** Available Spendable Balance, Total Balance, Monthly Income, Monthly Expenses, Net Monthly Savings.
* **Charts:** 6-Month Cashflow trend bar chart and Current Month Expense Category Breakdown doughnut chart (Chart.js).
* **Filtering Presets:** `this_month`, `last_month`, `ytd`, `all`.
* **Data Export:** Client-side CSV generator.

### Performance & Security Strategy

* **Redis Caching:** Cache-aside middleware (`X-Cache: HIT / MISS`) for Dashboard summary (`900s` TTL), Transaction lists (`600s` TTL), and User profiles (`3600s` TTL) with automated pattern-based invalidation upon write mutations.
* **Rate Limiting:** Redis-backed rate limiters (`authLimiter`: 10 req / 15 min on `/api/auth`; `apiLimiter`: 120 req / 1 min on `/api`).

---

## 3. Technology Stack & Installed Dependencies

### Backend (Completed)

* **Runtime:** Node.js (v18+)
* **Web Framework:** Express.js (`v4.19.2`)
* **Database Engine:** MongoDB Atlas via Mongoose ODM (`v8.5.1`)
* **In-Memory Cache & Limiter:** Redis (`v4.7.0`), `rate-limit-redis` (`v4.x`)
* **Authentication & Security:** `bcryptjs` (`v2.4.3`), `jsonwebtoken` (`v9.0.2`), `cors` (`v2.8.5`, `exposedHeaders: ['X-Cache']`), `express-rate-limit` (`v7.3.1`)
* **Environment & Lifecycle:** `dotenv` (`v16.4.5`), `nodemon` (`v3.1.4`)

### Frontend (Upcoming - Phase 8+)

* **Library:** React.js
* **UI Framework & Icons:** Bootstrap, Bootstrap Icons
* **HTTP Client:** Axios
* **Notifications:** SweetAlert2
* **Visualizations:** Chart.js, react-chartjs-2

---

## 4. Architecture & System Design Decisions

1. **Non-Containerized Native/Cloud Infrastructure:**
* App connects directly to MongoDB Atlas cluster and native/cloud Redis server without Docker.


2. **Dedicated Server Port:**
* Backend runs on port `4000` (`PORT=4000`) to avoid local collisions with React's default port `3000`.


3. **Mongoose 8+ Async Hooks:**
* `pre('save')` hooks in `User.js` and `Goal.js` use Promise-based execution without `next()` callbacks to conform with Mongoose 8 behavior.


4. **Normalized Base Currency Conversion:**
* Transactions persist both original currency amounts and normalized base values (`amountInBase`) based on `exchangeRateToBase` recorded at entry time.


5. **Account Balance Integrity:**
* `transactionController.js` manages balance adjustments and reverse rollbacks on creation, modification (including account reassignment), and deletion. `accountController.js` prevents deleting an account while linked transactions exist.


6. **Fail-Open Redis Caching & Namespacing:**
* Keys follow `ft:<domain>:<userId>[:<query>]`. Cache errors fall back gracefully to MongoDB.


7. **Standardized Response Envelope:**
* All endpoints return a uniform JSON schema via `apiResponse.js`:
```json
{
  "success": true,
  "message": "Human readable status message",
  "data": {},
  "meta": null
}

```




8. **Centralized Error Interceptor:**
* `errorMiddleware.js` handles 404 paths, Mongoose `CastError` (invalid ObjectId), `code: 11000` (duplicate key constraint), and `ValidationError`.



---

## 5. Complete Folder Structure

```text
finance-tracker/
├── PROJECT_CONTEXT.md
├── backend/ (financeTrackerAPI/)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                   # [Implemented] Mongoose Atlas connection
│   │   │   └── redis.js                # [Implemented] Redis client and event hooks
│   │   ├── constants/
│   │   │   ├── categories.js           # [Implemented] Default income & expense categories
│   │   │   └── currencies.js           # [Implemented] Supported currencies & PHP default
│   │   ├── controllers/
│   │   │   ├── authController.js       # [Implemented] Register, login, direct password reset
│   │   │   ├── userController.js       # [Implemented] Get & update profile + cache invalidation
│   │   │   ├── accountController.js    # [Implemented] Accounts CRUD, balances + cache invalidation
│   │   │   ├── transactionController.js# [Implemented] Transactions CRUD, balance sync + cache invalidation
│   │   │   ├── budgetController.js     # [Implemented] Monthly budgets CRUD & spending stats
│   │   │   ├── goalController.js       # [Implemented] Savings goals CRUD & contributions
│   │   │   └── dashboardController.js  # [Implemented] KPIs, category breakdown, 6-mo cashflow
│   │   ├── middleware/
│   │   │   ├── errorMiddleware.js      # [Implemented] 404 & global exception interceptors
│   │   │   ├── authMiddleware.js       # [Implemented] JWT Bearer verification (protect)
│   │   │   ├── cacheMiddleware.js      # [Implemented] Redis cache-aside middleware (X-Cache)
│   │   │   └── rateLimiter.js          # [Implemented] Redis-backed authLimiter & apiLimiter
│   │   ├── models/
│   │   │   ├── User.js                 # [Implemented] User schema, bcrypt hooks & methods
│   │   │   ├── Account.js              # [Implemented] Account schema & compound unique index
│   │   │   ├── Transaction.js          # [Implemented] Transaction schema & base conversion
│   │   │   ├── Budget.js               # [Implemented] Monthly budget schema & compound index
│   │   │   └── Goal.js                 # [Implemented] Goal schema & auto-achievement hook
│   │   ├── routes/
│   │   │   ├── authRoutes.js           # [Implemented] /api/auth (with authLimiter)
│   │   │   ├── userRoutes.js           # [Implemented] /api/users (with cacheResponse)
│   │   │   ├── accountRoutes.js        # [Implemented] /api/accounts
│   │   │   ├── transactionRoutes.js    # [Implemented] /api/transactions (with cacheResponse)
│   │   │   ├── budgetRoutes.js         # [Implemented] /api/budgets
│   │   │   ├── goalRoutes.js           # [Implemented] /api/goals
│   │   │   └── dashboardRoutes.js      # [Implemented] /api/dashboard (with cacheResponse)
│   │   ├── services/
│   │   │   ├── recurringService.js     # [Implemented] Recurring schedule evaluator & spawner
│   │   │   └── cacheService.js         # [Implemented] Redis get/set/pattern-del helpers
│   │   ├── utils/
│   │   │   ├── apiResponse.js          # [Implemented] Standard API response factory
│   │   │   └── generateToken.js        # [Implemented] JWT token signer
│   │   ├── app.js                      # [Implemented] Express pipeline, CORS & route mounts
│   │   └── server.js                   # [Implemented] Server entry & graceful shutdown
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
└── frontend/                           # [Pending Phase 8+]

```

---

## 6. Database Models & Schema Specifications

### `User`

* **Fields:** `firstName` (required), `lastName`, `email` (required, unique, lowercase), `password` (required, min 6, `select: false`), `profilePicture`, `mobileNumber`, `baseCurrency` (enum `SUPPORTED_CURRENCIES`, default `'PHP'`), `googleId` (sparse).
* **Hooks & Methods:** `pre('save')` Promise-based bcrypt password hashing; `comparePassword(enteredPassword)`.

### `Account`

* **Fields:** `user` (ref `User`, indexed), `name` (required), `accountType` (`Cash`, `Bank Account`, `Savings`, `Digital Wallet`, `Credit Card`, `Other`), `currency` (default `'PHP'`), `balance` (default `0`), `includeInAvailableBalance` (default `true`), `color` (default `'#198754'`).
* **Indexes:** Compound unique `{ user: 1, name: 1 }`.

### `Transaction`

* **Fields:** `user` (ref `User`), `account` (ref `Account`), `type` (`'income'` | `'expense'`), `category` (validated against `EXPENSE_CATEGORIES` / `INCOME_CATEGORIES`), `categoryDetails`, `amount` (> 0), `currency`, `exchangeRateToBase` (default `1.0`), `amountInBase`, `transactionDate`, `description`, `isRecurring`, `recurringFrequency` (`'daily'`, `'weekly'`, `'monthly'`, `'yearly'`, `'none'`), `nextOccurrence`.
* **Indexes:** `{ user: 1, transactionDate: -1 }` and `{ user: 1, category: 1, transactionDate: -1 }`.

### `Budget`

* **Fields:** `user` (ref `User`), `category` (enum `EXPENSE_CATEGORIES`), `monthlyLimit` (min 1), `month` (1–12), `year` (2020–2100).
* **Indexes:** Compound unique `{ user: 1, category: 1, month: 1, year: 1 }`.

### `Goal`

* **Fields:** `user` (ref `User`), `title` (required), `targetAmount` (min 1), `currentAmount` (default `0`), `targetDate` (nullable), `isAchieved` (default `false`).
* **Hooks:** `pre('save')` sets `isAchieved = (this.currentAmount >= this.targetAmount)`.

---

## 7. API Endpoints

### Operational / System

* `GET /api/health` — Verifies server health, uptime, and operational readiness.

### Authentication & User

* `POST /api/auth/register` — Register new user and issue JWT *(Rate-limited)*.
* `POST /api/auth/login` — Authenticate user and issue JWT *(Rate-limited)*.
* `POST /api/auth/reset-password` — Direct in-app password reset *(Rate-limited)*.
* `GET /api/users/profile` — Retrieve logged-in user profile *(Protected, Redis-cached 3600s)*.
* `PUT /api/users/profile` — Update logged-in user profile & invalidate cache *(Protected)*.

### Accounts

* `POST /api/accounts` — Create wallet/account & invalidate cache *(Protected)*.
* `GET /api/accounts` — List user accounts + `totalBalance` and `availableSpendableBalance` *(Protected)*.
* `GET /api/accounts/:id` — Retrieve single account *(Protected)*.
* `PUT /api/accounts/:id` — Update account details & invalidate cache *(Protected)*.
* `DELETE /api/accounts/:id` — Delete account if no transactions are linked *(Protected)*.

### Transactions

* `GET /api/transactions/categories` — Retrieve default income & expense categories *(Protected)*.
* `POST /api/transactions` — Record transaction, update account balance & invalidate cache *(Protected)*.
* `GET /api/transactions` — Process due recurring transactions & list filtered entries (`?period=&type=&category=&account=`) *(Protected, Redis-cached 600s)*.
* `GET /api/transactions/:id` — Retrieve single transaction *(Protected)*.
* `PUT /api/transactions/:id` — Update transaction with automatic balance rollback & recalculation *(Protected)*.
* `DELETE /api/transactions/:id` — Delete transaction with automatic balance rollback *(Protected)*.

### Budgets

* `POST /api/budgets` — Create or update monthly category budget *(Protected)*.
* `GET /api/budgets` — List monthly budgets enriched with actual spending & status (`?month=&year=`) *(Protected)*.
* `GET /api/budgets/:id` — Retrieve single budget with live spending calculation *(Protected)*.
* `DELETE /api/budgets/:id` — Delete budget *(Protected)*.

### Savings Goals

* `POST /api/goals` — Create savings goal *(Protected)*.
* `GET /api/goals` — List goals with calculated `progressPercentage` *(Protected)*.
* `GET /api/goals/:id` — Retrieve single goal with calculated `progressPercentage` *(Protected)*.
* `PUT /api/goals/:id` — Update goal details *(Protected)*.
* `PATCH /api/goals/:id/contribute` — Add or withdraw funds toward a goal *(Protected)*.
* `DELETE /api/goals/:id` — Delete savings goal *(Protected)*.

### Dashboard Analytics

* `GET /api/dashboard/summary` — Aggregate KPIs, category doughnut breakdown, 6-month cashflow bar trend, and recent 5 transactions *(Protected, Redis-cached 900s)*.

---

## 8. Environment Variables Specification

| Variable | Description | Example / Default |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment mode | `development` |
| `PORT` | Backend server port | `4000` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:3000` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `your_jwt_secret_key` |
| `JWT_EXPIRE` | Token expiration duration | `30d` |

---

## 9. Current Status & Next Steps

### Completed Phases

* **Phase 1:** Requirements Gathering and Feature Planning
* **Phase 2:** System Architecture and Project Structure
* **Phase 3:** Backend Setup and Configuration
* **Phase 4:** Database Design and Mongoose Models
* **Phase 5:** Authentication and Authorization
* **Phase 6 (6A & 6B):** Finance Management API Development
* **Phase 7:** Redis Caching and Rate Limiting *(Backend Complete)*

### Pending Phases

* **Phase 8:** Frontend Setup and Layout *(Next)*
* **Phase 9:** Frontend and Backend Integration
* **Phase 10:** Dashboard and Financial Charts
* **Phase 11:** Validation, Error Handling, and Security
* **Phase 12:** Testing and Final Improvements

### Known Issues / Bugs

* None.

---

## Using Google Stitch for Your Frontend Design

Yes! **Google Stitch** (`stitch.withgoogle.com`) is a great tool for generating clean UI mockups and HTML/CSS layouts before we translate them into modular React + Bootstrap 5 components in Phase 8.

To get a design that maps 1-to-1 to our backend API without inventing extra features, copy and paste this prompt into **Google Stitch**:

> **Prompt for Google Stitch:**
> "Design a clean, modern, high-contrast personal finance tracker web application dashboard using a Bootstrap 5 layout aesthetic. Use a crisp light theme with subtle off-white background (`#F8FAFC`), pure white cards with soft borders, emerald green (`#10B981`) for income/positive balances, coral red (`#EF4444`) for expenses, and deep slate (`#0F172A`) for primary typography. Display Philippine Peso (`₱`) as the primary currency format.
> Include:
> 1. **Left Sidebar Navigation:** App logo ('PesoFlow' or 'FinTrack'), links for Dashboard, Transactions, Accounts & Wallets, Monthly Budgets, Savings Goals, and Profile Settings.
> 2. **Top Header Bar:** Page title ('Financial Overview'), user greeting ('Welcome back, Luis'), quick '+ Add Transaction' primary button, and user avatar dropdown.
> 3. **Top Row — 4 KPI Summary Cards:**
> * **Available Spendable Balance** (`₱45,250.00` — highlighted primary card with wallet icon)
> * **Total Net Balance** (`₱125,250.00` — across all accounts)
> * **Monthly Income** (`₱65,000.00` — green indicator)
> * **Monthly Expenses** (`₱19,750.00` — red indicator)
> 
> 
> 4. **Middle Row — 2 Data Visualization Cards (70% / 30% split):**
> * Left (70%): **6-Month Cashflow Bar Chart** comparing Monthly Income vs. Expenses (Jun to Nov 2026).
> * Right (30%): **Monthly Expense Breakdown Doughnut Chart** by category (Housing & Rent, Food & Dining, Utilities, Groceries, Transportation).
> 
> 
> 5. **Bottom Row — 2 Actionable Cards (60% / 40% split):**
> * Left (60%): **Recent Transactions Table** with Date, Category badge, Account pill (e.g., Cash Wallet, BDO Savings), Recurring icon indicator, Description, and color-coded Amount (`-₱450.00` / `+₱32,500.00`), plus 'Export CSV' and 'View All' links.
> * Right (40%): **Monthly Budget Progress Bars** showing category name, `₱spent / ₱limit`, and color-coded progress bars (green under 80%, amber warning at 80%+, red when exceeded)."
> 
> 
> 
> 

---

Go ahead and test that prompt in Google Stitch! When you're happy with the visual direction—or if you want to share screenshots/exported HTML/CSS styling preferences from Stitch—let me know and we will kick off **Phase 8: Frontend Setup and Layout**.