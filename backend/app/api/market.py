from fastapi import APIRouter, Query
from app.services.market import MarketService
from app.core.config import settings

router = APIRouter(prefix="/api/market", tags=["market"])
market = MarketService(settings.default_exchange)


@router.get("/candles")
def get_candles(
    symbol: str = Query(default="BTC/USDT"),
    timeframe: str = Query(default="1h"),
    limit: int = Query(default=500),
):
    df = market.fetch_candles(symbol, timeframe, limit)
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "candles": [
            {
                "timestamp": str(row.timestamp),
                "open": row.open,
                "high": row.high,
                "low": row.low,
                "close": row.close,
                "volume": row.volume,
            }
            for row in df.itertuples()
        ],
    }


@router.get("/ticker")
def get_ticker(symbol: str = Query(default="BTC/USDT")):
    return market.fetch_ticker(symbol)
