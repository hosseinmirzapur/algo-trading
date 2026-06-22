import { Brain, BarChart3, Activity, TrendingUp, TrendingDown, Minus, Gauge } from 'lucide-react';

const sources = [
  {
    name: 'Chronos (Time-Series ML)',
    icon: <Brain size={14} className="text-cyan" />,
    description: 'Amazon Chronos-Tiny foundation model trained on diverse time series. Forecasts the next 12 candles and converts the predicted price change into a direction + confidence score.',
  },
  {
    name: 'XGBoost (Gradient Boosting)',
    icon: <BarChart3 size={14} className="text-magenta" />,
    description: 'Lightweight gradient boosting classifier trained on 15+ engineered features (RSI, MACD, ATR, lagged returns, volatility). Predicts whether the next candle will close up or down.',
  },
  {
    name: 'Technical Analysis',
    icon: <Activity size={14} className="text-green" />,
    description: 'Composite signal from 6 institutional indicators: KAMA (adaptive trend), VWAP (smart money), CVD (buy/sell pressure), Chandelier Exit (trailing stop), RSI (momentum), and MACD (trend).',
  },
  {
    name: 'Sentiment Analysis',
    icon: <Gauge size={14} className="text-yellow" />,
    description: 'VADER rule-based sentiment analyzer optimized for social media text, blended with TextBlob pattern-based polarity. Measures market mood from -1 (bearish) to +1 (bullish).',
  },
];

export default function SignalInfo() {
  return (
    <div className="glass p-4 fade-in">
      <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Signal Sources Explained</h2>
      <div className="space-y-3">
        {sources.map(s => (
          <div key={s.name} className="bg-white/3 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-2 mb-1.5">
              {s.icon}
              <span className="text-xs font-semibold text-white">{s.name}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-text-secondary">{s.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
