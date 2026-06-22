import { useEffect, useState } from 'react';
import { fetchRisk } from '../api';
import type { RiskData } from '../types';
import { Shield, Target, AlertTriangle, BarChart } from 'lucide-react';

interface Props {
  symbol: string;
  confidence: number;
  direction: string;
  onRiskData?: (data: RiskData) => void;
}

export default function RiskPanel({ symbol, confidence, direction, onRiskData }: Props) {
  const [risk, setRisk] = useState<RiskData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!direction || direction === 'NEUTRAL') return;
    setLoading(true);
    fetchRisk(symbol, confidence, direction)
      .then(data => { setRisk(data); onRiskData?.(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [symbol, confidence, direction]);

  if (loading) {
    return (
      <div className="glass p-4">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Risk Management</h2>
        <div className="h-40 bg-white/5 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!risk) return null;

  const tpProb = Math.round(risk.monte_carlo.tp_probability * 100);
  const slProb = Math.round(risk.monte_carlo.sl_probability * 100);

  return (
    <div className="glass p-4 fade-in">
      <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Risk Management</h2>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/3 rounded-lg p-3 border border-white/5">
          <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
            <Shield size={12} /> Position Size
          </div>
          <div className="text-lg font-bold text-cyan">{risk.position_size_pct.toFixed(2)}%</div>
        </div>
        <div className="bg-white/3 rounded-lg p-3 border border-white/5">
          <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
            <Target size={12} /> Risk:Reward
          </div>
          <div className="text-lg font-bold text-green">1:{risk.risk_reward_ratio.toFixed(1)}</div>
        </div>
        <div className="bg-white/3 rounded-lg p-3 border border-white/5">
          <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
            <AlertTriangle size={12} /> Stop Loss
          </div>
          <div className="text-lg font-bold text-red">${risk.stop_loss.toLocaleString()}</div>
        </div>
        <div className="bg-white/3 rounded-lg p-3 border border-white/5">
          <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
            <BarChart size={12} /> Take Profit
          </div>
          <div className="text-lg font-bold text-green">${risk.take_profit.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-white/3 rounded-lg p-3 border border-white/5 mb-3">
        <div className="text-xs text-text-secondary mb-2">Value at Risk (95% / 99%)</div>
        <div className="flex gap-4">
          <span className="text-sm font-mono text-red">{(risk.var_95 * 100).toFixed(2)}%</span>
          <span className="text-sm font-mono text-red">{(risk.var_99 * 100).toFixed(2)}%</span>
        </div>
      </div>

      <div className="bg-white/3 rounded-lg p-3 border border-white/5">
        <div className="text-xs text-text-secondary mb-2">Monte Carlo (10k sims)</div>
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-green">TP Hit</span>
              <span className="text-green">{tpProb}%</span>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-green rounded-full" style={{ width: `${tpProb}%` }} />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-red">SL Hit</span>
              <span className="text-red">{slProb}%</span>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-red rounded-full" style={{ width: `${slProb}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
