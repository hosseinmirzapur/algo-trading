import type {
  Candle, Ticker, FullSignal, RiskData, BacktestData,
} from './types';

const BASE = '';

async function get<T>(url: string): Promise<T> {
  const res = await fetch(`${BASE}${url}`);
  if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`);
  return res.json();
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${url} failed: ${res.status}`);
  return res.json();
}

export function fetchTicker(symbol: string) {
  return get<Ticker>(`/api/market/ticker?symbol=${encodeURIComponent(symbol)}`);
}

export function fetchCandles(symbol: string, timeframe: string, limit: number) {
  return get<{ candles: Candle[] }>(
    `/api/market/candles?symbol=${encodeURIComponent(symbol)}&timeframe=${timeframe}&limit=${limit}`
  );
}

export function fetchSignals(symbol: string) {
  return get<FullSignal>(`/api/signals?symbol=${encodeURIComponent(symbol)}`);
}

export function fetchRisk(symbol: string, confidence: number, direction: string) {
  return post<RiskData>('/api/risk/position-size', {
    symbol,
    confidence,
    direction,
    capital: 10000,
  });
}

export function fetchBacktest(symbol: string, timeframe: string, limit: number) {
  return post<BacktestData>('/api/backtest/run', { symbol, timeframe, limit, train_days: 60, test_days: 10 });
}
