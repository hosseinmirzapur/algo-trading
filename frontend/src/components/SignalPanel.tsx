import type { FullSignal } from '../types';
import { Brain, BarChart3, Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface Props {
  data: FullSignal | null;
  loading: boolean;
}

function DirBadge({ direction }: { direction: string }) {
  const colors: Record<string, string> = {
    UP: 'bg-green/15 text-green border-green/30',
    DOWN: 'bg-red/15 text-red border-red/30',
    NEUTRAL: 'bg-yellow/15 text-yellow border-yellow/30',
    SIDEWAYS: 'bg-yellow/15 text-yellow border-yellow/30',
  };
  const icons: Record<string, React.ReactNode> = {
    UP: <TrendingUp size={12} />,
    DOWN: <TrendingDown size={12} />,
    NEUTRAL: <Minus size={12} />,
    SIDEWAYS: <Minus size={12} />,
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${colors[direction] || colors.NEUTRAL}`}>
      {icons[direction]} {direction}
    </span>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct > 70 ? 'bg-green' : pct > 50 ? 'bg-yellow' : 'bg-red';
  return (
    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function SignalPanel({ data, loading }: Props) {
  if (loading) {
    return (
      <div className="glass p-4">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Signals</h2>
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-white/5 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const sources = [
    { name: 'Chronos (ML)', icon: <Brain size={16} />, result: data.chronos, color: 'cyan' },
    { name: 'XGBoost', icon: <BarChart3 size={16} />, result: data.ml, color: 'magenta' },
    { name: 'Technical Analysis', icon: <Activity size={16} />, result: data.ta, color: 'green' },
  ];

  return (
    <div className="glass p-4 fade-in">
      <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Signal Sources</h2>
      <div className="space-y-3">
        {sources.map(s => (
          <div key={s.name} className="bg-white/3 rounded-lg p-3 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                {s.icon} {s.name}
              </div>
              <DirBadge direction={s.result.direction} />
            </div>
            <div className="flex items-center gap-2">
              <ConfidenceBar value={s.result.confidence} />
              <span className="text-xs text-text-secondary whitespace-nowrap">{(s.result.confidence * 100).toFixed(0)}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
