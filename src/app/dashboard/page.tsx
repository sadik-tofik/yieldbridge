"use client";
import { useAccount, useConnect } from "wagmi";
import { injected } from "wagmi/connectors";
import Link from "next/link";
import { useUserPosition, useVaultStats, useAttestation } from "@/hooks/useVault";
import { formatUsdt, formatCompact, timeAgo, shortenAddress } from "@/lib/utils";
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Shield, ExternalLink, ArrowRight, Wallet } from "lucide-react";

function MetricCard({ label, value, sub, highlight = false }: { label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div className={`stat-card ${highlight ? "border-gold-500/20 bg-gold-500/[0.05]" : ""}`}>
      <span className="stat-label">{label}</span>
      <span className={`stat-value ${highlight ? "gold-text" : ""}`}>{value}</span>
      {sub && <span className="text-xs text-white/30 mt-0.5">{sub}</span>}
    </div>
  );
}

export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const { connect }              = useConnect();
  const pos                      = useUserPosition();
  const vault                    = useVaultStats();
  const attestation              = useAttestation();

  if (!isConnected) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mx-auto mb-6">
            <Wallet size={28} className="text-gold-400" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-white mb-3">Connect Your Wallet</h1>
          <p className="text-white/40 mb-8">Connect your wallet to view your YieldBridge portfolio and earnings.</p>
          <button onClick={() => connect({ connector: injected() })} className="btn-primary">
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="font-display text-3xl font-semibold text-white mb-1">Dashboard</h1>
          <p className="text-white/40 text-sm font-mono">{address}</p>
        </div>
        <Link href="/deposit" className="btn-primary flex items-center gap-2 text-sm">
          Deposit <ArrowRight size={16} />
        </Link>
      </div>

      {/* Position cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <MetricCard
          label="Portfolio Value"
          value={`$${formatUsdt(pos.usdtValue)}`}
          sub="in USDT"
          highlight
        />
        <MetricCard
          label="ybUSDT Balance"
          value={pos.ybUsdtBalance.toFixed(4)}
          sub="receipt tokens"
        />
        <MetricCard
          label="Yield Earned"
          value={`$${formatUsdt(pos.yieldEarned)}`}
          sub="since deposit"
        />
        <MetricCard
          label="Wallet USDT"
          value={`$${formatUsdt(pos.walletUsdt)}`}
          sub="available to deposit"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* Left column */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Position breakdown */}
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-white mb-6">Your Position</h2>

            {pos.hasPosition ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">ybUSDT balance</span>
                  <span className="font-mono text-white">{pos.ybUsdtBalance.toFixed(6)} ybUSDT</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">Current USDT value</span>
                  <span className="font-mono text-white">${formatUsdt(pos.usdtValue)}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">Exchange rate</span>
                  <span className="font-mono text-white">{vault.exchangeRate.toFixed(8)}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">Current APY</span>
                  <span className="font-mono text-emerald-400">{vault.apyPercent.toFixed(2)}%</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-white/50 text-sm">Yield earned</span>
                  <span className="font-mono text-gold-400">+${formatUsdt(pos.yieldEarned)}</span>
                </div>

                <div className="pt-4 flex gap-3">
                  <Link href="/deposit" className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm py-2.5">
                    <ArrowUpRight size={16} /> Deposit More
                  </Link>
                  <Link href="/deposit?tab=withdraw" className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm py-2.5">
                    <ArrowDownLeft size={16} /> Withdraw
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <TrendingUp size={40} className="text-gold-500/30 mx-auto mb-4" />
                <p className="text-white/40 mb-2">No active position</p>
                <p className="text-white/20 text-sm mb-6">Deposit USDT to start earning 4.90% APY</p>
                <Link href="/deposit" className="btn-primary text-sm">
                  Make your first deposit
                </Link>
              </div>
            )}
          </div>

          {/* Vault stats */}
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-white mb-6">Vault Overview</h2>
            <div className="space-y-4">
              {[
                { label: "Total Value Locked",  value: `$${formatCompact(vault.totalDeposited)}` },
                { label: "Deposit Capacity",    value: `$${formatCompact(vault.depositCap)}` },
                { label: "Capacity Used",       value: `${vault.utilizationPercent.toFixed(1)}%` },
                { label: "Annual Yield",        value: `${vault.apyPercent.toFixed(2)}%` },
                { label: "Withdrawal Fee",      value: "0.10%" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2.5 border-b border-white/[0.04] last:border-0">
                  <span className="text-white/50 text-sm">{label}</span>
                  <span className="font-mono text-white text-sm">{value}</span>
                </div>
              ))}

              {/* Capacity bar */}
              <div className="pt-2">
                <div className="flex justify-between text-xs text-white/30 mb-2">
                  <span>Vault utilisation</span>
                  <span>{vault.utilizationPercent.toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gold-gradient rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min(vault.utilizationPercent, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">

          {/* RWA Attestation */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Shield size={18} className="text-emerald-400" />
              </div>
              <div>
                <h2 className="font-semibold text-white text-sm">RWA Attestation</h2>
                <p className="text-xs text-white/40">Asset backing proof</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-white/40 text-xs">Attestations</span>
                <span className="font-mono text-white text-sm">{attestation.count}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/40 text-xs">Collateral ratio</span>
                <span className="font-mono text-emerald-400 text-sm">{attestation.collateralisationRatio.toFixed(2)}%</span>
              </div>
              {attestation.latestAttestation && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-white/40 text-xs">Last attested</span>
                    <span className="font-mono text-white text-xs">
                      {timeAgo(Number(attestation.latestAttestation.timestamp))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/40 text-xs">Attester</span>
                    <span className="font-mono text-white text-xs">
                      {shortenAddress(attestation.latestAttestation.attester)}
                    </span>
                  </div>
                  <a
                    href={attestation.latestAttestation.documentUri}
                    target="_blank" rel="noreferrer"
                    className="flex items-center gap-1.5 text-gold-400 text-xs hover:text-gold-300 transition-colors mt-2"
                  >
                    <ExternalLink size={12} /> View proof document
                  </a>
                </>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="flex items-center gap-2">
                <div className="glow-dot" />
                <span className="text-xs text-emerald-400">Fully collateralised</span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4 text-sm">Quick Links</h2>
            <div className="flex flex-col gap-2">
              {[
                { label: "HashKey Explorer",  href: `${process.env.NEXT_PUBLIC_HASHKEY_TESTNET_RPC_URL ? "https://testnet-explorer.hsk.xyz" : "https://explorer.hsk.xyz"}/address/${process.env.NEXT_PUBLIC_YIELDBRIDGE_VAULT_ADDRESS}` },
                { label: "Contract Source",   href: "https://github.com/yieldbridge/contracts" },
                { label: "Audit Report",      href: "#" },
                { label: "Documentation",     href: "#" },
              ].map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank" rel="noreferrer"
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                >
                  <span className="text-sm text-white/50 group-hover:text-white transition-colors">{label}</span>
                  <ExternalLink size={12} className="text-white/20 group-hover:text-white/50 transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
