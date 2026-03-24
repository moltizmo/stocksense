# StockSense

AI-powered stock comparison tool that lets you compare up to 3 stocks side-by-side with interactive TradingView charts and Gemini AI analysis.

## Features

- **Interactive Charts** — TradingView lightweight-charts with normalized percentage returns for easy comparison across 10 years of data
- **Stock Statistics** — Current price, 52-week range, market cap, P/E ratio, and return metrics (YTD, 1Y, 5Y)
- **AI Analysis** — Google Gemini analyzes correlation, patterns, and forward outlook for your selected stocks
- **Dark Theme** — Full dark UI built with Tailwind CSS and shadcn/ui components

## Tech Stack

- Next.js 14 (App Router)
- TradingView lightweight-charts
- yahoo-finance2 for market data
- Google Gemini AI (gemini-2.0-flash)
- Tailwind CSS + shadcn/ui

## Setup

```bash
# Clone the repo
git clone https://github.com/moltizmo/stocksense.git
cd stocksense

# Install dependencies
npm install

# Add your Gemini API key
cp .env.example .env.local
# Edit .env.local and add your GEMINI_API_KEY

# Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the app.

## Usage

1. Enter up to 3 ticker symbols (defaults: AMZN, TSLA, NVDA)
2. Click "Analyze" to fetch 10 years of historical data
3. View the normalized comparison chart, stats grid, and AI analysis
