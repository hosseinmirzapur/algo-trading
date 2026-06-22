# AlgoTrade Web

A full-stack crypto trading dashboard that combines institutional-grade algorithmic signals with a real-time visual interface. Built with React + FastAPI, powered by Bitpin exchange data.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

## Features

- **Real-time Price Charts** — Interactive candlestick charts with volume overlays via TradingView's lightweight-charts
- **Multi-Source Signal Engine** — Combines 4 independent signal sources into a single actionable BUY/SELL/HOLD recommendation
- **Risk Management** — Fractional Kelly position sizing, ATR-based stop loss / take profit, Value at Risk (VaR), Monte Carlo simulation
- **Walk-Forward Backtesting** — Momentum-based strategy backtest with equity curve visualization
- **Sentiment Analysis** — VADER + TextBlob NLP scoring for market mood detection
- **Mobile-First Responsive** — Optimized layout for desktop, tablet, and mobile

## Architecture

```
algo_trade_web/
├── backend/                    # Python FastAPI server
│   ├── app/
│   │   ├── api/                # REST endpoint handlers
│   │   │   ├── market.py       # GET /api/market/candles, /api/market/ticker
│   │   │   ├── signals.py      # GET /api/signals?symbol=BTC/USDT
│   │   │   ├── risk.py         # POST /api/risk/position-size
│   │   │   └── backtest.py     # POST /api/backtest/run
│   │   ├── core/
│   │   │   └── config.py       # Pydantic settings (Bitpin URL, risk params)
│   │   ├── models/
│   │   │   └── schemas.py      # Request/response Pydantic models
│   │   ├── services/
│   │   │   ├── bitpin.py       # Bitpin API client (REST + OHLCV builder)
│   │   │   ├── market.py       # Market data abstraction layer
│   │   │   ├── ta_signals.py   # KAMA, VWAP, CVD, Chandelier Exit, RSI, MACD
│   │   │   ├── chronos_service.py  # Amazon Chronos-Tiny time-series forecasting
│   │   │   ├── ml_service.py   # XGBoost gradient boosting classifier
│   │   │   ├── sentiment.py    # VADER + TextBlob sentiment analysis
│   │   │   ├── risk.py         # Kelly criterion, VaR, Monte Carlo, SL/TP
│   │   │   └── backtest.py     # Momentum backtester with adaptive windows
│   │   └── main.py             # FastAPI app, CORS, router registration
│   ├── pyproject.toml          # uv project config + dependencies
│   └── .python-version         # Python 3.12
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── App.tsx             # Root layout, data fetching orchestration
│   │   ├── api.ts              # Typed fetch wrapper for all endpoints
│   │   ├── types.ts            # TypeScript interfaces matching backend schemas
│   │   ├── index.css           # Tailwind v4 + custom glassmorphism theme
│   │   └── components/
│   │       ├── Header.tsx      # Live price ticker, symbol selector (8 coins)
│   │       ├── PriceChart.tsx  # lightweight-charts candlestick + volume
│   │       ├── SignalPanel.tsx # Chronos / XGBoost / TA signal cards
│   │       ├── TradeSignal.tsx # Final BUY/SELL/HOLD card with SL/TP
│   │       ├── RiskPanel.tsx   # Position sizing, VaR, Monte Carlo gauge
│   │       ├── SentimentPanel.tsx  # VADER/TextBlob sentiment gauge
│   │       ├── BacktestPanel.tsx   # Equity curve chart + metrics
│   │       └── SignalInfo.tsx  # Educational descriptions of each signal source
│   ├── vite.config.ts          # Vite + Tailwind plugin + API proxy
│   └── package.json
├── Makefile                    # Dev commands
└── README.md
```

## Tech Stack

### Backend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Framework | FastAPI 0.115+ | Async REST API with auto-docs |
| Package Manager | uv | Fast Python dependency management |
| Exchange Data | Bitpin REST API | Real-time market data (tickers, trades, orderbook) |
| Technical Analysis | Custom (numpy/pandas) | KAMA, VWAP, CVD, Chandelier Exit, RSI, MACD |
| Time-Series ML | Amazon Chronos-Tiny (~80MB) | Foundation model for price direction forecasting |
| Gradient Boosting | XGBoost | 15-feature classifier for next-candle direction |
| Sentiment | VADER + TextBlob | NLP-based market sentiment scoring |
| Risk Management | scipy, numpy | Kelly criterion, VaR, Monte Carlo simulation |
| Validation | Pydantic v2 | Request/response schemas with type safety |

### Frontend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Framework | React 19 + TypeScript | Type-safe component architecture |
| Build Tool | Vite 8 | Fast HMR dev server with API proxy |
| Styling | Tailwind CSS v4 | Utility-first CSS with custom dark theme |
| Charts | lightweight-charts 5 | TradingView candlestick + volume charts |
| Metrics | Recharts | Equity curve line charts |
| Icons | Lucide React | Consistent icon system |
| Design | Glassmorphism | Dark theme with cyan/magenta accents |

## Signal Sources

### Chronos-Tiny (Time-Series ML)
Amazon's Chronos-Tiny foundation model (~80MB, CPU-only). Forecasts the next 12 candles from the last 120 closing prices and converts the predicted price change into a direction (UP/DOWN/SIDEWAYS) with confidence score. Falls back to momentum analysis when the model is unavailable.

### XGBoost (Gradient Boosting)
Lightweight gradient boosting classifier trained on 15+ engineered features:
- Returns, log returns, RSI, MACD, ATR
- Lagged returns (1, 2, 3, 5, 10 periods)
- Rolling volatility (20 and 60 period)

Predicts whether the next candle will close higher or lower than the open.

### Technical Analysis
Composite signal from 6 institutional-grade indicators:
- **KAMA** — Kaufman Adaptive Moving Average (trend direction)
- **VWAP** — Volume Weighted Average Price (smart money vs retail)
- **CVD** — Cumulative Volume Delta (buy/sell pressure imbalance)
- **Chandelier Exit** — Volatility-based trailing stop
- **RSI** — Relative Strength Index (momentum)
- **MACD** — Moving Average Convergence Divergence (trend)

### Sentiment Analysis
VADER rule-based analyzer (optimized for social media) blended with TextBlob pattern-based polarity. Measures market mood on a scale from -1 (bearish) to +1 (bullish).

## Risk Management

- **Fractional Kelly Criterion** — Position sizing at 25% of full Kelly for safety
- **ATR-Based Stop Loss** — Volatility-adaptive stops (1.5x ATR)
- **Risk-Reward Ratios** — 4.0 (high confidence), 2.5 (medium), 2.0 (low)
- **Value at Risk (VaR)** — 95% and 99% parametric VaR
- **Monte Carlo Simulation** — 10,000 simulations estimating SL/TP hit probability
- **Position Limits** — Max 5% position, 5% daily loss limit

## Quick Start

### Prerequisites
- Python 3.12+
- Node.js 18+
- [uv](https://docs.astral.sh/uv/) (Python package manager)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd algo_trade_web

# Install all dependencies
make install
```

### Running

```bash
# Run both frontend and backend
make dev

# Or run separately
make dev-backend    # Backend on http://localhost:8000
make dev-frontend   # Frontend on http://localhost:5173
```

The frontend proxies `/api` requests to the backend automatically.

### Stopping

```bash
make stop
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/market/ticker?symbol=BTC/USDT` | Current price, 24h change, high/low |
| `GET` | `/api/market/candles?symbol=BTC/USDT&timeframe=5m&limit=500` | OHLCV candles (built from trade aggregation) |
| `GET` | `/api/signals?symbol=BTC/USDT` | Full signal analysis (TA + Chronos + XGBoost + Sentiment) |
| `POST` | `/api/risk/position-size` | Position sizing, SL/TP, VaR, Monte Carlo |
| `POST` | `/api/backtest/run` | Momentum backtest with equity curve |

### Example: Signal Response

```json
{
  "symbol": "BTC/USDT",
  "ta": { "direction": "UP", "confidence": 0.67, "signals": {...}, "indicators": {...} },
  "chronos": { "direction": "UP", "confidence": 0.72 },
  "ml": { "direction": "UP", "confidence": 0.64 },
  "sentiment": { "net_sentiment": 0.38, "confidence": 0.42, "positive_pct": 0.55, "negative_pct": 0.12 },
  "combined_direction": "UP",
  "combined_confidence": 0.81
}
```

## Configuration

Key settings in `backend/app/core/config.py`:

| Setting | Default | Description |
|---------|---------|-------------|
| `bitpin_base_url` | `https://api.bitpin.org` | Bitpin API base URL |
| `default_symbol` | `BTC/USDT` | Default trading pair |
| `kelly_fraction` | `0.25` | Fractional Kelly coefficient |
| `max_position_percent` | `5.0` | Max position size (% of capital) |
| `confidence_threshold` | `0.65` | Minimum signal confidence to act |
| `daily_loss_limit_percent` | `5.0` | Daily loss circuit breaker |

## Makefile Commands

```
make help          Show all available commands
make install       Install all dependencies (uv + npm)
make dev           Run frontend and backend together
make stop          Stop all running dev servers
make dev-backend   Run backend only (port 8000)
make dev-frontend  Run frontend only (port 5173)
make lint          Run ESLint on frontend
make typecheck     TypeScript type-check
make clean         Remove .venv, node_modules, lock files
```

## Data Source

This project uses the [Bitpin](https://bitpin.ir/) exchange API for all market data. OHLCV candles are constructed by aggregating recent trade (matches) data into time-bucketed intervals.

**Supported timeframes:** 1m, 5m, 15m, 1h

**Supported pairs:** BTC/USDT, ETH/USDT, SOL/USDT, BNB/USDT, XRP/USDT, DOGE/USDT, ADA/USDT, TRX/USDT (and 300+ more via Bitpin)

## License

MIT
