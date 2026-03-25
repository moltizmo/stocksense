import { NextRequest, NextResponse } from "next/server";
import { default as YahooFinance } from "yahoo-finance2";

const yahooFinance = new YahooFinance({ suppressNotices: ["ripHistorical"] });

const today = new Date().toISOString().split("T")[0];
const tenYearsAgo = new Date(Date.now() - 10 * 365.25 * 24 * 60 * 60 * 1000)
  .toISOString()
  .split("T")[0];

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
        // Use chart() directly (historical() is deprecated + throws on null values)
        const [chartData, quote] = await Promise.all([
          yahooFinance.chart(ticker, {
            period1: tenYearsAgo,
            period2: today,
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

        // Extract OHLCV from chart quotes
        const history = (chartData.quotes || [])
          .filter((q: { close: number | null; date: Date }) => q.close !== null && q.close !== undefined)
          .map((q: { date: Date; close: number }) => ({
            date: new Date(q.date).toISOString().split("T")[0],
            close: q.close,
          }));

        results[ticker] = { history, quote };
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
