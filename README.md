# YieldBridge 🏦

> Tokenized Money Market Fund on HashKey Chain — Real-world yield, fully on-chain.

[![HashKey Chain](https://img.shields.io/badge/HashKey%20Chain-Mainnet-gold)](https://hsk.xyz)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![APY](https://img.shields.io/badge/APY-4.90%25-green)](https://yieldbridge.finance)

## What is YieldBridge?

YieldBridge lets anyone deposit USDT on HashKey Chain and earn institutional Money Market Fund (MMF) yield — currently **4.90% APY** — with instant redemption, full on-chain transparency, and RWA attestation proofs.

**The problem**: $7 trillion sits in traditional MMFs. DeFi users can't access this yield without going through TradFi.

**The solution**: Tokenized vault that bridges institutional MMF yield on-chain with ybUSDT receipt tokens.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                      │
│   Landing · Dashboard · Deposit/Withdraw · Analytics     │
└──────────────────────┬──────────────────────────────────┘
                       │ wagmi + viem
┌──────────────────────▼──────────────────────────────────┐
│                  HashKey Chain (L2)                       │
│                                                          │
│  ┌──────────────────────┐  ┌──────────────────────────┐ │
│  │  YieldBridgeVault    │  │  RWAAttestationRegistry  │ │
│  │                      │  │                          │ │
│  │  · deposit(usdt)     │  │  · publishAttestation()  │ │
│  │  · withdraw(yb)      │  │  · latestAttestation()   │ │
│  │  · exchangeRate      │  │  · collateralisationRatio│ │
│  │  · ybUSDT (ERC-20)  │  │                          │ │
│  └──────────────────────┘  └──────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│              Real-World MMF Assets                       │
│   BlackRock BUIDL · Franklin OnChain · T-Bills           │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer      | Technology                              |
|------------|------------------------------------------|
| Frontend   | Next.js 14 (App Router), TypeScript      |
| Styling    | Tailwind CSS, Framer Motion              |
| Web3       | wagmi v2, viem, WalletConnect            |
| Charts     | Recharts                                 |
| Contracts  | Solidity 0.8.24, Hardhat                 |
| Chain      | HashKey Chain (chainId 177)              |
| Fonts      | Playfair Display, DM Sans, DM Mono       |

## Project Structure

```
yieldbridge/
├── contracts/
│   ├── YieldBridgeVault.sol         # Main vault contract
│   └── RWAAttestationRegistry.sol   # RWA proof registry
├── scripts/
│   └── deploy.ts                    # Deployment script
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Landing page
│   │   ├── dashboard/page.tsx       # User portfolio
│   │   ├── deposit/page.tsx         # Deposit/Withdraw UI
│   │   ├── analytics/page.tsx       # Charts & stats
│   │   └── api/                     # API routes
│   ├── components/
│   │   └── layout/                  # Navbar, Providers
│   ├── hooks/
│   │   └── useVault.ts              # Vault interaction hooks
│   ├── lib/
│   │   ├── wagmi.ts                 # Chain config + ABIs
│   │   └── utils.ts                 # Helpers + mock data
│   └── types/index.ts               # TypeScript types
└── package.json
```

## Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_HASHKEY_RPC_URL=https://mainnet.hsk.xyz
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_YIELDBRIDGE_VAULT_ADDRESS=0x...    # After deployment
NEXT_PUBLIC_USDT_ADDRESS=0x...                  # HashKey Chain USDT
NEXT_PUBLIC_MMF_TOKEN_ADDRESS=0x...             # Attestation registry
DEPLOYER_PRIVATE_KEY=0x...                      # Never commit!
```

### 3. Run locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Smart Contract Deployment

### Deploy to HashKey Chain Testnet (chainId 133)

```bash
# 1. Fund your deployer wallet with HSK for gas
# Testnet faucet: https://faucet.hsk.xyz

# 2. Set env vars
export DEPLOYER_PRIVATE_KEY=0x...
export USDT_ADDRESS=0x...         # Testnet USDT address

# 3. Create deployments directory
mkdir -p deployments

# 4. Compile contracts
pnpm compile:contracts

# 5. Deploy to testnet
pnpm deploy:contracts -- --network hashkeyTestnet
```

### Deploy to HashKey Chain Mainnet (chainId 177)

```bash
pnpm deploy:contracts -- --network hashkey
```

After deployment, copy the contract addresses from `deployments/177.json` into your `.env.local`.

### Deploy frontend

```bash
# Build
pnpm build

# Deploy to Vercel (recommended)
vercel --prod

# Or any Node.js host
pnpm start
```

## Contract Addresses

| Contract                 | Testnet (133) | Mainnet (177) |
|--------------------------|---------------|---------------|
| YieldBridgeVault         | TBD           | TBD           |
| RWAAttestationRegistry   | TBD           | TBD           |
| USDT                     | TBD           | See docs.hashkeychain.net |

## How the Vault Works

1. **Deposit**: User calls `deposit(usdtAmount)`. Vault mints ybUSDT at current exchange rate.
2. **Yield accrual**: `exchangeRate` increases every block proportional to `yieldBps` (4.90% APY).
3. **Oracle update**: Authorised oracle calls `updateExchangeRate()` daily with real MMF NAV data.
4. **Withdraw**: User calls `withdraw(ybUsdtAmount)`. Vault burns ybUSDT, returns USDT + yield minus 0.10% fee.
5. **Attestation**: Auditor publishes periodic on-chain proofs via `RWAAttestationRegistry`.

## Vault Parameters (Launch)

| Parameter         | Value         |
|-------------------|---------------|
| Base yield        | 4.90% APY     |
| Withdrawal fee    | 0.10%         |
| Min deposit       | 1 USDT        |
| Deposit cap       | 10,000,000 USDT |
| Receipt token     | ybUSDT (ERC-20) |

## Hackathon Track

**HashKey Chain Horizon Hackathon 2026**
- **Track**: DeFi — RWA / MMF
- **Chain**: HashKey Chain (chainId 177)
- **Team**: YieldBridge

## License

MIT
