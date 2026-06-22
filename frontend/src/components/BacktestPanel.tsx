import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, Award, AlertTriangle, BarChart2 } from 'lucide-react';
import type { BacktestMetrics } from '../types';

interface Props {
  metrics: BacktestMetrics | null;
  equityCurve: Array<{ trade: number; equity: number }> | null;
  loading: boolean;
}

function MetricCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="bg-white/3 rounded-lg p-3 border border-white/5">
      <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
        {icon} {label}
      </div>
      <div className={`text-lg font-bold ${color}`}>{value}</div>
    </div>
  );
}

export default function BacktestPanel({ metrics, equityCurve, loading }: Props) {
  if (loading) {
    return (
      <div className="glass p-4">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Backtest Results</h2>
        <div className="h-48 bg-white/5 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!metrics) return null;

  return (
    <div className="glass p-4 fade-in">
      <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Backtest Results</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <MetricCard
          icon={<TrendingUp size={12} />}
          label="Sharpe Ratio"
          value={metrics.sharpe.toFixed(2)}
          color={metrics.sharpe > 1 ? 'text-green' : metrics.sharpe > 0 ? 'text-yellow' : 'text-red'}
        />
        <MetricCard
          icon={<Award size={12} />}
          label="Win Rate"
          value={`${(metrics.win_rate * 100).toFixed(0)}%`}
          color={metrics.win_rate > 0.55 ? 'text-green' : 'text-yellow'}
        />
        <MetricCard
          icon={<BarChart2 size={12} />}
          label="Profit Factor"
          value={metrics.profit_factor.toFixed(2)}
          color={metrics.profit_factor > 1.5 ? 'text-green' : 'text-yellow'}
        />
        <MetricCard
          icon={<AlertTriangle size={12} />}
          label="Max Drawdown"
          value={`${(metrics.max_dd * 100).toFixed(1)}%`}
          color="text-red"
        />
      </div>

      {equityCurve && equityCurve.length > 0 && (
        <div className="bg-white/3 rounded-lg p-3 border border-white/5">
          <div className="text-xs text-text-secondary mb-2">Equity Curve</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={equityCurve}>
              <XAxis dataKey="trade" stroke="#555" tick={{ fontSize: 10 }} />
              <YAxis stroke="#555" tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                labelStyle={{ color: '#8888aa' }}
              />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" />
              <Line
                type="monotone"
                dataKey="equity"
                stroke="#00d4ff"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 text-xs text-text-secondary">
        {metrics.total_trades} trades · avg {metrics.avg_duration.toFixed(0)} bars per trade
      </div>
    </div>
  );
}
