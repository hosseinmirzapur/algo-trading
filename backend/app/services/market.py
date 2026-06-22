import pandas as pd
from app.services.bitpin import BitpinClient


class MarketService:
    def __init__(self):
        self.client = BitpinClient()

    def fetch_candles(
        self, symbol: str, timeframe: str = "1h", limit: int = 500
    ) -> pd.DataFrame:
        return self.client.build_ohlcv(symbol, timeframe, limit)

    def fetch_ticker(self, symbol: str) -> dict:
        result = self.client.fetch_ticker(symbol)
        if result:
            return result
        return {
            "symbol": symbol,
            "last": 0,
            "bid": 0,
            "ask": 0,
            "change_24h": 0,
            "change_pct_24h": 0,
            "volume_24h": 0,
            "high_24h": 0,
            "low_24h": 0,
        }
