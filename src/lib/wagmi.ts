import { http, createConfig } from "wagmi";
import { defineChain } from "viem";
import { injected } from "wagmi/connectors";

export const hashkeyMainnet = defineChain({
  id: 177,
  name: "HashKey Chain",
  nativeCurrency: { name: "HSK", symbol: "HSK", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://mainnet.hsk.xyz"] },
    public:  { http: ["https://mainnet.hsk.xyz"] },
  },
  blockExplorers: {
    default: { name: "HashKey Explorer", url: "https://explorer.hsk.xyz" },
  },
});

export const hashkeyTestnet = defineChain({
  id: 133,
  name: "HashKey Chain Testnet",
  nativeCurrency: { name: "HSK", symbol: "HSK", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://testnet.hsk.xyz"] },
    public:  { http: ["https://testnet.hsk.xyz"] },
  },
  blockExplorers: {
    default: { name: "HashKey Testnet Explorer", url: "https://testnet-explorer.hsk.xyz" },
  },
  testnet: true,
});

export const wagmiConfig = createConfig({
  chains: [hashkeyMainnet, hashkeyTestnet],
  connectors: [injected()],
  transports: {
    [hashkeyMainnet.id]: http("https://mainnet.hsk.xyz"),
    [hashkeyTestnet.id]: http("https://testnet.hsk.xyz"),
  },
  ssr: true,
});

export const VAULT_ABI = [
  { name: "exchangeRate",    type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "yieldBps",        type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "totalDeposited",  type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "depositCap",      type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "minDeposit",      type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "withdrawalFeeBps",type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "balanceOf",       type: "function", stateMutability: "view", inputs: [{ name: "account", type: "address" }], outputs: [{ type: "uint256" }] },
  { name: "balanceInUsdt",   type: "function", stateMutability: "view", inputs: [{ name: "user", type: "address" }], outputs: [{ type: "uint256" }] },
  { name: "previewDeposit",  type: "function", stateMutability: "view", inputs: [{ name: "usdtAmount", type: "uint256" }], outputs: [{ type: "uint256" }] },
  { name: "previewWithdraw", type: "function", stateMutability: "view", inputs: [{ name: "ybUsdtAmount", type: "uint256" }], outputs: [{ name: "usdtNet", type: "uint256" }, { name: "fee", type: "uint256" }] },
  { name: "deposit",         type: "function", stateMutability: "nonpayable", inputs: [{ name: "usdtAmount", type: "uint256" }], outputs: [] },
  { name: "withdraw",        type: "function", stateMutability: "nonpayable", inputs: [{ name: "ybUsdtAmount", type: "uint256" }], outputs: [] },
  { name: "Deposited",  type: "event", inputs: [{ name: "user", type: "address", indexed: true }, { name: "usdtAmount", type: "uint256" }, { name: "ybUsdtMinted", type: "uint256" }] },
  { name: "Withdrawn",  type: "event", inputs: [{ name: "user", type: "address", indexed: true }, { name: "ybUsdtBurned", type: "uint256" }, { name: "usdtReturned", type: "uint256" }, { name: "fee", type: "uint256" }] },
] as const;

export const ERC20_ABI = [
  { name: "approve",   type: "function", stateMutability: "nonpayable", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] },
  { name: "allowance", type: "function", stateMutability: "view",       inputs: [{ name: "owner", type: "address" }, { name: "spender", type: "address" }], outputs: [{ type: "uint256" }] },
  { name: "balanceOf", type: "function", stateMutability: "view",       inputs: [{ name: "account", type: "address" }], outputs: [{ type: "uint256" }] },
  { name: "decimals",  type: "function", stateMutability: "view",       inputs: [], outputs: [{ type: "uint8" }] },
  { name: "mint",      type: "function", stateMutability: "nonpayable", inputs: [{ name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [] },
] as const;

export const ATTESTATION_ABI = [
  { name: "attestationCount",      type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "latestAttestation",     type: "function", stateMutability: "view", inputs: [], outputs: [{ components: [{ name: "timestamp", type: "uint256" }, { name: "totalNavUsdt", type: "uint256" }, { name: "totalVaultDeposits", type: "uint256" }, { name: "documentHash", type: "bytes32" }, { name: "documentUri", type: "string" }, { name: "attester", type: "address" }, { name: "valid", type: "bool" }], type: "tuple" }] },
  { name: "collateralisationRatio",type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

export const CONTRACTS = {
  vault:       (process.env.NEXT_PUBLIC_YIELDBRIDGE_VAULT_ADDRESS ?? "0x0") as `0x${string}`,
  usdt:        (process.env.NEXT_PUBLIC_USDT_ADDRESS              ?? "0x0") as `0x${string}`,
  attestation: (process.env.NEXT_PUBLIC_MMF_TOKEN_ADDRESS         ?? "0x0") as `0x${string}`,
};
