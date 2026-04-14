import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUsdt(amount: number, decimals = 2): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatCompact(amount: number): string {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000)     return `${(amount / 1_000).toFixed(2)}K`;
  return amount.toFixed(2);
}

export function formatPercent(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

export function bpsToPercent(bps: number): number {
  return bps / 100;
}

export function shortenAddress(addr: string): string {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function usdtRaw(amount: number): bigint {
  return BigInt(Math.floor(amount * 1e6));
}

export function rawToUsdt(raw: bigint): number {
  return Number(raw) / 1e6;
}

export function ybUsdtRaw(amount: number): bigint {
  return BigInt(Math.floor(amount * 1e18));
}

export function rawToYbUsdt(raw: bigint): number {
  return Number(raw) / 1e18;
}

export function timeAgo(timestamp: number): string {
  const diff = Date.now() / 1000 - timestamp;
  if (diff < 60)    return `${Math.floor(diff)}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// Generate chart history anchored to real current TVL
export function generateYieldHistory(
  days = 90,
  currentTvl = 66_000
): { date: string; apy: number; cumulativeYield: number; tvl: number }[] {
  const data = [];
  const baseApy = 4.9;

  // Work backwards from current TVL so the chart ends at the real number
  const startTvl = currentTvl * 0.3; // 30% of today's TVL 90 days ago
  let tvl = startTvl;
  let cumulativeYield = 0;

  const tvlStep = (currentTvl - startTvl) / days;

  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const apy   = baseApy + (Math.random() - 0.5) * 0.3;
    const daily = (tvl * apy) / 100 / 365;
    cumulativeYield += daily;
    tvl += tvlStep + (Math.random() - 0.4) * 500;

    data.push({
      date:            date.toISOString().split("T")[0],
      apy:             parseFloat(apy.toFixed(2)),
      cumulativeYield: parseFloat(cumulativeYield.toFixed(2)),
      tvl:             Math.max(0, Math.floor(tvl)),
    });
  }
  return data;
}

export const MMF_COMPARISONS = [
  { name: "YieldBridge",      apy: 4.90, minInvestment: 1,         liquidity: "Instant", onChain: true,  riskLevel: "Low"    as const },
  { name: "BlackRock BUIDL",  apy: 4.75, minInvestment: 5_000_000, liquidity: "T+0",     onChain: true,  riskLevel: "Low"    as const },
  { name: "Franklin OnChain", apy: 4.62, minInvestment: 20,        liquidity: "T+1",     onChain: true,  riskLevel: "Low"    as const },
  { name: "Ondo USDY",        apy: 4.50, minInvestment: 500,       liquidity: "T+1",     onChain: true,  riskLevel: "Low"    as const },
  { name: "Traditional MMF",  apy: 4.30, minInvestment: 1_000,     liquidity: "T+1",     onChain: false, riskLevel: "Low"    as const },
  { name: "Savings Account",  apy: 0.50, minInvestment: 0,         liquidity: "Instant", onChain: false, riskLevel: "Low"    as const },
  { name: "USDT Aave Pool",   apy: 3.20, minInvestment: 1,         liquidity: "Instant", onChain: true,  riskLevel: "Medium" as const },
];
