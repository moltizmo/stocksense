"use client";

import { useState } from "react";
import TickerInput from "@/components/TickerInput";
import StockChart from "@/components/StockChart";
import StatsBar from "@/components/StatsBar";
import AnalysisPanel from "@/components/AnalysisPanel";
import { calcReturn, formatMarketCap } from "@/lib/yahoo";

interface Analysis {
  correlation: string;
  patterns: string;
  outlook: string;
}

export default function Home() {
  const [tickers, setTickers] = useState<string[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [stockData, setStockData] = useState<Record<string, any>>({});
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (newTickers: string[]) => {
    setLoading(true);
    setAnalyzing(false);
    setError(null);
    setAnalysis(null);
    setTickers(newTickers);

    try {
      const res = await fetch(
        `/api/stock?tickers=${newTickers.join(",")}`
      );
      const json = await res.json();

      if (!res.ok) throw new Error(json.error || "Failed to fetch stock data");

      setStockData(json.tickers);
      setLoading(false);

      // Start AI analysis
      setAnalyzing(true);
      const analyzeData: Record<string, unknown> = {};
      for (const t of newTickers) {
        const d = json.tickers[t];
        if (d && !d.error) {
          analyzeData[t] = {
            return1Y: calcReturn(d.history, 365)?.toFixed(1),
            return5Y: calcReturn(d.history, 1825)?.toFixed(1),
            return10Y: calcReturn(d.history, 3650)?.toFixed(1),
            marketCap: formatMarketCap(d.quote?.price?.marketCap),
            pe: d.quote?.summaryDetail?.trailingPE?.toFixed(1) ?? null,
          };
        }
      }

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockData: analyzeData }),
      });
      const analyzeJson = await analyzeRes.json();

      if (analyzeRes.ok && analyzeJson.analysis) {
        setAnalysis(analyzeJson.analysis);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
      setAnalyzing(false);
    }
  };

  const chartData: Record<string, { date: string; close: number }[]> = {};
  const quotes: unknown[] = [];
  for (const t of tickers) {
    const d = stockData[t];
    if (d && !d.error) {
      chartData[t] = d.history;
      quotes.push(d.quote);
    } else {
      quotes.push(null);
    }
  }

  const hasData = Object.keys(chartData).length > 0;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">StockSense</h1>
          <p className="text-slate-400">
            AI-powered stock comparison
          </p>
        </div>

        {/* Ticker Input */}
        <TickerInput onSubmit={handleSubmit} loading={loading} />

        {/* Error */}
        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Loading skeleton for chart */}
        {loading && (
          <div className="bg-[#1e293b] rounded-lg h-[400px] animate-pulse" />
        )}

        {/* Chart */}
        {hasData && !loading && <StockChart data={chartData} />}

        {/* Stats */}
        {hasData && !loading && (
          <StatsBar tickers={tickers} quotes={quotes} histories={chartData} />
        )}

        {/* AI Analysis */}
        <AnalysisPanel analysis={analysis} loading={analyzing} />
      </div>
    </div>
  );
}
