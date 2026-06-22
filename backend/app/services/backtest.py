import math
import numpy as np
import pandas as pd
from typing import List, Tuple


class BacktestService:
    def __init__(self, confidence_threshold: float = 0.65):
        self.confidence_threshold = confidence_threshold

    def walk_forward_split(
        self, df: pd.DataFrame, train_days: int = 60, test_days: int = 10, purge_days: int = 1
    ) -> List[Tuple[pd.DataFrame, pd.DataFrame]]:
        splits = []
        if df.index.dtype == "object":
            df.index = pd.to_datetime(df.index)
        start = df.index.min()
        end = df.index.max()
        td = pd.Timedelta

        while start + td(days=train_days + test_days + purge_days) <= end:
            train_end = start + td(days=train_days)
            test_start = train_end + td(days=purge_days)
            test_end = test_start + td(days=test_days)
            train_df = df.loc[start:train_end]
            test_df = df.loc[test_start:test_end]
            if len(train_df) > 0 and len(test_df) > 0:
                splits.append((train_df, test_df))
            start = test_start
        return splits

    def simulate_trades(self, df: pd.DataFrame, signals: list[dict]) -> list[dict]:
        trades = []
        position = None

        for i, row in enumerate(df.itertuples()):
            if position:
                hit_sl = (position["action"] == "BUY" and row.low <= position["sl"]) or \
                         (position["action"] == "SELL" and row.high >= position["sl"])
                hit_tp = (position["action"] == "BUY" and row.high >= position["tp"]) or \
                         (position["action"] == "SELL" and row.low <= position["tp"])

                if hit_sl:
                    trades.append({"pnl": -(row.close - position["sl"]), "bars": i - position["idx"]})
                    position = None
                elif hit_tp:
                    trades.append({"pnl": position["tp"] - row.close, "bars": i - position["idx"]})
                    position = None

            if position is None:
                for sig in signals:
                    if sig.get("idx") == i and sig.get("confidence", 0) > self.confidence_threshold:
                        position = {
                            "idx": i,
                            "action": sig["action"],
                            "sl": sig["stop_loss"],
                            "tp": sig["take_profit"],
                        }
                        break

        return trades

    def calculate_metrics(self, trades: list[dict]) -> dict:
        if not trades:
            return {"sharpe": 0, "win_rate": 0, "profit_factor": 0, "max_dd": 0, "total_trades": 0, "avg_duration": 0}

        pnls = [t["pnl"] for t in trades]
        std = np.std(pnls)
        sharpe = float(np.mean(pnls) / std * np.sqrt(252)) if std > 0 else 0
        wins = sum(1 for p in pnls if p > 0)
        win_rate = wins / len(pnls)
        gross_profit = sum(p for p in pnls if p > 0)
        gross_loss = abs(sum(p for p in pnls if p < 0))
        profit_factor = gross_profit / gross_loss if gross_loss > 0 else float("inf")

        equity = np.cumsum(pnls)
        peak = equity[0]
        max_dd = 0
        for e in equity:
            if e > peak:
                peak = e
            dd = (peak - e) / peak if peak > 0 else 0
            max_dd = max(max_dd, dd)

        return {
            "sharpe": round(sharpe, 2),
            "win_rate": round(win_rate, 3),
            "profit_factor": round(profit_factor, 2),
            "max_dd": round(max_dd, 3),
            "total_trades": len(trades),
            "avg_duration": round(float(np.mean([t["bars"] for t in trades])), 1),
        }

    def run_backtest(self, df: pd.DataFrame) -> dict:
        signals = []
        closes = df["close"].values
        highs = df["high"].values
        lows = df["low"].values
        n = len(closes)

        window = min(20, n // 3)
        atr_period = min(14, n // 4)

        for i in range(window, n):
            lookback = closes[i - window:i]
            returns = np.diff(lookback) / lookback[:-1]
            mean_ret = np.mean(returns)
            momentum = (closes[i] - closes[i - window]) / closes[i - window]

            atr_start = max(0, i - atr_period)
            tr = np.maximum(
                highs[atr_start:i] - lows[atr_start:i],
                np.abs(highs[atr_start:i] - np.roll(closes, 1)[atr_start:i]),
                np.abs(lows[atr_start:i] - np.roll(closes, 1)[atr_start:i]),
            )
            atr = float(np.mean(tr)) if len(tr) > 0 else closes[i] * 0.01
            if math.isnan(atr) or atr <= 0:
                atr = closes[i] * 0.01

            if momentum > 0.005 and mean_ret > 0:
                action = "BUY"
                conf = min(0.5 + abs(momentum) * 10, 0.95)
                sl = closes[i] - atr * 1.5
                tp = closes[i] + atr * 3.0
            elif momentum < -0.005 and mean_ret < 0:
                action = "SELL"
                conf = min(0.5 + abs(momentum) * 10, 0.95)
                sl = closes[i] + atr * 1.5
                tp = closes[i] - atr * 3.0
            else:
                continue

            signals.append({
                "idx": i,
                "action": action,
                "confidence": conf,
                "stop_loss": sl,
                "take_profit": tp,
                "entry_price": closes[i],
            })

        trades = self.simulate_trades(df, signals)
        metrics = self.calculate_metrics(trades)

        equity_curve = []
        cum = 0
        for t in trades:
            cum += t["pnl"]
            equity_curve.append({"trade": len(equity_curve) + 1, "equity": round(cum, 2)})

        import math
        def safe(v):
            if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
                return 0.0
            return v

        return {
            "metrics": {k: safe(v) for k, v in metrics.items()},
            "equity_curve": equity_curve,
            "trades": [{"pnl": safe(round(t["pnl"], 2)), "bars": t["bars"]} for t in trades[:50]],
        }
