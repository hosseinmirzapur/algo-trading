export interface Candle {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Ticker {
  symbol: string;
  last: number;
  bid: number;
  ask: number;
  change_24h: number;
  change_pct_24h: number;
  volume_24h: number;
  high_24h: number;
  low_24h: number;
}

export interface TASignal {
  direction: string;
  confidence: number;
  signals: Record<string, boolean>;
  indicators: Record<string, number>;
}

export interface DirectionSignal {
  direction: string;
  confidence: number;
}

export interface SentimentData {
  net_sentiment: number;
  confidence: number;
  positive_pct: number;
  negative_pct: number;
}

export interface FullSignal {
  symbol: string;
  ta: TASignal;
  chronos: DirectionSignal;
  ml: DirectionSignal;
  sentiment: SentimentData;
  combined_direction: string;
  combined_confidence: number;
}

export interface RiskData {
  position_size_pct: number;
  stop_loss: number;
  take_profit: number;
  risk_reward_ratio: number;
  var_95: number;
  var_99: number;
  monte_carlo: {
    sl_probability: number;
    tp_probability: number;
    uncertainty: number;
  };
}

export interface BacktestMetrics {
  sharpe: number;
  win_rate: number;
  profit_factor: number;
  max_dd: number;
  total_trades: number;
  avg_duration: number;
}

export interface BacktestData {
  metrics: BacktestMetrics;
  equity_curve: Array<{ trade: number; equity: number }>;
  trades: Array<{ pnl: number; bars: number }>;
}
