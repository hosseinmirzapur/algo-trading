import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import PriceChart from './components/PriceChart';
import SignalPanel from './components/SignalPanel';
import RiskPanel from './components/RiskPanel';
import SentimentPanel from './components/SentimentPanel';
import BacktestPanel from './components/BacktestPanel';
import TradeSignal from './components/TradeSignal';
import SignalInfo from './components/SignalInfo';
import { fetchSignals, fetchBacktest } from './api';
import type { FullSignal, BacktestData, RiskData } from './types';

const TIMEFRAMES = ['1m', '5m', '15m', '1h'];

export default function App() {
  const [symbol, setSymbol] = useState('BTC/USDT');
  const [timeframe, setTimeframe] = useState('5m');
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
    <div className="min-h-screen bg-bg-primary p-3 md:p-6 space-y-3 md:space-y-4">
      <Header symbol={symbol} onSymbolChange={setSymbol} />

      <div className="flex gap-1.5 md:gap-2 overflow-x-auto pb-1">
        {TIMEFRAMES.map(tf => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className={`px-2.5 md:px-3 py-1 rounded-lg text-[11px] md:text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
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
          className="px-2.5 md:px-3 py-1 rounded-lg text-[11px] md:text-xs font-semibold bg-magenta/20 text-magenta border border-magenta/30 hover:bg-magenta/30 transition-all ml-auto whitespace-nowrap shrink-0"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-4">
        <div className="lg:col-span-2 space-y-3 md:space-y-4">
          <PriceChart symbol={symbol} timeframe={timeframe} />
          <BacktestPanel
            metrics={backtest?.metrics ?? null}
            equityCurve={backtest?.equity_curve ?? null}
            loading={backtestLoading}
          />
          <SignalInfo />
        </div>

        <div className="space-y-3 md:space-y-4">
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
