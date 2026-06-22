import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import PriceChart from './components/PriceChart';
import SignalPanel from './components/SignalPanel';
import RiskPanel from './components/RiskPanel';
import SentimentPanel from './components/SentimentPanel';
import BacktestPanel from './components/BacktestPanel';
import TradeSignal from './components/TradeSignal';
import { fetchSignals, fetchBacktest } from './api';
import type { FullSignal, BacktestData, RiskData } from './types';

const TIMEFRAMES = ['15m', '1h', '4h'];

export default function App() {
  const [symbol, setSymbol] = useState('BTC/USDT');
  const [timeframe, setTimeframe] = useState('1h');
  const [signals, setSignals] = useState<FullSignal | null>(null);
  const [signalsLoading, setSignalsLoading] = useState(true);
  const [backtest, setBacktest] = useState<BacktestData | null>(null);
  const [backtestLoading, setBacktestLoading] = useState(false);
  const [riskData, setRiskData] = useState<RiskData | null>(null);

  const loadSignals = useCallback(async () => {
    setSignalsLoading(true);
    try {
      const data = await fetchSignals(symbol);
      setSignals(data);
    } catch { /* skip */ }
    setSignalsLoading(false);
  }, [symbol]);

  const loadBacktest = useCallback(async () => {
    setBacktestLoading(true);
    try {
      const data = await fetchBacktest(symbol, timeframe, 500);
      setBacktest(data);
    } catch { /* skip */ }
    setBacktestLoading(false);
  }, [symbol, timeframe]);

  useEffect(() => {
    loadSignals();
    loadBacktest();
  }, [loadSignals, loadBacktest]);

  return (
    <div className="min-h-screen bg-bg-primary p-4 md:p-6 space-y-4">
      <Header symbol={symbol} onSymbolChange={setSymbol} />

      <div className="flex gap-2">
        {TIMEFRAMES.map(tf => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              tf === timeframe
                ? 'bg-cyan/20 text-cyan border border-cyan/30'
                : 'bg-white/5 text-text-secondary hover:bg-white/10 border border-transparent'
            }`}
          >
            {tf}
          </button>
        ))}
        <button
          onClick={() => { loadSignals(); loadBacktest(); }}
          className="px-3 py-1 rounded-lg text-xs font-semibold bg-magenta/20 text-magenta border border-magenta/30 hover:bg-magenta/30 transition-all ml-auto"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <PriceChart symbol={symbol} timeframe={timeframe} />
          <BacktestPanel
            metrics={backtest?.metrics ?? null}
            equityCurve={backtest?.equity_curve ?? null}
            loading={backtestLoading}
          />
        </div>

        <div className="space-y-4">
          <TradeSignal signal={signals} risk={riskData} />
          <SignalPanel data={signals} loading={signalsLoading} />
          <SentimentPanel data={signals?.sentiment ?? null} loading={signalsLoading} />
          <RiskPanel
            symbol={symbol}
            confidence={signals?.combined_confidence ?? 0.5}
            direction={signals?.combined_direction ?? 'NEUTRAL'}
            onRiskData={setRiskData}
          />
        </div>
      </div>
    </div>
  );
}
