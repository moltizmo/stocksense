import { NextRequest, NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance();

export async function GET(request: NextRequest) {
  const tickersParam = request.nextUrl.searchParams.get("tickers");
  if (!tickersParam) {
    return NextResponse.json(
      { error: "tickers parameter required" },
      { status: 400 }
    );
  }

  const tickers = tickersParam
    .split(",")
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  const results: Record<string, unknown> = {};

  await Promise.all(
    tickers.map(async (ticker) => {
      try {
        const [history, quote] = await Promise.all([
          yahooFinance.historical(ticker, {
            period1: "2015-01-01",
            interval: "1d",
          }),
          yahooFinance.quoteSummary(ticker, {
            modules: [
              "price",
              "defaultKeyStatistics",
              "summaryDetail",
              "calendarEvents",
              "earnings",
            ],
          }),
        ]);

        results[ticker] = {
          history: history.map((h: { date: Date; close: number }) => ({
            date: h.date.toISOString().split("T")[0],
            close: h.close,
          })),
          quote,
        };
      } catch (error) {
        console.error(`Error fetching ${ticker}:`, error);
        results[ticker] = {
          error: `Failed to fetch data for ${ticker}`,
          history: [],
          quote: null,
        };
      }
    })
  );

  return NextResponse.json({ tickers: results });
}
