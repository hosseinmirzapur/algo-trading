import httpx
import pandas as pd
import numpy as np
from typing import Optional


BASE_URL = "https://api.bitpin.org"


class BitpinClient:
    def __init__(self):
        self.client = httpx.Client(
            base_url=BASE_URL,
            timeout=15.0,
            headers={"Accept": "application/json"},
        )

    def fetch_tickers(self) -> list[dict]:
        resp = self.client.get("/api/v1/mkt/tickers/")
        resp.raise_for_status()
        return resp.json()

    def fetch_ticker(self, symbol: str) -> Optional[dict]:
        bitpin_sym = symbol.replace("/", "_")
        tickers = self.fetch_tickers()
        for t in tickers:
            if t.get("symbol") == bitpin_sym:
                return {
                    "symbol": symbol,
                    "last": float(t.get("price", 0)),
                    "bid": 0,
                    "ask": 0,
                    "change_24h": 0,
                    "change_pct_24h": float(t.get("daily_change_price", 0)),
                    "volume_24h": 0,
                    "high_24h": float(t.get("high", 0)),
                    "low_24h": float(t.get("low", 0)),
                }
        return None

    def fetch_markets(self) -> list[dict]:
        resp = self.client.get("/api/v1/mkt/markets/")
        resp.raise_for_status()
        return resp.json()

    def fetch_matches(self, symbol: str, limit: int = 100) -> list[dict]:
        bitpin_sym = symbol.replace("/", "_")
        resp = self.client.get(f"/api/v1/mth/matches/{bitpin_sym}/", params={"limit": limit})
        resp.raise_for_status()
        return resp.json()

    def fetch_orderbook(self, symbol: str) -> dict:
        bitpin_sym = symbol.replace("/", "_")
        resp = self.client.get(f"/api/v1/mth/orderbook/{bitpin_sym}/")
        resp.raise_for_status()
        return resp.json()

    def build_ohlcv(self, symbol: str, timeframe: str = "1h", limit: int = 500) -> pd.DataFrame:
        matches = self.fetch_matches(symbol, limit=min(limit * 2, 200))

        if not matches:
            return pd.DataFrame(columns=["timestamp", "open", "high", "low", "close", "volume"])

        tf_seconds = {
            "1m": 60,
            "5m": 300,
            "15m": 900,
            "1h": 3600,
            "4h": 14400,
        }
        bucket = tf_seconds.get(timeframe, 3600)

        records = []
        for m in matches:
            ts = float(m.get("time", 0))
            price = float(m.get("price", 0))
            vol = float(m.get("base_amount", 0))
            bucket_start = int(ts // bucket) * bucket
            records.append({"bucket": bucket_start, "price": price, "volume": vol})

        df = pd.DataFrame(records)
        if df.empty:
            return pd.DataFrame(columns=["timestamp", "open", "high", "low", "close", "volume"])

        grouped = df.groupby("bucket").agg(
            open=("price", "first"),
            high=("price", "max"),
            low=("price", "min"),
            close=("price", "last"),
            volume=("volume", "sum"),
        ).reset_index()

        grouped = grouped.sort_values("bucket").tail(limit)
        grouped["timestamp"] = pd.to_datetime(grouped["bucket"], unit="s")
        grouped = grouped[["timestamp", "open", "high", "low", "close", "volume"]]

        return grouped
