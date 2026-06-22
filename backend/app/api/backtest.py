from fastapi import APIRouter
from app.models.schemas import BacktestRequest
from app.services.market import MarketService
from app.services.backtest import BacktestService
from app.core.config import settings

router = APIRouter(prefix="/api/backtest", tags=["backtest"])
market = MarketService(settings.default_exchange)
backtest = BacktestService(settings.confidence_threshold)


@router.post("/run")
def run_backtest(req: BacktestRequest):
    df = market.fetch_candles(req.symbol, req.timeframe, req.limit)
    df.index = df["timestamp"]
    result = backtest.run_backtest(df)
    return result
