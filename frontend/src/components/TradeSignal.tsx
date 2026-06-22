import type { FullSignal, RiskData } from '../types';
import { Zap, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface Props {
  signal: FullSignal | null;
  risk: RiskData | null;
}

export default function TradeSignal({ signal, risk }: Props) {
  if (!signal) return null;

  const dir = signal.combined_direction;
  const conf = signal.combined_confidence;
  const isUp = dir === 'UP';
  const isDown = dir === 'DOWN';

  const action = isUp ? 'BUY' : isDown ? 'SELL' : 'HOLD';
  const actionColor = isUp ? 'text-green' : isDown ? 'text-red' : 'text-yellow';
  const bgColor = isUp ? 'from-green/10 to-transparent' : isDown ? 'from-red/10 to-transparent' : 'from-yellow/10 to-transparent';
  const borderColor = isUp ? 'border-green/30' : isDown ? 'border-red/30' : 'border-yellow/30';

  return (
    <div className={`glass p-4 bg-gradient-to-br ${bgColor} border ${borderColor} fade-in`}>
      <div className="flex items-center gap-2 mb-3">
        <Zap size={16} className={actionColor} />
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">Trade Signal</h2>
      </div>

      <div className="flex items-center gap-3 mb-3">
        {isUp ? <TrendingUp size={28} className="text-green" /> :
         isDown ? <TrendingDown size={28} className="text-red" /> :
         <Minus size={28} className="text-yellow" />}
        <div>
          <div className={`text-3xl font-black ${actionColor}`}>{action}</div>
          <div className="text-xs text-text-secondary">
            Confidence: {(conf * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {dir === 'NEUTRAL' && (
        <div className="bg-white/5 rounded-lg p-3 text-center text-sm text-text-secondary mb-3">
          No clear directional bias. Wait for signal alignment.
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-white/5 rounded-lg p-2">
          <div className="text-[10px] text-text-secondary">Entry</div>
          <div className="text-sm font-bold text-white">
            {risk ? 'Market' : '—'}
          </div>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <div className="text-[10px] text-text-secondary">Stop Loss</div>
          <div className={`text-sm font-bold ${risk ? 'text-red' : 'text-text-secondary'}`}>
            {risk ? `$${risk.stop_loss.toLocaleString()}` : '—'}
          </div>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <div className="text-[10px] text-text-secondary">Take Profit</div>
          <div className={`text-sm font-bold ${risk ? 'text-green' : 'text-text-secondary'}`}>
            {risk ? `$${risk.take_profit.toLocaleString()}` : '—'}
          </div>
        </div>
      </div>
    </div>
  );
}
