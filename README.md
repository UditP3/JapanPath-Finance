# JapanPath Finance 🇯🇵

JapanPath Finance is a full-stack financial planning platform for people evaluating a move to Japan. It brings salary estimation, city living costs, scenario comparisons, relocation currency planning, and personal expense tracking into one authenticated application.

> **Important:** This is an educational planning tool, not tax, legal, immigration, or investment advice. Salary and cost-of-living figures are estimates based on documented assumptions and reference datasets. They are not official payroll quotations or guaranteed current market prices.

## Features

1. **Salary & Take-Home Calculator** — estimates Japanese employee social insurance, income tax, resident tax, and take-home salary based on gross annual salary, age, and prefecture.
2. **City Cost-of-Living Comparison** — compares reference monthly expenses for Tokyo, Osaka, and Fukuoka, with editable assumptions.
3. **Financial Scenario Comparison** — create and compare saved salary/expense scenarios.
4. **Relocation Currency Planning** — converts savings and relocation budgets into JPY using the Frankfurter exchange-rate API and supports saved relocation plans.
5. **Personal Financial Overview** — track recurring weekly/monthly expenses, monthly income, disposable income, and savings rate.

The Salary Calculator can send its calculated monthly take-home salary directly to Personal Finance.

## Technology

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Recharts
- **Backend:** Python, FastAPI, Pydantic
- **Database:** PostgreSQL, SQLAlchemy
- **Migrations:** Alembic
- **Authentication:** JWT access tokens and Argon2 password hashing
- **External data:** Frankfurter API for currency exchange rates
- **Tests:** Pytest

## Repository structure

```text
JapanPath-Finance/
├── backend/
│   ├── alembic/              # Database migrations
│   ├── app/
│   │   ├── core/             # Configuration and security
│   │   ├── database/         # SQLAlchemy engine and sessions
│   │   ├── models/            # Database models
│   │   ├── routers/           # FastAPI endpoints
│   │   ├── schemas/           # Pydantic request/response schemas
│   │   └── services/          # Business logic
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    └── src/
        ├── components/
        ├── services/
        └── types/
```

## Run locally

### Prerequisites

- Python 3.11 or newer
- Node.js and npm
- PostgreSQL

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

Install dependencies and create your environment file:

```bash
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env`, then update `DATABASE_URL` and `JWT_SECRET_KEY`. Create a PostgreSQL database named `japanpath_finance` (or use a different name and update the URL).

Apply database migrations and start the API:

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

## Tests and checks

Backend unit tests:

```bash
cd backend
pytest -v
```

Frontend TypeScript and production build:

```bash
cd frontend
npm run build
```

Frontend lint:

```bash
npm run lint
```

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

See `/docs` while the backend is running for the complete request and response schemas.

## Configuration

Backend environment variables:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET_KEY` | Secret used to sign access tokens; use a long random value |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime in minutes |
| `FRONTEND_URL` | Frontend origin allowed by CORS |
| `APP_NAME` | API display name |
| `APP_VERSION` | API version |

Frontend environment variable:

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Public base URL of the deployed backend API |

Never commit `.env` files, database passwords, or production secrets. The frontend `VITE_` variables are public and must not contain secrets.

## Known limitations

- Salary calculations simplify payroll assumptions. Bonuses, dependents, employer-specific insurance arrangements, and individual deductions may change actual take-home pay.
- Resident tax is an estimate and may differ in the first year of residence and across individual circumstances.
- Cost-of-living figures are reference values, not live rental or spending quotes. Users should edit them to reflect their own situation.
- Currency conversion depends on the external Frankfurter service and its available reference rates.
- The application is intended for planning and demonstration; verify important financial decisions with official sources or qualified professionals.

## Deployment notes

- Deploy the FastAPI backend on a Python-compatible host and provide its environment variables.
- Use a managed PostgreSQL database and run `alembic upgrade head` as a release step.
- Deploy the Vite frontend as a static site.
- Set backend `FRONTEND_URL` to the exact deployed frontend origin.
- Set frontend `VITE_API_BASE_URL` to the deployed backend base URL.
- Use HTTPS in production and generate a unique, high-entropy `JWT_SECRET_KEY`.

## License

No license has been specified yet. All rights reserved unless a license is added to this repository.
