from fastapi import APIRouter
from app.models.schemas import RiskRequest
from app.services.market import MarketService
from app.services.risk import RiskService
from app.core.config import settings
import numpy as np
import math

router = APIRouter(prefix="/api/risk", tags=["risk"])
market = MarketService()
risk = RiskService(settings.kelly_fraction, settings.max_position_percent)


@router.post("/position-size")
def calculate_risk(req: RiskRequest):
    df = market.fetch_candles(req.symbol, "1h", 500)
    returns = df["close"].pct_change().dropna()

    position_pct = risk.calculate_position_size(req.confidence, df)

    n = len(df)
    period = min(14, n - 1) if n > 1 else 1
    high = df["high"].values[-period:]
    low = df["low"].values[-period:]
    close_prev = df["close"].values[-(period + 1):-1] if n > period else df["close"].values[:-1]
    tr = np.maximum(
        high - low,
        np.abs(high - close_prev),
        np.abs(low - close_prev),
    )
    atr = float(np.mean(tr))

    price = df["close"].iloc[-1]
    sl = risk.calculate_stop_loss(price, atr, req.direction)
    tp = risk.calculate_take_profit(price, sl, req.confidence, req.direction)
    rr = abs(tp - price) / abs(price - sl) if abs(price - sl) > 0 else 0

    var_95 = risk.value_at_risk(returns, 0.95)
    var_99 = risk.value_at_risk(returns, 0.99)

    mu = float(returns.mean()) if len(returns) > 0 else 0.0
    sigma = float(returns.std()) if len(returns) > 0 else 0.01
    mc = risk.monte_carlo(price, sl, tp, mu, sigma)

    def safe(v):
        if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
            return 0.0
        return v

    return {
        "position_size_pct": safe(position_pct),
        "stop_loss": safe(round(sl, 2)),
        "take_profit": safe(round(tp, 2)),
        "risk_reward_ratio": safe(round(rr, 2)),
        "var_95": safe(round(var_95, 4)),
        "var_99": safe(round(var_99, 4)),
        "monte_carlo": mc,
    }
