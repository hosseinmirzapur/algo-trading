import { useEffect, useRef, useState } from 'react';
import { createChart, CandlestickSeries, HistogramSeries, type IChartApi, ColorType } from 'lightweight-charts';
import { fetchCandles } from '../api';
import type { Candle } from '../types';

interface Props {
  symbol: string;
  timeframe: string;
}

export default function PriceChart({ symbol, timeframe }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#8888aa',
      },
      grid: {
        vertLines: { color: 'rgba(255,255,255,0.03)' },
        horzLines: { color: 'rgba(255,255,255,0.03)' },
      },
      crosshair: {
        mode: 0,
      },
      rightPriceScale: {
        borderColor: 'rgba(255,255,255,0.06)',
      },
      timeScale: {
        borderColor: 'rgba(255,255,255,0.06)',
        timeVisible: true,
      },
      width: containerRef.current.clientWidth,
      height: 400,
    });

    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00ff88',
      downColor: '#ff3366',
      borderDownColor: '#ff3366',
      borderUpColor: '#00ff88',
      wickDownColor: '#ff3366',
      wickUpColor: '#00ff88',
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: 'rgba(0, 212, 255, 0.2)',
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });

    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchCandles(symbol, timeframe, 500);
        const candles: Candle[] = data.candles;

        candleSeries.setData(
          candles.map(c => ({
            time: c.timestamp as unknown as number,
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
          }))
        );

        volumeSeries.setData(
          candles.map(c => ({
            time: c.timestamp as unknown as number,
            value: c.volume,
            color: c.close >= c.open ? 'rgba(0,255,136,0.15)' : 'rgba(255,51,102,0.15)',
          }))
        );

        chart.timeScale().fitContent();
      } catch { /* skip */ }
      setLoading(false);
    };

    load();
    const iv = setInterval(load, 30000);

    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      clearInterval(iv);
      ro.disconnect();
      chart.remove();
    };
  }, [symbol, timeframe]);

  return (
    <div className="glass p-4 relative">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">Price Chart</h2>
        <span className="text-xs text-text-secondary">{timeframe}</span>
      </div>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-bg-primary/50 rounded-xl z-10">
          <div className="w-6 h-6 border-2 border-cyan border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <div ref={containerRef} className="rounded-lg overflow-hidden" />
    </div>
  );
}
