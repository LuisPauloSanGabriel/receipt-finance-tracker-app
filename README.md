```markdown
# Receipts! — Personal Finance Tracker

A full-stack Personal Finance Tracker web application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js) and powered by **Redis** for high-speed caching and distributed rate limiting.

Receipts! enables users to track income and expenses across multiple wallets/accounts, segregate liquid spendable funds from locked savings, enforce monthly category spending limits, monitor savings goals, automate recurring bills, export ledger data to CSV, and visualize financial trends with a live **Light & Dark Mode** interface.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Architecture & Design Decisions](#system-architecture--design-decisions)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Frontend Setup](#3-frontend-setup)
- [Environment Variables](#environment-variables)
- [API Endpoints Reference](#api-endpoints-reference)
- [Verification & Testing](#verification--testing)
- [License](#license)

---

## Key Features

### Financial Modeling & Multi-Account Engine
- **Multi-Account Management:** Create and manage distinct financial accounts (`Cash`, `Bank Account`, `Savings`, `Digital Wallet`, `Credit Card`, `Other`) with custom color badges.
- **Liquid Spendable Segregation:** Toggle `includeInAvailableBalance` per account to compute your **Available Spendable Balance** independently of long-term or locked savings.
- **Atomic Balance Synchronization:** Creating, editing, reassigning across accounts, or deleting a transaction automatically recalculates or rolls back linked account balances.
- **Multi-Currency Support:** Defaults to Philippine Peso (`PHP`), with support for `USD`, `EUR`, `GBP`, `JPY`, and `SGD`. Transactions store `exchangeRateToBase` and normalized `amountInBase` at entry time so historical reporting remains immune to exchange rate fluctuations.
- **Custom Category Details:** Predefined income and expense categories, plus an `"Others"` category that dynamically prompts for custom descriptive details (`categoryDetails`).
- **Recurring Transactions:** Schedule `daily`, `weekly`, `monthly`, or `yearly` recurring entries that automatically generate transactions and update account balances when due.

### Budgets, Goals & Analytics
- **Monthly Category Budgets:** Set monthly spending caps per expense category with real-time progress bars and threshold status indicators (`safe`, `warning` at ≥80%, `exceeded` at ≥100%).
- **Savings Goals:** Track target milestones with optional deadlines, quick deposit/withdrawal controls, and automatic achievement status (`isAchieved`).
- **Interactive Dashboard (Chart.js):**
  - KPI Summary Cards (*Available Spendable Balance*, *Total Net Balance*, *Monthly Income*, *Monthly Expenses*).
  - **6-Month Cashflow Bar Chart** comparing monthly income vs. expenses.
  - **Monthly Expense Breakdown Doughnut Chart** by category.
- **Ledger Filtering & CSV Export:** Filter transactions by preset period (`This Month`, `Last Month`, `Year to Date`, `All Time`), type, or account, and export filtered records directly to `.csv`.

### UI/UX, Performance & Security
- **Dual Light & Dark Theme Switcher:** Soft modern Indigo/Violet design system built with Bootstrap 5 (`data-bs-theme="light" | "dark"`), Plus Jakarta Sans typography, tabular numerals, and pastel income/expense badges.
- **Responsive Navigation:** Glassmorphic Top Navbar on tablets and desktops (`>= 768px`) that transitions to a thumb-friendly Fixed Bottom Tab Bar on mobile screens (`< 768px`).
- **Redis Cache-Aside Layer:** Caches dashboard summaries (`900s`), filtered transaction lists (`600s`), and user profiles (`3600s`) with `X-Cache: HIT / MISS` headers and automatic pattern-based invalidation on writes.
- **Security Hardening:** Stateless JWT authentication, `bcryptjs` password hashing, Redis-backed rate limiters (`rate-limit-redis`), `helmet` HTTP security headers, `10kb` payload size limits, and recursive NoSQL operator sanitization.

---

## Tech Stack

### Backend
- **Runtime & Framework:** Node.js (v18+), Express.js
- **Database:** MongoDB Atlas via Mongoose ODM (v8+)
- **Caching & Rate Limiting:** Redis (v4+), `express-rate-limit`, `rate-limit-redis`
- **Security & Auth:** `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`

### Frontend
- **Framework & Build Tool:** React.js, Vite
- **Routing:** `react-router-dom`
- **Styling & Icons:** Bootstrap 5.3+, Bootstrap Icons
- **Data Visualization:** Chart.js, `react-chartjs-2`
- **HTTP & Alerts:** Axios, SweetAlert2

---

## System Architecture & Design Decisions

1. **Separated Client & API Ports:** Backend runs on `http://localhost:4000` and frontend runs on `http://localhost:3000` with explicit CORS origin and `X-Cache` header exposure.
2. **Fail-Open Redis Caching:** Cache keys are namespaced per user (`ft:<domain>:<userId>[:<query>]`). If Redis is temporarily unreachable, requests fall back cleanly to MongoDB without disrupting user workflows.
3. **Serialized Redis Startup:** A shared connection promise ensures rate-limiter stores await an open Redis socket before registering Lua scripts.
4. **Standardized JSON Response Envelope:** Every REST endpoint returns a uniform structure:
   ```json
   {
     "success": true,
     "message": "Human-readable status message",
     "data": {},
     "meta": null
   }

```

---

## Project Structure

```text
finance-tracker/
├── PROJECT_CONTEXT.md
├── README.md
├── backend/ (financeTrackerAPI/)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                     # MongoDB Atlas connection
│   │   │   └── redis.js                  # Redis client & connection guard
│   │   ├── constants/
│   │   │   ├── categories.js             # System income & expense categories
│   │   │   └── currencies.js             # Supported currencies & PHP default
│   │   ├── controllers/
│   │   │   ├── authController.js         # Register, login, direct password reset
│   │   │   ├── userController.js         # Profile retrieval & updates
│   │   │   ├── accountController.js      # Accounts CRUD & spendable balance sum
│   │   │   ├── transactionController.js  # Transactions CRUD, balance sync & filters
│   │   │   ├── budgetController.js       # Monthly budgets CRUD & spending metrics
│   │   │   ├── goalController.js         # Savings goals CRUD & contributions
│   │   │   └── dashboardController.js    # KPIs, category breakdown & 6-mo cashflow
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js         # JWT Bearer token verification
│   │   │   ├── cacheMiddleware.js        # Redis cache-aside interceptor
│   │   │   ├── errorMiddleware.js        # 404 & global error handler
│   │   │   ├── rateLimiter.js            # Redis-backed auth & API rate limiters
│   │   │   ├── sanitizeMiddleware.js     # Recursive NoSQL operator sanitizer
│   │   │   └── validateMiddleware.js     # Request body & ObjectId validators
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
│   │   │   ├── cacheService.js           # Redis get/set/pattern invalidation
│   │   │   └── recurringService.js       # Recurring schedule evaluator & spawner
│   │   ├── utils/
│   │   │   ├── apiResponse.js            # Standard API response factory
│   │   │   └── generateToken.js          # JWT generator
│   │   ├── app.js                        # Express middleware & route configuration
│   │   └── server.js                     # Server entry point & graceful shutdown
│   ├── verify-api.js                     # Automated E2E API smoke-test script
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    ├── package.json
    └── src/
        ├── api/                          # Axios instance & domain API modules
        ├── components/
        │   ├── common/                   # Navbars, AppLayout, ProtectedRoute, ErrorBoundary
        │   └── dashboard/                # CashflowChart & CategoryDoughnutChart
        ├── context/                      # AuthContext & ThemeContext
        ├── hooks/                        # SweetAlert2 themed wrapper (useAlert)
        ├── pages/                        # Dashboard, Transactions, Accounts, Budgets, Goals, Profile, Auth
        ├── styles/                       # theme.css (Light & Dark Indigo/Violet design tokens)
        ├── utils/                        # Currency/date formatters & CSV exporter
        ├── App.jsx
        └── main.jsx

```

---

## Prerequisites

* **Node.js** `v18.0.0` or higher
* **npm** `v9.0.0` or higher
* **MongoDB Atlas** cluster (or local MongoDB instance)
* **Redis** server (local native installation or cloud Redis instance)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd finance-tracker

```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env

```

Update `.env` with your MongoDB Atlas URI, Redis URL, and JWT secret, then start the server:

```bash
npm run dev

```

The API server will start on **`http://localhost:4000`**.

### 3. Frontend Setup

Open a second terminal window:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev

```

The React application will launch on **`http://localhost:3000`**.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development` | `production`) | `development` |
| `PORT` | Port for the Express API server | `4000` |
| `CLIENT_URL` | Allowed CORS origin for the frontend | `http://localhost:3000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<user>:<pass>@cluster.mongodb.net/receipts!` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | Cryptographic secret for signing JWTs | `replace_with_strong_random_secret` |
| `JWT_EXPIRE` | JWT expiration timeframe | `30d` |

### Frontend (`frontend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the backend REST API | `http://localhost:4000/api` |

---

## API Endpoints Reference

### System

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Check API health, timestamp, and uptime |

### Authentication & User Profile

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate user and return JWT |
| `POST` | `/api/auth/reset-password` | Public (Rate-limited) | Direct in-app password reset |
| `GET` | `/api/users/profile` | Private (Cached) | Get authenticated user profile |
| `PUT` | `/api/users/profile` | Private | Update user details or base currency |

### Accounts

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/accounts` | Private | Create a new wallet or bank account |
| `GET` | `/api/accounts` | Private | List all accounts + spendable & total balances |
| `GET` | `/api/accounts/:id` | Private | Retrieve a single account by ID |
| `PUT` | `/api/accounts/:id` | Private | Update account details or spendable flag |
| `DELETE` | `/api/accounts/:id` | Private | Delete account (blocked if transactions exist) |

### Transactions

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/transactions/categories` | Private | Get system income and expense categories |
| `POST` | `/api/transactions` | Private | Record transaction & update account balance |
| `GET` | `/api/transactions` | Private (Cached) | Spawn due recurring items & list filtered entries |
| `GET` | `/api/transactions/:id` | Private | Retrieve a single transaction by ID |
| `PUT` | `/api/transactions/:id` | Private | Update transaction & synchronize account balance |
| `DELETE` | `/api/transactions/:id` | Private | Delete transaction & roll back account balance |

### Budgets & Savings Goals

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/budgets` | Private | Create or update a monthly category budget |
| `GET` | `/api/budgets` | Private | List budgets enriched with monthly spending stats |
| `GET` | `/api/budgets/:id` | Private | Retrieve a single budget with live stats |
| `DELETE` | `/api/budgets/:id` | Private | Delete a monthly budget |
| `POST` | `/api/goals` | Private | Create a new savings goal |
| `GET` | `/api/goals` | Private | List all savings goals with progress percentage |
| `GET` | `/api/goals/:id` | Private | Retrieve a single savings goal |
| `PUT` | `/api/goals/:id` | Private | Update savings goal details |
| `PATCH` | `/api/goals/:id/contribute` | Private | Deposit or withdraw funds toward a goal |
| `DELETE` | `/api/goals/:id` | Private | Delete a savings goal |

### Dashboard Analytics

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/summary` | Private (Cached) | Aggregate KPIs, category breakdown, 6-mo cashflow & recent activity |

---

## Verification & Testing

### Automated Backend End-to-End Smoke Test

With the backend server running on port `4000`, run the included E2E verification script:

```bash
cd backend
node verify-api.js

```

This script verifies health status, user registration, spendable vs. total account balances, transaction balance deductions and rollbacks, monthly budgets, goal achievements, and Redis `X-Cache: MISS` → `X-Cache: HIT` caching.

### Frontend Production Build Check

```bash
cd frontend
npm run build

```

---

## License

This project is open-source and available under the [MIT License](https://www.google.com/search?q=LICENSE).

```

```