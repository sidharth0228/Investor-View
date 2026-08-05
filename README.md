<<<<<<< HEAD
# Investor-View
Analyze Smarter. Invest Better. A modern stock market dashboard with live market data and AI insights.
=======
# Investor View

> **"Analyze Smarter. Invest Better."**

Investor View is a professional, high-performance financial market analysis web application. Built with a modern **React 18** frontend and a robust **FastAPI** Python backend, Investor View delivers real-time stock quotes, comprehensive financial ratio analysis, portfolio trajectory charts, watchlist management, analyst recommendations, insider transactions, technical indicators, and key market mover tracking under a sleek, dark-mode monochrome design system.

---

## ☁️ Production Cloud Architecture

```
                               ┌────────────────────────────────┐
                               │       Client Web Browser       │
                               └───────────────┬────────────────┘
                                               │
                                 HTTPS Requests│(CORS Allowed)
                                               ▼
     ┌──────────────────────────────┐        ┌──────────────────────────────┐
     │   Vercel Cloud Platform      │        │    Render Cloud Platform     │
     │  (React 18 + Vite Frontend)  │        │   (FastAPI Python Backend)   │
     │  https://...vercel.app       │        │   https://...onrender.com    │
     └──────────────────────────────┘        └───────────────┬──────────────┘
                                                             │
                                                             ▼
                                                    ┌─────────────────┐
                                                    │  Yahoo Finance  │
                                                    │   Market API    │
                                                    └─────────────────┘
```

---

## 🌟 Key Features

- **Dashboard**: High-level portfolio summary metrics, active gainers/losers tracking, and live Major Market Indices (S&P 500, NASDAQ, Dow Jones, VIX, US 10Y Yield).
- **Company Deep Analysis**: Ticker analysis featuring live Yahoo Finance integration, financial statements, valuation metrics, performance grids, competitor comparison matrix, and interactive technical stock charts.
- **Advanced Stock Charting**: Selectable technical indicator overlays including **SMA 20**, **SMA 50**, **EMA 20**, **Bollinger Bands**, **Volume Bars**, and timeframe range controls (`1D`, `1W`, `1M`, `3M`, `6M`, `1Y`, `5Y`, `MAX`).
- **Research Tabs**: Dedicated sub-panels for **Live News** (top 10 articles), **Analyst Recommendations** (Strong Buy to Strong Sell breakdown & target prices), **Insider Transactions** (executive buy/sell activity), and **Institutional Holders**.
- **Persistent Watchlist System**: Bookmark star icon on every company header, storing tracked companies in PostgreSQL/SQLite database with a dedicated Watchlist page supporting price/change sorting.
- **Portfolio Management System**: Persistent PostgreSQL database portfolio backing, real-time gain/loss tracking, position allocation charts, and CSV data exporter (`exportToCSV`).
- **Command Palette (`Ctrl+K` / `Cmd+K`)**: Global keyboard navigation modal searching tickers, company names, sectors, and application pages.
- **Multi-Currency Support**: Instant currency conversion across all cards, charts, and tables for **USD ($)**, **INR (₹)**, **EUR (€)**, and **JPY (¥)**.
- **Theme Switching**: Dark and Light theme toggle with `localStorage` persistence and `prefers-color-scheme` support.
- **Automated Testing Suite**: Backend **Pytest** suite and frontend compilation verification integrated into GitHub Actions CI/CD.

---

## 🛠️ Tech Stack & Architecture

### Frontend
- **Framework**: React 18 + Vite + TypeScript (Strict)
- **State & Data Fetching**: TanStack React Query v5
- **Routing**: React Router v7 with React.lazy code-splitting
- **Styling**: Vanilla CSS with monochrome design system tokens + Tailwind CSS v4
- **Charts**: Recharts ComposedChart, AreaChart, Line, Bar
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI (Python 3.12)
- **Database ORM**: SQLAlchemy 2.0 + PostgreSQL / SQLite fallback
- **Market Data**: yfinance + Yahoo Finance REST API
- **Testing**: Pytest + TestClient
- **Containerization**: Docker & Docker Compose

---

## 📁 Repository Directory Structure

```
Investor-View/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI/CD Pipeline
├── backend/
│   ├── app/
│   │   ├── crud/                # Portfolio & Watchlist CRUD handlers
│   │   ├── models/              # Pydantic & SQLAlchemy ORM Schemas
│   │   ├── routes/              # FastAPI Routers (companies, market, portfolio, watchlist, currency, health)
│   │   ├── services/            # yfinance Integration & Business Logic
│   │   ├── config.py            # Configuration & Environment Settings
│   │   ├── database.py          # SQLAlchemy 2 Engine & SessionLocal
│   │   └── main.py              # FastAPI Security Middleware & Entrypoint
│   ├── tests/
│   │   └── test_api.py          # Pytest backend test suite
│   ├── render.yaml              # Render Deployment Blueprint
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components, tables, charts, layout
│   │   ├── context/             # CurrencyContext & ThemeContext
│   │   ├── pages/               # Dashboard, CompanyAnalysis, Portfolio, Watchlist, Settings
│   │   ├── services/            # Axios API client & endpoints
│   │   ├── types/               # TypeScript interfaces
│   │   └── utils/               # Export utilities (CSV exporter)
│   ├── vercel.json              # Vercel SPA Rewrite Rules
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml           # Root Docker Compose setup
├── COMPLETED.md                 # Complete Feature Completion Log
└── README.md                    # Project Documentation
```

---

## 📡 Versioned REST API Endpoints (`/api/v1`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Health status check & timestamp |
| `GET` | `/api/v1/companies` | List all companies with live stock quotes |
| `GET` | `/api/v1/company/{ticker}` | Company details, metrics & description |
| `GET` | `/api/v1/company/{ticker}/chart` | Timeframe historical chart points (`1D`–`MAX`) |
| `GET` | `/api/v1/company/{ticker}/news` | Top 10 latest news articles |
| `GET` | `/api/v1/company/{ticker}/analyst` | Analyst rating distribution & target prices |
| `GET` | `/api/v1/company/{ticker}/insiders` | Executive insider buy/sell transactions |
| `GET` | `/api/v1/company/{ticker}/holders` | Top institutional shareholders & ownership % |
| `GET` | `/api/v1/watchlist` | Get user's persistent watchlisted companies |
| `POST` | `/api/v1/watchlist` | Add company ticker to watchlist |
| `DELETE` | `/api/v1/watchlist/{ticker}` | Remove company ticker from watchlist |
| `GET` | `/api/v1/portfolio` | Get portfolio summary, holdings & trajectory |
| `POST` | `/api/v1/portfolio` | Create a new portfolio holding |
| `DELETE` | `/api/v1/portfolio/{id}` | Remove portfolio holding |
| `GET` | `/api/v1/market-movers` | Today's Top Gainers & Top Losers |
| `GET` | `/api/v1/market/indices` | Major market indices (S&P 500, NASDAQ, Dow Jones, VIX, US 10Y) |
| `GET` | `/api/v1/currency/rates` | Exchange rates for USD, INR, EUR, JPY |

---

## 💻 Local Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+

### 1. Clone & Setup Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🐳 Docker Quickstart

To launch the complete application stack (Frontend + Backend) with Docker Compose:

```bash
docker compose up --build
```

- **Frontend App**: `http://localhost:5173`
- **FastAPI Interactive Docs**: `http://localhost:8000/api/v1/docs`

---

## 🚀 Deployment Instructions

### Backend (Render Deployment)
1. Log in to [Render](https://render.com) and create a **New Blueprint**.
2. Connect your GitHub repository containing `backend/render.yaml`.
3. Render automatically provisions the Python 3.12 service with command:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```

### Frontend (Vercel Deployment)
1. Log in to [Vercel](https://vercel.com) and import the repository.
2. Select the `frontend` folder as the Root Directory.
3. Vercel automatically uses `frontend/vercel.json` SPA rewrite rules.
4. Set Environment Variable:
   `VITE_API_BASE_URL` = `https://your-backend.onrender.com/api/v1`

---

## 📜 License

This project is licensed under the **MIT License**.

---

## 👤 Author Information

**Sidharth**  
GitHub: [@sidharth0228](https://github.com/sidharth0228)  
Project Repository: [https://github.com/sidharth0228/Investor-View](https://github.com/sidharth0228/Investor-View)
>>>>>>> 6f28cb7 (feat: production-ready Investor View v1.0)
