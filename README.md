# JapanPath Finance 🇯🇵

**JapanPath Finance** is a full-stack financial planning platform for people evaluating a move to Japan. It brings Japanese take-home salary estimates, city living-cost comparisons, scenario planning, relocation currency calculations, and personal expense tracking into one authenticated application.

<p align="center">
  <a href="https://japanpathfinance.vercel.app"><strong>Open the live application</strong></a>
  ·
  <a href="https://japanpath-finance.onrender.com/docs"><strong>Explore the API</strong></a>
</p>

> **Planning disclaimer:** JapanPath Finance is an educational planning tool, not tax, legal, immigration, or investment advice. Salary and cost-of-living figures are estimates based on documented assumptions and reference datasets. They are not official payroll quotations or guaranteed current market prices.

## Live deployment

| Component | Service | URL |
|---|---|---|
| Frontend | Vercel | [japanpathfinance.vercel.app](https://japanpathfinance.vercel.app) |
| Backend API | Render | [japanpath-finance.onrender.com](https://japanpath-finance.onrender.com) |
| Interactive API docs | FastAPI / Swagger | [OpenAPI documentation](https://japanpath-finance.onrender.com/docs) |
| Database | Neon PostgreSQL | Managed PostgreSQL; credentials are stored as deployment environment variables |

The Render free instance may sleep after a period without requests. Its first request after inactivity can take longer while the service starts. Neon free compute can also suspend when idle; stored database data persists.

## Features

1. **Salary & Take-Home Calculator** — estimates employee social-insurance contributions, income tax, resident tax, and take-home pay from annual gross salary, age, and prefecture.
2. **City Cost-of-Living Comparison** — compares reference monthly expenses for Tokyo, Osaka, and Fukuoka, with editable assumptions.
3. **Financial Scenario Comparison** — create, edit, analyse, and compare saved salary and expense scenarios.
4. **Relocation Currency Planning** — converts savings and relocation budgets into JPY using the Frankfurter exchange-rate API, calculates a financial buffer, and stores relocation plans.
5. **Personal Financial Overview** — track recurring weekly or monthly expenses, monthly take-home income, category totals, disposable income, and savings rate.

The Salary Calculator can send its calculated monthly take-home salary directly to Personal Finance.

## Architecture

```text
React + TypeScript + Vite (Vercel)
              |
              | HTTPS / JSON + JWT
              v
      FastAPI backend (Render)
              |
              | SQLAlchemy / Psycopg
              v
     PostgreSQL database (Neon)

External service: Frankfurter exchange-rate API
```

## Technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Recharts
- **Backend:** Python, FastAPI, Pydantic
- **Database:** PostgreSQL, SQLAlchemy, Psycopg 3
- **Migrations:** Alembic
- **Authentication:** JWT access tokens and Argon2 password hashing
- **External data:** Frankfurter API for currency exchange rates
- **Testing:** Pytest, TypeScript compiler, ESLint, Vite production build
- **Deployment:** Vercel, Render, Neon

## Repository structure

```text
JapanPath-Finance/
├── backend/
│   ├── alembic/              # Database migration configuration and revisions
│   ├── app/
│   │   ├── core/             # Configuration and security
│   │   ├── database/         # SQLAlchemy engine and sessions
│   │   ├── models/           # SQLAlchemy models
│   │   ├── routers/          # FastAPI endpoints
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   └── services/         # Business logic
│   ├── tests/                # Backend unit tests
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── public/
    └── src/
        ├── components/       # Feature dashboards and UI components
        ├── services/         # Backend API clients
        └── types/            # TypeScript data types
```

## Run locally

### Prerequisites

- Python 3.13+
- Node.js 22.12+ (or a compatible supported LTS release)
- npm
- PostgreSQL, or a hosted PostgreSQL connection string

### 1. Clone the repository

```bash
git clone https://github.com/UditP3/JapanPath-Finance.git
cd JapanPath-Finance
```

### 2. Configure the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and set your own values. For example:

```env
APP_NAME=JapanPath Finance API
APP_VERSION=1.0.0
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE
JWT_SECRET_KEY=REPLACE_WITH_A_LONG_RANDOM_SECRET
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_URL=http://localhost:5173
```

Create the database, then apply migrations and start the API:

```bash
alembic upgrade head
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

### 3. Configure the frontend

In a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Tests and quality checks

Backend unit tests:

```bash
cd backend
pytest -v
```

Frontend lint and production build:

```bash
cd frontend
npm run lint
npm run build
```

The project was validated with 34 passing backend tests and a successful TypeScript/Vite production build during development. Run the commands above after making changes to verify your local checkout.

## API overview

| Area | Main endpoints |
|---|---|
| Authentication | `/auth/register`, `/auth/login`, `/auth/me` |
| Salary | `POST /salary/calculate` |
| Cost of living | `/cost-of-living` |
| Currency | `GET /currency/rate` |
| Relocation calculator | `POST /relocation/calculate` |
| Saved relocation plans | `/relocation/plans` |
| Scenarios | `/scenarios` |
| Personal finance | `/finance/income`, `/finance/expenses`, `/finance/summary` |
| Health checks | `/health`, `/health/database` |

See the live [Swagger documentation](https://japanpath-finance.onrender.com/docs) for complete request and response schemas.

## Configuration

### Backend environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string using the Psycopg 3 SQLAlchemy scheme (`postgresql+psycopg://`) |
| `JWT_SECRET_KEY` | Secret used to sign access tokens; use a unique, high-entropy value in production |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime in minutes |
| `FRONTEND_URL` | Exact frontend origin allowed by CORS |
| `APP_NAME` | API display name |
| `APP_VERSION` | API version |

### Frontend environment variables

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Public base URL of the deployed backend API; this value is included in browser assets |

Never commit `.env` files, database passwords, or production secrets. Frontend variables prefixed with `VITE_` are public and must not contain secrets.

## Performance

The frontend uses route-like lazy loading for its feature dashboards and loads the salary deduction chart only when the chart is needed. This keeps charting and less frequently used modules out of the initial application bundle until the user opens them.

## Known limitations

- Salary calculations simplify payroll assumptions. Bonuses, dependents, employer-specific insurance arrangements, and individual deductions may change actual take-home pay.
- Resident tax is an estimate and may differ in the first year of residence and across individual circumstances.
- Cost-of-living figures are reference values, not live rental or spending quotes. Users should edit them to reflect their own situation.
- Currency conversion depends on the external Frankfurter service and its available reference rates.
- Free hosting tiers can introduce cold starts or compute suspension after inactivity.
- The application is intended for planning and demonstration; verify important financial decisions with official sources or qualified professionals.

## Deployment configuration

- **Frontend (Vercel):** connect the GitHub repository, set the root directory to `frontend`, use `npm run build`, output directory `dist`, and configure `VITE_API_BASE_URL` with the Render API origin.
- **Backend (Render):** set the root directory to `backend`; build with `pip install -r requirements.txt`; start with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`; configure the environment variables above.
- **Database (Neon):** use the pooled connection string for application traffic and run `alembic upgrade head` against the target database when applying migrations.
- Set `FRONTEND_URL` to the exact Vercel production origin and use HTTPS in production.

## License

No license has been specified. All rights reserved unless a license is added to this repository.
