"use client";

import { useEffect, useRef } from "react";
import { createChart, LineSeries, type IChartApi } from "lightweight-charts";
import { calcReturn } from "@/lib/yahoo";

interface StockChartProps {
  data: { [ticker: string]: { date: string; close: number }[] };
  colors?: string[];
}

const DEFAULT_COLORS = ["#3b82f6", "#f59e0b", "#10b981"];

export default function StockChart({
  data,
  colors = DEFAULT_COLORS,
}: StockChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: "#0f172a" },
        textColor: "#94a3b8",
      },
      grid: {
        vertLines: { color: "#1e293b" },
        horzLines: { color: "#1e293b" },
      },
      width: containerRef.current.clientWidth,
      height: 400,
      timeScale: {
        borderColor: "#1e293b",
      },
      rightPriceScale: {
        borderColor: "#1e293b",
      },
    });

    chartRef.current = chart;

    const tickers = Object.keys(data);
    tickers.forEach((ticker, i) => {
      const history = data[ticker];
      if (!history || history.length === 0) return;

      const sorted = [...history].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      // Normalize to percentage change from first value
      const firstClose = sorted[0].close;
      const seriesData = sorted.map((h) => ({
        time: h.date as string,
        value: ((h.close - firstClose) / firstClose) * 100,
      }));

      const series = chart.addSeries(LineSeries, {
        color: colors[i % colors.length],
        lineWidth: 2,
        title: ticker,
      });
      series.setData(seriesData);
    });

    chart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [data, colors]);

  const tickers = Object.keys(data);

  return (
    <div className="relative">
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden" />
      <div className="absolute top-3 left-3 flex gap-3 z-10">
        {tickers.map((ticker, i) => {
          const history = data[ticker];
          const lastPrice =
            history && history.length > 0
              ? history[history.length - 1].close
              : 0;
          const ret10Y = calcReturn(history, 3650);
          return (
            <div
              key={ticker}
              className="flex items-center gap-2 bg-[#0f172a]/80 backdrop-blur px-2 py-1 rounded text-xs"
            >
              <span
                className="w-3 h-0.5 rounded"
                style={{ backgroundColor: colors[i % colors.length] }}
              />
              <span style={{ color: colors[i % colors.length] }}>
                {ticker}
              </span>
              <span className="text-slate-400">
                ${lastPrice.toFixed(2)}
              </span>
              {ret10Y !== null && (
                <span
                  className={ret10Y >= 0 ? "text-green-400" : "text-red-400"}
                >
                  {ret10Y >= 0 ? "+" : ""}
                  {ret10Y.toFixed(1)}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
