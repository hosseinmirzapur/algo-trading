from fastapi import APIRouter
from app.models.schemas import RiskRequest
from app.services.market import MarketService
from app.services.risk import RiskService
from app.core.config import settings
import numpy as np

router = APIRouter(prefix="/api/risk", tags=["risk"])
market = MarketService(settings.default_exchange)
risk = RiskService(settings.kelly_fraction, settings.max_position_percent)


@router.post("/position-size")
def calculate_risk(req: RiskRequest):
    df = market.fetch_candles(req.symbol, "1h", 500)
    returns = df["close"].pct_change().dropna()

    position_pct = risk.calculate_position_size(req.confidence, df)

    atr = np.mean(np.maximum(
        df["high"].values[-14:] - df["low"].values[-14:],
        np.abs(df["high"].values[-14:] - df["close"].values[-15:-1]),
        np.abs(df["low"].values[-14:] - df["close"].values[-15:-1]),
    ))

    price = df["close"].iloc[-1]
    sl = risk.calculate_stop_loss(price, atr, req.direction)
    tp = risk.calculate_take_profit(price, sl, req.confidence, req.direction)
    rr = abs(tp - price) / abs(price - sl) if abs(price - sl) > 0 else 0

    var_95 = risk.value_at_risk(returns, 0.95)
    var_99 = risk.value_at_risk(returns, 0.99)

    mu = float(returns.mean())
    sigma = float(returns.std())
    mc = risk.monte_carlo(price, sl, tp, mu, sigma)

    return {
        "position_size_pct": position_pct,
        "stop_loss": round(sl, 2),
        "take_profit": round(tp, 2),
        "risk_reward_ratio": round(rr, 2),
        "var_95": round(var_95, 4),
        "var_99": round(var_99, 4),
        "monte_carlo": mc,
    }
