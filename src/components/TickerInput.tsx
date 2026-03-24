"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TickerInputProps {
  onSubmit: (tickers: string[]) => void;
  loading: boolean;
}

export default function TickerInput({ onSubmit, loading }: TickerInputProps) {
  const [inputs, setInputs] = useState(["AMZN", "TSLA", "NVDA"]);

  const handleChange = (index: number, value: string) => {
    const next = [...inputs];
    next[index] = value.toUpperCase();
    setInputs(next);
  };

  const handleSubmit = () => {
    const tickers = inputs.map((t) => t.trim()).filter(Boolean);
    if (tickers.length > 0) onSubmit(tickers);
  };

  const activeTickers = inputs.filter((t) => t.trim());

  return (
    <div className="space-y-3">
      <div className="flex gap-3 items-end">
        {inputs.map((val, i) => (
          <div key={i} className="flex-1">
            <label className="text-xs text-slate-400 mb-1 block">
              Ticker {i + 1}
            </label>
            <Input
              value={val}
              onChange={(e) => handleChange(i, e.target.value)}
              placeholder="e.g. AAPL"
              className="bg-[#1e293b] border-slate-600 text-white placeholder:text-slate-500"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>
        ))}
        <Button
          onClick={handleSubmit}
          disabled={loading || activeTickers.length === 0}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6"
          size="lg"
        >
          {loading ? "Analyzing..." : "Analyze"}
        </Button>
      </div>
      <div className="flex gap-2">
        {activeTickers.map((t) => (
          <Badge key={t} variant="secondary" className="bg-slate-700 text-slate-200">
            {t}
          </Badge>
        ))}
      </div>
    </div>
  );
}
