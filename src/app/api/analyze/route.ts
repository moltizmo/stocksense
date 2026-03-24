import { NextRequest, NextResponse } from "next/server";
import { analyzeStocks } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const { stockData } = await request.json();

    if (!stockData || Object.keys(stockData).length === 0) {
      return NextResponse.json(
        { error: "stockData required" },
        { status: 400 }
      );
    }

    const analysis = await analyzeStocks(stockData);
    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze stocks" },
      { status: 500 }
    );
  }
}
