from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import market, signals, risk, backtest
from app.core.config import settings

app = FastAPI(title=settings.app_name, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(market.router)
app.include_router(signals.router)
app.include_router(risk.router)
app.include_router(backtest.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
