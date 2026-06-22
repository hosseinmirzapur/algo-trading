from pydantic import BaseModel


class Candle(BaseModel):
    timestamp: str
    open: float
    high: float
    low: float
    close: float
    volume: float


class TickerResponse(BaseModel):
    symbol: str
    last: float
    bid: float
    ask: float
    change_24h: float
    change_pct_24h: float
    volume_24h: float
    high_24h: float
    low_24h: float


class SignalResult(BaseModel):
    direction: str
    confidence: float
    signals: dict
    indicators: dict


class ChronosResult(BaseModel):
    direction: str
    confidence: float


class MLResult(BaseModel):
    direction: str
    confidence: float


class SentimentResult(BaseModel):
    net_sentiment: float
    confidence: float
    positive_pct: float
    negative_pct: float


class FullSignalResponse(BaseModel):
    symbol: str
    ta: SignalResult
    chronos: ChronosResult
    ml: MLResult
    sentiment: SentimentResult
    combined_direction: str
    combined_confidence: float


class RiskRequest(BaseModel):
    symbol: str = "BTC/USDT"
    confidence: float = 0.7
    direction: str = "BUY"
    capital: float = 10000.0


class RiskResponse(BaseModel):
    position_size_pct: float
    stop_loss: float
    take_profit: float
    risk_reward_ratio: float
    var_95: float
    var_99: float
    monte_carlo: dict


class BacktestRequest(BaseModel):
    symbol: str = "BTC/USDT"
    timeframe: str = "1h"
    limit: int = 500
    train_days: int = 60
    test_days: int = 10


class BacktestMetrics(BaseModel):
    sharpe: float
    win_rate: float
    profit_factor: float
    max_dd: float
    total_trades: int
    avg_duration: float


class BacktestResponse(BaseModel):
    metrics: BacktestMetrics
    equity_curve: list[dict]
    trades: list[dict]
