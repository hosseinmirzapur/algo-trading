import { useState, useEffect } from 'react';
import { fetchTicker } from '../api';
import type { Ticker } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const SYMBOLS = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'XRP/USDT', 'DOGE/USDT', 'ADA/USDT', 'TRX/USDT'];

interface Props {
  symbol: string;
  onSymbolChange: (s: string) => void;
}

export default function Header({ symbol, onSymbolChange }: Props) {
  const [ticker, setTicker] = useState<Ticker | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const t = await fetchTicker(symbol);
        if (active) setTicker(t);
      } catch { /* skip */ }
    };
    load();
    const iv = setInterval(load, 15000);
    return () => { active = false; clearInterval(iv); };
  }, [symbol]);

  const change = ticker?.change_pct_24h ?? 0;
  const isUp = change > 0;
  const isDown = change < 0;

  return (
    <header className="glass px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${ticker ? 'bg-green animate-pulse-slow' : 'bg-yellow'}`} />
          <span className="text-lg font-bold text-white">{symbol}</span>
        </div>
        {ticker && (
          <>
            <span className="text-2xl font-mono font-bold text-white">
              ${ticker.last.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={`flex items-center gap-1 text-sm font-semibold ${isUp ? 'text-green' : isDown ? 'text-red' : 'text-text-secondary'}`}>
              {isUp ? <TrendingUp size={14} /> : isDown ? <TrendingDown size={14} /> : <Minus size={14} />}
              {change > 0 ? '+' : ''}{change.toFixed(2)}%
            </span>
          </>
        )}
      </div>
      <div className="flex gap-2">
        {SYMBOLS.map(s => (
          <button
            key={s}
            onClick={() => onSymbolChange(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              s === symbol
                ? 'bg-cyan/20 text-cyan border border-cyan/30'
                : 'bg-white/5 text-text-secondary hover:bg-white/10 hover:text-white border border-transparent'
            }`}
          >
            {s.replace('/USDT', '')}
          </button>
        ))}
      </div>
    </header>
  );
}
