"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from "wagmi";
import { injected } from "wagmi/connectors";
import { cn, shortenAddress } from "@/lib/utils";
import { hashkeyMainnet, hashkeyTestnet } from "@/lib/wagmi";
import { useState } from "react";
import { TrendingUp, BarChart3, Shield, Menu, X, ChevronDown, LogOut, Copy, ExternalLink } from "lucide-react";

const NAV_LINKS = [
  { href: "/",          label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/deposit",   label: "Deposit" },
  { href: "/analytics", label: "Analytics" },
];

export function Navbar() {
  const pathname              = usePathname();
  const { address, isConnected } = useAccount();
  const { connect }           = useConnect();
  const { disconnect }        = useDisconnect();
  const chainId               = useChainId();
  const { switchChain }       = useSwitchChain();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);

  const wrongChain = isConnected && chainId !== hashkeyMainnet.id && chainId !== 133;

  const copyAddress = () => {
    if (address) { navigator.clipboard.writeText(address); }
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gold-gradient flex items-center justify-center shadow-gold group-hover:shadow-gold-lg transition-shadow">
              <TrendingUp size={16} className="text-slate-900" strokeWidth={2.5} />
            </div>
            <span className="font-display text-lg font-semibold gold-text">YieldBridge</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  pathname === href
                    ? "text-gold-400 bg-gold-500/10"
                    : "text-white/50 hover:text-white hover:bg-white/5"
                )}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {wrongChain && (
              <button
                onClick={() => switchChain({ chainId: hashkeyMainnet.id })}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors"
              >
                Switch to HashKey
              </button>
            )}

            {isConnected && address ? (
              <div className="relative">
                <button
                  onClick={() => setWalletOpen(!walletOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-gold-500/30 transition-all duration-200"
                >
                  <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  <span className="text-sm font-mono text-white/80">{shortenAddress(address)}</span>
                  <ChevronDown size={14} className="text-white/40" />
                </button>

                {walletOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 card border border-white/10 shadow-card rounded-xl overflow-hidden z-50">
                    <div className="p-3 border-b border-white/5">
                      <p className="text-xs text-white/40 mb-1">Connected wallet</p>
                      <p className="font-mono text-sm text-white">{shortenAddress(address)}</p>
                    </div>
                    <div className="p-2 flex flex-col gap-1">
                      <button onClick={copyAddress} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors w-full text-left">
                        <Copy size={14} /> Copy address
                      </button>
                      <a
                        href={`${chainId === 133 ? hashkeyTestnet.blockExplorers.default.url : hashkeyMainnet.blockExplorers.default.url}/address/${address}`}
                        target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <ExternalLink size={14} /> View on explorer
                      </a>
                      <button
                        onClick={() => { disconnect(); setWalletOpen(false); }}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors w-full text-left"
                      >
                        <LogOut size={14} /> Disconnect
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => connect({ connector: injected() })}
                className="btn-primary text-sm py-2 px-4"
              >
                Connect Wallet
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/5 bg-slate-950/95 px-4 py-4 flex flex-col gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                pathname === href ? "text-gold-400 bg-gold-500/10" : "text-white/60 hover:text-white"
              )}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
