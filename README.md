# algo_trade_web

Full-stack crypto trading dashboard — React + FastAPI.

## Stack
- **Backend**: Python 3.12, FastAPI, uv, ccxt, XGBoost, Chronos-Tiny, VADER/TextBlob
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, lightweight-charts

## Quick Start

```bash
# Backend
cd backend
uv sync
uv run uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
npm run dev
```

## Architecture
- Backend exposes REST API for market data, signals, risk management, backtesting
- Frontend consumes API and renders a single-page dark-theme dashboard
