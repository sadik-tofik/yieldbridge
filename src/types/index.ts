export interface UserPosition {
  ybUsdtBalance: bigint;
  usdtValue: number;
  depositedUsdt: number;
  yieldEarned: number;
  yieldPercent: number;
}

export interface VaultStats {
  totalDeposited: number;
  totalUsers: number;
  exchangeRate: number;
  yieldBps: number;
  apyPercent: number;
  depositCap: number;
  utilizationPercent: number;
}

export interface Attestation {
  id: number;
  timestamp: number;
  totalNavUsdt: number;
  totalVaultDeposits: number;
  documentHash: string;
  documentUri: string;
  attester: string;
  valid: boolean;
  collateralisationRatio: number;
}

export interface YieldDataPoint {
  date: string;
  apy: number;
  cumulativeYield: number;
  tvl: number;
}

export interface Transaction {
  hash: string;
  type: "deposit" | "withdraw";
  amount: number;
  ybUsdtAmount: number;
  timestamp: number;
  status: "pending" | "confirmed" | "failed";
}

export interface MMFComparison {
  name: string;
  apy: number;
  minInvestment: number;
  liquidity: string;
  onChain: boolean;
  riskLevel: "Low" | "Medium" | "High";
}
