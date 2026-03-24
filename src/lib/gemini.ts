import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function analyzeStocks(stockData: any) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const tickers = Object.keys(stockData);
  const summaries = tickers.map((t) => {
    const d = stockData[t];
    return `${t}: 1Y return ${d.return1Y ?? "N/A"}%, 5Y return ${d.return5Y ?? "N/A"}%, 10Y return ${d.return10Y ?? "N/A"}%, Market Cap ${d.marketCap ?? "N/A"}, P/E ${d.pe ?? "N/A"}`;
  });

  const prompt = `You are a financial analyst. Given the following stock data for ${tickers.join(", ")}:

${summaries.join("\n")}

Analyze these stocks and provide:
1. CORRELATION: How these stocks correlate with each other and the broader market. Discuss sector overlap and diversification.
2. PATTERNS: Key patterns in their historical performance, momentum, and relative strength.
3. OUTLOOK: Forward-looking outlook with specific conditions to watch (earnings, macro events, sector trends).

Respond in JSON format:
{"correlation": "...", "patterns": "...", "outlook": "..."}

Keep each section to 2-3 paragraphs. Be specific with data references.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }

  return {
    correlation: text,
    patterns: "",
    outlook: "",
  };
}
