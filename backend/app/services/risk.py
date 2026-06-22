import numpy as np
import pandas as pd
from scipy.stats import norm


class RiskService:
    def __init__(
        self,
        kelly_fraction: float = 0.25,
        max_position_pct: float = 5.0,
        daily_loss_limit: float = 5.0,
    ):
        self.kelly_fraction = kelly_fraction
        self.max_position_pct = max_position_pct
        self.daily_loss_limit = daily_loss_limit

    def fractional_kelly(self, win_prob: float, win_loss_ratio: float) -> float:
        b = win_loss_ratio
        p = win_prob
        q = 1 - p
        if b == 0:
            return 0.0
        f = (b * p - q) / b
        return max(0, min(f * self.kelly_fraction, self.max_position_pct))

    def calculate_position_size(self, confidence: float, df: pd.DataFrame) -> float:
        returns = df["close"].pct_change().dropna()
        win_prob = (returns > 0).mean()
        avg_win = returns[returns > 0].mean() if len(returns[returns > 0]) > 0 else 0.01
        avg_loss = abs(returns[returns < 0].mean()) if len(returns[returns < 0]) > 0 else 0.01
        wl_ratio = avg_win / avg_loss if avg_loss > 0 else 1.0
        adjusted = min(1.0, win_prob * (1 + confidence))
        return round(self.fractional_kelly(adjusted, wl_ratio), 4)

    def calculate_stop_loss(self, entry_price: float, atr: float, direction: str, multiplier: float = 1.5) -> float:
        dist = atr * multiplier
        return entry_price - dist if direction == "BUY" else entry_price + dist

    def calculate_take_profit(self, entry_price: float, stop_loss: float, confidence: float, direction: str) -> float:
        risk = abs(entry_price - stop_loss)
        if confidence >= 0.9:
            rr = 4.0
        elif confidence >= 0.7:
            rr = 2.5
        else:
            rr = 2.0
        tp = risk * rr
        return entry_price + tp if direction == "BUY" else entry_price - tp

    def value_at_risk(self, returns: pd.Series, confidence: float = 0.95) -> float:
        mu = returns.mean()
        sigma = returns.std()
        return float(-(mu + sigma * norm.ppf(1 - confidence)))

    def monte_carlo(self, entry: float, sl: float, tp: float, mu: float, sigma: float, n: int = 10000) -> dict:
        sl_hit = 0
        tp_hit = 0
        for _ in range(n):
            final = np.random.lognormal(mu, sigma)
            if final <= sl:
                sl_hit += 1
            elif final >= tp:
                tp_hit += 1
        return {
            "sl_probability": round(sl_hit / n, 4),
            "tp_probability": round(tp_hit / n, 4),
            "uncertainty": round(1 - (sl_hit + tp_hit) / n, 4),
        }
