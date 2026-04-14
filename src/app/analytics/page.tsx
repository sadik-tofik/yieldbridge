"use client";
import { useMemo } from "react";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { useVaultStats, useAttestation } from "@/hooks/useVault";
import { generateYieldHistory, formatCompact, formatUsdt, timeAgo, shortenAddress, MMF_COMPARISONS } from "@/lib/utils";
import { TrendingUp, Shield, BarChart3, Activity } from "lucide-react";

// ── Custom tooltip ────────────────────────────────────────────────
function CustomTooltip({ active, payload, label, prefix = "$", suffix = "" }: {
  active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string;
  prefix?: string; suffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl p-3 shadow-card text-xs font-mono">
      <p className="text-white/40 mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {prefix}{formatCompact(p.value)}{suffix}
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const vault       = useVaultStats();
  const attestation = useAttestation();
  const history = useMemo(() => generateYieldHistory(90, vault.totalDeposited), [vault.totalDeposited]);

  const last30  = history.slice(-30);
  const last7   = history.slice(-7);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-4xl font-semibold text-white mb-2">Analytics</h1>
        <p className="text-white/40">90-day vault performance and on-chain attestation data</p>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Current APY",     value: `${vault.apyPercent.toFixed(2)}%`,              icon: <TrendingUp size={16} />,  highlight: true  },
          { label: "Total TVL",       value: `$${formatCompact(vault.totalDeposited)}`,        icon: <BarChart3 size={16} />,   highlight: false },
          { label: "Attestations",    value: attestation.count.toString(),                     icon: <Shield size={16} />,      highlight: false },
          { label: "Collateral %",    value: `${attestation.collateralisationRatio.toFixed(1)}%`, icon: <Activity size={16} />, highlight: false },
        ].map(({ label, value, icon, highlight }) => (
          <div key={label} className={`stat-card ${highlight ? "border-gold-500/20 bg-gold-500/[0.05]" : ""}`}>
            <div className={`flex items-center gap-1.5 mb-1 ${highlight ? "text-gold-400" : "text-white/30"}`}>
              {icon}
              <span className="stat-label">{label}</span>
            </div>
            <span className={`stat-value ${highlight ? "gold-text" : ""}`}>{value}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">

        {/* TVL chart (2/3 width) */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-white">Total Value Locked</h2>
              <p className="text-white/40 text-sm">90-day history</p>
            </div>
            <span className="badge-gold">90D</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={history} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="tvlGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#F59E0B" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis
                dataKey="date"
                tickFormatter={(d) => d.slice(5)}
                tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                axisLine={false} tickLine={false}
                interval={14}
              />
              <YAxis
                tickFormatter={(v) => `$${formatCompact(v)}`}
                tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                axisLine={false} tickLine={false} width={60}
              />
              <Tooltip content={<CustomTooltip prefix="$" />} />
              <Area
                type="monotone" dataKey="tvl" name="TVL"
                stroke="#F59E0B" strokeWidth={2}
                fill="url(#tvlGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* APY chart (1/3 width) */}
        <div className="card p-6">
          <div className="mb-6">
            <h2 className="font-display text-xl font-semibold text-white">APY History</h2>
            <p className="text-white/40 text-sm">30-day trend</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={last30} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis
                dataKey="date"
                tickFormatter={(d) => d.slice(5)}
                tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                axisLine={false} tickLine={false}
                interval={9}
              />
              <YAxis
                domain={[4, 6]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                axisLine={false} tickLine={false} width={40}
              />
              <Tooltip content={<CustomTooltip prefix="" suffix="%" />} />
              <Line
                type="monotone" dataKey="apy" name="APY"
                stroke="#34D399" strokeWidth={2} dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cumulative yield bar chart */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">Cumulative Yield Generated</h2>
            <p className="text-white/40 text-sm">Last 30 days · daily yield accrual</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={last30} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => d.slice(5)}
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
              axisLine={false} tickLine={false}
              interval={4}
            />
            <YAxis
              tickFormatter={(v) => `$${formatCompact(v)}`}
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
              axisLine={false} tickLine={false} width={60}
            />
            <Tooltip content={<CustomTooltip prefix="$" />} />
            <Bar dataKey="cumulativeYield" name="Cumulative Yield" fill="#F59E0B" radius={[2, 2, 0, 0]} opacity={0.8} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Competitor comparison */}
      <div className="card p-6 mb-6">
        <div className="mb-6">
          <h2 className="font-display text-xl font-semibold text-white">APY Comparison</h2>
          <p className="text-white/40 text-sm">YieldBridge vs alternatives</p>
        </div>
        <div className="space-y-3">
          {[...MMF_COMPARISONS].sort((a, b) => b.apy - a.apy).map((item) => (
            <div key={item.name} className="flex items-center gap-4">
              <span className={`text-sm w-40 shrink-0 ${item.name === "YieldBridge" ? "text-gold-300 font-medium" : "text-white/50"}`}>
                {item.name}
              </span>
              <div className="flex-1 h-6 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full flex items-center justify-end pr-3 transition-all duration-1000 ${
                    item.name === "YieldBridge" ? "bg-gold-gradient" : "bg-white/20"
                  }`}
                  style={{ width: `${(item.apy / 5.5) * 100}%` }}
                >
                  <span className={`text-xs font-mono font-semibold ${item.name === "YieldBridge" ? "text-slate-900" : "text-white/60"}`}>
                    {item.apy.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Attestation history */}
      {attestation.latestAttestation && (
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Shield size={18} className="text-emerald-400" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-white">Latest RWA Attestation</h2>
              <p className="text-white/40 text-sm">On-chain proof of real-world asset backing</p>
            </div>
            <div className="ml-auto">
              <div className="flex items-center gap-2">
                <div className="glow-dot" />
                <span className="text-emerald-400 text-sm">Verified</span>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total NAV (USDT)", value: `$${formatCompact(Number(attestation.latestAttestation.totalNavUsdt) / 1e6)}` },
              { label: "Vault Deposits",   value: `$${formatCompact(Number(attestation.latestAttestation.totalVaultDeposits) / 1e6)}` },
              { label: "Collateral Ratio", value: `${attestation.collateralisationRatio.toFixed(2)}%` },
              { label: "Last Updated",     value: timeAgo(Number(attestation.latestAttestation.timestamp)) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/[0.03] rounded-xl p-4">
                <p className="stat-label mb-1">{label}</p>
                <p className="font-mono text-white font-semibold">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-white/30">Attester: </span>
              <span className="font-mono text-white/60">{shortenAddress(attestation.latestAttestation.attester)}</span>
            </div>
            <div>
              <span className="text-white/30">Doc hash: </span>
              <span className="font-mono text-white/60 text-xs break-all">{attestation.latestAttestation.documentHash.slice(0, 20)}…</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
