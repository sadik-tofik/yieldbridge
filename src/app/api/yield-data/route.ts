import { NextResponse } from "next/server";
import { generateYieldHistory } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const days = Math.min(parseInt(searchParams.get("days") ?? "90"), 365);

  const data = generateYieldHistory(days);

  return NextResponse.json({
    success: true,
    data,
    meta: {
      days,
      currentApy:    data[data.length - 1]?.apy ?? 4.9,
      totalYield:    data[data.length - 1]?.cumulativeYield ?? 0,
      tvl:           data[data.length - 1]?.tvl ?? 0,
      generatedAt:   new Date().toISOString(),
    },
  });
}
