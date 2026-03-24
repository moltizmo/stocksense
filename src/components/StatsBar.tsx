"use client";

import { formatMarketCap, calcReturn } from "@/lib/yahoo";

interface StatsBarProps {
  tickers: string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  quotes: any[];
  histories: { [ticker: string]: { date: string; close: number }[] };
}

function formatPrice(val: number | undefined | null): string {
  if (val == null) return "N/A";
  return `$${val.toFixed(2)}`;
}

function ReturnCell({ value }: { value: number | null }) {
  if (value === null) return <span className="text-slate-500">N/A</span>;
  const color = value >= 0 ? "text-green-400" : "text-red-400";
  return (
    <span className={color}>
      {value >= 0 ? "+" : ""}
      {value.toFixed(1)}%
    </span>
  );
}

export default function StatsBar({ tickers, quotes, histories }: StatsBarProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {tickers.map((ticker, i) => {
        const q = quotes[i];
        const price = q?.price;
        const summary = q?.summaryDetail;
        const history = histories[ticker] || [];
        const ytdReturn = calcReturn(history, 365 * (new Date().getMonth() + 1) / 12);
        const return1Y = calcReturn(history, 365);
        const return5Y = calcReturn(history, 1825);

        return (
          <div
            key={ticker}
            className="bg-[#1e293b] rounded-lg p-4 border border-slate-700"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">{ticker}</h3>
              <span className="text-xl font-bold text-white">
                {formatPrice(price?.regularMarketPrice)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-400">52W High</span>
                <p className="text-white">{formatPrice(summary?.fiftyTwoWeekHigh)}</p>
              </div>
              <div>
                <span className="text-slate-400">52W Low</span>
                <p className="text-white">{formatPrice(summary?.fiftyTwoWeekLow)}</p>
              </div>
              <div>
                <span className="text-slate-400">Market Cap</span>
                <p className="text-white">
                  {formatMarketCap(price?.marketCap)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">P/E Ratio</span>
                <p className="text-white">
                  {summary?.trailingPE?.toFixed(1) ?? "N/A"}
                </p>
              </div>
              <div>
                <span className="text-slate-400">YTD</span>
                <p><ReturnCell value={ytdReturn} /></p>
              </div>
              <div>
                <span className="text-slate-400">1Y</span>
                <p><ReturnCell value={return1Y} /></p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">5Y</span>
                <p><ReturnCell value={return5Y} /></p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
