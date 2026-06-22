from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "AlgoTrade Web"
    debug: bool = False
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    bitpin_base_url: str = "https://api.bitpin.org"
    default_symbol: str = "BTC/USDT"
    default_timeframe: str = "1h"
    default_limit: int = 500

    kelly_fraction: float = 0.25
    max_position_percent: float = 5.0
    daily_loss_limit_percent: float = 5.0
    confidence_threshold: float = 0.65


settings = Settings()
