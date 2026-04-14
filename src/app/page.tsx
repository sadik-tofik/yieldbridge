"use client";
import Link from "next/link";
import { useVaultStats } from "@/hooks/useVault";
import { formatCompact, formatPercent, MMF_COMPARISONS } from "@/lib/utils";
import { TrendingUp, Shield, Zap, ArrowRight, CheckCircle, Globe, Lock } from "lucide-react";

export default function HomePage() {
  const stats = useVaultStats();

  return (
    <div className="overflow-hidden">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-4 pt-20 pb-32">

        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gold-500/5 blur-[120px]" />
          <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-amber-400/3 blur-[80px]" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-300 text-sm font-medium mb-8 animate-fade-in">
            <div className="glow-dot" />
            Live on HashKey Chain · 4.90% APY
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl md:text-7xl font-semibold leading-[1.05] mb-6 animate-fade-up">
            Real-World Yield,<br />
            <span className="gold-text">Fully On-Chain.</span>
          </h1>

          <p className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up animation-delay-100">
            Deposit USDT and earn institutional Money Market Fund returns—
            backed by real assets, redeemable instantly, transparent on HashKey Chain.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up animation-delay-200">
            <Link href="/deposit" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              Start Earning <ArrowRight size={18} />
            </Link>
            <Link href="/analytics" className="btn-secondary flex items-center gap-2 text-base">
              View Analytics
            </Link>
          </div>

          {/* Live stats strip */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-up animation-delay-300">
            {[
              { label: "Current APY",       value: `${stats.apyPercent.toFixed(2)}%`,            highlight: true  },
              { label: "Total Value Locked", value: `$${formatCompact(stats.totalDeposited)}`,     highlight: false },
              { label: "Capacity Used",      value: `${stats.utilizationPercent.toFixed(1)}%`,    highlight: false },
              { label: "Exchange Rate",      value: `${stats.exchangeRate.toFixed(6)} USDT`,       highlight: false },
            ].map(({ label, value, highlight }) => (
              <div key={label} className={`stat-card text-center ${highlight ? "border-gold-500/20 bg-gold-500/5" : ""}`}>
                <span className="stat-label">{label}</span>
                <span className={`stat-value text-xl ${highlight ? "gold-text" : ""}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">How YieldBridge Works</h2>
            <p className="text-white/40 text-lg">Three steps to institutional yield</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step:  "01",
                icon:  <Globe size={24} />,
                title: "Deposit USDT",
                desc:  "Connect your wallet and deposit any amount of USDT. You receive ybUSDT receipt tokens representing your share of the vault.",
              },
              {
                step:  "02",
                icon:  <TrendingUp size={24} />,
                title: "Yield Accrues",
                desc:  "Your USDT is deployed into institutional MMFs earning 4.9% APY. Yield accrues every block, updating your ybUSDT exchange rate.",
              },
              {
                step:  "03",
                icon:  <Zap size={24} />,
                title: "Withdraw Anytime",
                desc:  "Burn your ybUSDT to receive USDT + all accrued yield, instantly. No lock-up, no minimum duration, no hidden delays.",
              },
            ].map(({ step, icon, title, desc }) => (
              <div key={step} className="card-hover p-8 relative group">
                <div className="absolute top-6 right-6 font-display text-5xl font-bold text-white/5 group-hover:text-gold-500/10 transition-colors">
                  {step}
                </div>
                <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 mb-6">
                  {icon}
                </div>
                <h3 className="font-display text-xl font-semibold text-white mb-3">{title}</h3>
                <p className="text-white/50 leading-relaxed text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comparison table ─────────────────────────────────────── */}
      <section className="py-24 px-4 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">Best Yield in Its Class</h2>
            <p className="text-white/40 text-lg">How YieldBridge stacks up against alternatives</p>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-6 py-4 text-xs text-white/40 uppercase tracking-widest font-medium">Product</th>
                    <th className="text-right px-6 py-4 text-xs text-white/40 uppercase tracking-widest font-medium">APY</th>
                    <th className="text-right px-6 py-4 text-xs text-white/40 uppercase tracking-widest font-medium hidden md:table-cell">Min. Deposit</th>
                    <th className="text-right px-6 py-4 text-xs text-white/40 uppercase tracking-widest font-medium hidden sm:table-cell">Liquidity</th>
                    <th className="text-center px-6 py-4 text-xs text-white/40 uppercase tracking-widest font-medium hidden lg:table-cell">On-Chain</th>
                  </tr>
                </thead>
                <tbody>
                  {MMF_COMPARISONS.map((item, i) => (
                    <tr
                      key={item.name}
                      className={`border-b border-white/[0.03] transition-colors ${
                        item.name === "YieldBridge"
                          ? "bg-gold-500/[0.06] border-gold-500/10"
                          : "hover:bg-white/[0.02]"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {item.name === "YieldBridge" && (
                            <span className="badge-gold text-xs">You are here</span>
                          )}
                          <span className={`font-medium ${item.name === "YieldBridge" ? "text-gold-300" : "text-white/70"}`}>
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-mono font-semibold ${
                          item.apy >= 4.5 ? "text-emerald-400" : item.apy >= 3 ? "text-white/70" : "text-white/30"
                        }`}>
                          {item.apy.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-white/50 text-sm hidden md:table-cell">
                        {item.minInvestment === 0 ? "None" : item.minInvestment >= 1_000_000
                          ? `$${(item.minInvestment / 1_000_000).toFixed(0)}M`
                          : item.minInvestment >= 1_000 ? `$${item.minInvestment / 1_000}K` : `$${item.minInvestment}`}
                      </td>
                      <td className="px-6 py-4 text-right text-white/50 text-sm hidden sm:table-cell">{item.liquidity}</td>
                      <td className="px-6 py-4 text-center hidden lg:table-cell">
                        {item.onChain
                          ? <CheckCircle size={16} className="text-emerald-400 mx-auto" />
                          : <span className="text-white/20 text-sm">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust features ───────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">Built for Trust</h2>
            <p className="text-white/40 text-lg">Institutional-grade security on a public blockchain</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Shield size={22} />,     title: "RWA Attestations",    desc: "Every deposit is backed by real-world MMF assets. On-chain attestations updated regularly with document proofs." },
              { icon: <Lock size={22} />,        title: "Non-Custodial",       desc: "You keep control of your funds at all times. The vault smart contract is open source and verified on HashKey Chain." },
              { icon: <TrendingUp size={22} />,  title: "Real Yield",          desc: "4.90% APY sourced from institutional money market funds—not emissions or unsustainable token incentives." },
              { icon: <Zap size={22} />,         title: "Instant Redemption",  desc: "No lock-up periods. Redeem your ybUSDT for USDT + yield in a single transaction, any time." },
              { icon: <Globe size={22} />,       title: "HashKey Chain Native", desc: "Built on HashKey Chain—the only SFC-licensed L2. Regulatory compliant infrastructure from the ground up." },
              { icon: <CheckCircle size={22} />, title: "Transparent Pricing", desc: "The ybUSDT exchange rate updates every block. You can verify your yield accrual on-chain at any moment." },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="card-hover p-6">
                <div className="w-10 h-10 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 mb-4">
                  {icon}
                </div>
                <h3 className="font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative card border-gold-500/20 bg-gold-500/[0.04] p-12 text-center overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gold-500/10 blur-[60px]" />
            </div>
            <h2 className="font-display text-4xl font-semibold text-white mb-4 relative">
              Start earning <span className="gold-text">4.90% APY</span> today.
            </h2>
            <p className="text-white/50 mb-8 text-lg relative">
              No minimum. No lock-up. Withdraw anytime.
            </p>
            <Link href="/deposit" className="btn-primary inline-flex items-center gap-2 text-base px-10 py-4 relative">
              Deposit USDT <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
