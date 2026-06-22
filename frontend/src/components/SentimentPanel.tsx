import type { SentimentData } from '../types';
import { Smile, Meh, Frown } from 'lucide-react';

interface Props {
  data: SentimentData | null;
  loading: boolean;
}

export default function SentimentPanel({ data, loading }: Props) {
  if (loading) {
    return (
      <div className="glass p-4">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Sentiment</h2>
        <div className="h-32 bg-white/5 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!data) return null;

  const score = data.net_sentiment;
  const pct = Math.round((score + 1) / 2 * 100);
  const isBullish = score > 0.05;
  const isBearish = score < -0.05;

  return (
    <div className="glass p-4 fade-in">
      <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Sentiment Analysis</h2>

      <div className="flex items-center justify-center mb-4">
        <div className="relative w-32 h-32">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="40" fill="none"
              stroke={isBullish ? '#00ff88' : isBearish ? '#ff3366' : '#ffcc00'}
              strokeWidth="8"
              strokeDasharray={`${pct * 2.51} 251`}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {isBullish ? <Smile size={20} className="text-green mb-1" /> :
             isBearish ? <Frown size={20} className="text-red mb-1" /> :
             <Meh size={20} className="text-yellow mb-1" />}
            <span className="text-lg font-bold text-white">{score.toFixed(2)}</span>
            <span className="text-[10px] text-text-secondary">
              {isBullish ? 'Bullish' : isBearish ? 'Bearish' : 'Neutral'}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-text-secondary">Positive</span>
          <span className="text-green">{(data.positive_pct * 100).toFixed(0)}%</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-text-secondary">Negative</span>
          <span className="text-red">{(data.negative_pct * 100).toFixed(0)}%</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-text-secondary">Confidence</span>
          <span className="text-cyan">{(data.confidence * 100).toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
}
