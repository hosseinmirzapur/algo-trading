import numpy as np
import pandas as pd


class TASignals:
    @staticmethod
    def kama(series: pd.Series, period: int = 10) -> pd.Series:
        er = series.diff().abs().rolling(period).sum() / series.diff().abs().rolling(period).sum()
        fast_sc = 2 / (2 + 1)
        slow_sc = 2 / (30 + 1)
        sc = (er * (fast_sc - slow_sc) + slow_sc) ** 2
        result = series.copy()
        for i in range(period, len(series)):
            if pd.notna(sc.iloc[i]):
                result.iloc[i] = result.iloc[i - 1] + sc.iloc[i] * (series.iloc[i] - result.iloc[i - 1])
        return result

    @staticmethod
    def vwap(df: pd.DataFrame) -> pd.Series:
        typical = (df["high"] + df["low"] + df["close"]) / 3
        return (typical * df["volume"]).cumsum() / df["volume"].cumsum()

    @staticmethod
    def cvd(df: pd.DataFrame) -> pd.Series:
        delta = df["close"] - df["open"]
        return (df["volume"] * np.sign(delta)).cumsum()

    @staticmethod
    def chandelier_exit(df: pd.DataFrame, period: int = 22, multiplier: float = 3.0) -> pd.Series:
        tr = pd.concat([
            df["high"] - df["low"],
            (df["high"] - df["close"].shift()).abs(),
            (df["low"] - df["close"].shift()).abs(),
        ], axis=1).max(axis=1)
        atr = tr.rolling(period).mean()
        highest = df["close"].rolling(period).max()
        return highest - multiplier * atr

    @staticmethod
    def rsi(series: pd.Series, period: int = 14) -> pd.Series:
        delta = series.diff()
        up = delta.clip(lower=0).rolling(period).mean()
        down = (-delta.clip(upper=0)).rolling(period).mean()
        rs = up / down
        return 100 - (100 / (1 + rs))

    @staticmethod
    def macd(series: pd.Series, fast: int = 12, slow: int = 26) -> pd.Series:
        return series.ewm(span=fast).mean() - series.ewm(span=slow).mean()

    def generate_signals(self, df: pd.DataFrame) -> dict:
        kama = self.kama(df["close"])
        vwap = self.vwap(df)
        cvd = self.cvd(df)
        chandelier = self.chandelier_exit(df)
        rsi = self.rsi(df["close"])
        macd_val = self.macd(df["close"])

        price = df["close"].iloc[-1]
        signals = {
            "kama_bullish": bool(price > kama.iloc[-1]),
            "vwap_above": bool(price > vwap.iloc[-1]),
            "cvd_positive": bool(cvd.iloc[-1] > 0),
            "above_chandelier": bool(price > chandelier.iloc[-1]),
            "rsi_not_overbought": bool(rsi.iloc[-1] < 70),
            "macd_positive": bool(macd_val.iloc[-1] > 0),
        }

        bullish = sum(1 for v in signals.values() if v)
        total = len(signals)
        confidence = bullish / total

        if signals["kama_bullish"] and signals["cvd_positive"] and signals["above_chandelier"]:
            direction = "UP"
        elif not signals["kama_bullish"] and not signals["cvd_positive"]:
            direction = "DOWN"
        else:
            direction = "NEUTRAL"

        return {
            "direction": direction,
            "confidence": round(confidence, 3),
            "signals": signals,
            "indicators": {
                "kama": round(float(kama.iloc[-1]), 2),
                "vwap": round(float(vwap.iloc[-1]), 2),
                "cvd": round(float(cvd.iloc[-1]), 2),
                "chandelier_stop": round(float(chandelier.iloc[-1]), 2),
                "rsi": round(float(rsi.iloc[-1]), 2),
                "macd": round(float(macd_val.iloc[-1]), 4),
            },
        }
