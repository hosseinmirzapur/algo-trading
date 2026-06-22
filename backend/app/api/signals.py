from fastapi import APIRouter, Query
from app.services.market import MarketService
from app.services.ta_signals import TASignals
from app.services.chronos_service import ChronosService
from app.services.ml_service import MLService
from app.services.sentiment import SentimentService
import math

router = APIRouter(prefix="/api/signals", tags=["signals"])
market = MarketService()
ta = TASignals()
chronos = ChronosService()
ml = MLService()
sentiment = SentimentService()


def sanitize(obj):
    if isinstance(obj, float):
        if math.isnan(obj) or math.isinf(obj):
            return 0.0
        return obj
    if isinstance(obj, dict):
        return {k: sanitize(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [sanitize(v) for v in obj]
    return obj


@router.get("")
def get_signals(symbol: str = Query(default="BTC/USDT"), timeframe: str = Query(default="1h"), limit: int = Query(default=500)):
    df = market.fetch_candles(symbol, timeframe, limit)

    ta_result = ta.generate_signals(df)
    chronos_result = chronos.predict(df["close"].tolist())

    ml.train(df)
    ml_result = ml.predict(df)

    sample_texts = [
        f"{symbol} looking strong today",
        "crypto market showing bullish momentum",
        "bull run continues as prices surge",
    ]
    sentiment_result = sentiment.analyze_multiple(sample_texts)

    up_weight = 0
    down_weight = 0
    sources = {"ta": ta_result, "chronos": chronos_result, "ml": ml_result}

    for name, sig in sources.items():
        w = 0.4 if name == "ta" else 0.3
        if sig["direction"] == "UP":
            up_weight += sig["confidence"] * w
        elif sig["direction"] == "DOWN":
            down_weight += sig["confidence"] * w

    combined_dir = "UP" if up_weight > down_weight else "DOWN"
    combined_conf = round((up_weight + down_weight) / 1.0, 3)

    result = {
        "symbol": symbol,
        "ta": ta_result,
        "chronos": chronos_result,
        "ml": ml_result,
        "sentiment": sentiment_result,
        "combined_direction": combined_dir,
        "combined_confidence": combined_conf,
    }

    return sanitize(result)
