"use client";
import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useChainId } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { VAULT_ABI, ERC20_ABI, CONTRACTS } from "@/lib/wagmi";
import { ArrowDownUp, Droplets, TrendingUp, Shield, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

type Step = "idle" | "faucet" | "approve" | "deposit" | "done";

export default function DepositPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const isTestnet = chainId === 133;

  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { writeContractAsync } = useWriteContract();
  const { isLoading: isTxPending, isSuccess: isTxSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  // Read balances
  const { data: usdtBalance, refetch: refetchUsdt } = useReadContract({
    address: CONTRACTS.usdt,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: ybBalance, refetch: refetchYb } = useReadContract({
    address: CONTRACTS.vault,
    abi: VAULT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: CONTRACTS.usdt,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address ? [address, CONTRACTS.vault] : undefined,
    query: { enabled: !!address },
  });

  const { data: apy } = useReadContract({
    address: CONTRACTS.vault,
    abi: VAULT_ABI,
    functionName: "yieldBps",
  });

  const { data: totalDeposited } = useReadContract({
    address: CONTRACTS.vault,
    abi: VAULT_ABI,
    functionName: "totalDeposited",
  });

  useEffect(() => {
    if (isTxSuccess) {
      refetchUsdt();
      refetchYb();
      refetchAllowance();
      if (step === "deposit") setStep("done");
      else if (step === "faucet" || step === "approve") setStep("idle");
      setTxHash(undefined);
    }
  }, [isTxSuccess]);

  const usdtFormatted = usdtBalance ? parseFloat(formatUnits(usdtBalance as bigint, 6)).toFixed(2) : "0.00";
  const ybFormatted   = ybBalance   ? parseFloat(formatUnits(ybBalance as bigint, 18)).toFixed(4) : "0.0000";
  const apyFormatted  = apy         ? (Number(apy) / 100).toFixed(2) : "4.50";
  const tvlFormatted  = totalDeposited ? parseFloat(formatUnits(totalDeposited as bigint, 6)).toLocaleString() : "0";

  const amountBig = amount ? parseUnits(amount, 6) : 0n;
  const hasEnoughAllowance = allowance && amountBig > 0n && (allowance as bigint) >= amountBig;

  async function handleFaucet() {
    if (!address) return;
    setStep("faucet");
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.usdt,
        abi: [...ERC20_ABI, { name: "faucet", type: "function", stateMutability: "nonpayable", inputs: [], outputs: [] }] as const,
        functionName: "faucet",
      });
      setTxHash(hash);
    } catch (e) {
      setStep("idle");
    }
  }

  async function handleApprove() {
    if (!address || !amountBig) return;
    setStep("approve");
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.usdt,
        abi: ERC20_ABI,
        functionName: "approve",
        args: [CONTRACTS.vault, amountBig],
      });
      setTxHash(hash);
    } catch (e) {
      setStep("idle");
    }
  }

  async function handleDeposit() {
    if (!address || !amountBig) return;
    setStep("deposit");
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.vault,
        abi: VAULT_ABI,
        functionName: "deposit",
        args: [amountBig],
      });
      setTxHash(hash);
    } catch (e) {
      setStep("idle");
    }
  }

  const isLoading = isTxPending && !!txHash;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-lg mx-auto space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-display font-bold text-white">Deposit & Earn</h1>
          <p className="text-white/50">Deposit USDT and earn real-world MMF yield on HashKey Chain</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Current APY", value: `${apyFormatted}%`, icon: TrendingUp, color: "text-emerald-400" },
            { label: "TVL", value: `$${tvlFormatted}`, icon: Shield, color: "text-gold-400" },
            { label: "Your ybUSDT", value: ybFormatted, icon: ArrowDownUp, color: "text-blue-400" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card rounded-xl p-3 text-center border border-white/5">
              <Icon size={16} className={`${color} mx-auto mb-1`} />
              <p className={`text-lg font-bold ${color}`}>{value}</p>
              <p className="text-xs text-white/40">{label}</p>
            </div>
          ))}
        </div>

        {/* Faucet card — testnet only */}
        {isTestnet && (
          <div className="card rounded-2xl p-5 border border-blue-500/20 bg-blue-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Droplets size={18} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Get Test USDT</p>
                  <p className="text-xs text-white/40">Your balance: {usdtFormatted} USDT</p>
                </div>
              </div>
              <button
                onClick={handleFaucet}
                disabled={isLoading && step === "faucet"}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-300 text-sm font-medium hover:bg-blue-500/30 transition-colors disabled:opacity-50"
              >
                {isLoading && step === "faucet" ? (
                  <><Loader2 size={14} className="animate-spin" /> Minting...</>
                ) : (
                  <>+10,000 USDT</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Deposit card */}
        <div className="card rounded-2xl p-6 border border-white/10 space-y-5">
          <h2 className="text-lg font-semibold text-white">Deposit USDT</h2>

          {/* Amount input */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-white/40">Amount</span>
              <button
                className="text-gold-400 hover:text-gold-300 transition-colors"
                onClick={() => usdtBalance && setAmount(formatUnits(usdtBalance as bigint, 6))}
              >
                Max: {usdtFormatted} USDT
              </button>
            </div>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-lg font-mono focus:outline-none focus:border-gold-500/50 transition-colors pr-20"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 font-medium">USDT</span>
            </div>
          </div>

          {/* You receive */}
          {amount && parseFloat(amount) > 0 && (
            <div className="bg-white/3 rounded-xl p-3 flex justify-between text-sm">
              <span className="text-white/40">You receive</span>
              <span className="text-emerald-400 font-mono font-medium">~{parseFloat(amount).toFixed(4)} ybUSDT</span>
            </div>
          )}

          {/* Action button */}
          {!isConnected ? (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm">
              <AlertCircle size={16} /> Connect your wallet to deposit
            </div>
          ) : step === "done" ? (
            <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 size={18} /> Deposit successful! Your ybUSDT is earning yield.
            </div>
          ) : !hasEnoughAllowance ? (
            <button
              onClick={handleApprove}
              disabled={!amount || parseFloat(amount) <= 0 || (isLoading && step === "approve")}
              className="w-full btn-primary py-3 text-base font-semibold disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {isLoading && step === "approve" ? (
                <><Loader2 size={18} className="animate-spin" /> Approving...</>
              ) : (
                "Approve USDT"
              )}
            </button>
          ) : (
            <button
              onClick={handleDeposit}
              disabled={!amount || parseFloat(amount) <= 0 || (isLoading && step === "deposit")}
              className="w-full btn-primary py-3 text-base font-semibold disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {isLoading && step === "deposit" ? (
                <><Loader2 size={18} className="animate-spin" /> Depositing...</>
              ) : (
                "Deposit USDT"
              )}
            </button>
          )}

          {/* Tx pending notice */}
          {isLoading && txHash && (
            <div className="text-xs text-center text-white/30">
              Tx:{" "}
              <a
                href={`${isTestnet ? "https://testnet-explorer.hsk.xyz" : "https://explorer.hsk.xyz"}/tx/${txHash}`}
                target="_blank" rel="noreferrer"
                className="text-gold-400 hover:underline font-mono"
              >
                {txHash.slice(0, 10)}...{txHash.slice(-6)}
              </a>
            </div>
          )}
        </div>

        {/* Info footer */}
        <p className="text-center text-xs text-white/20">
          ybUSDT automatically appreciates as yield accrues. No lock-up. Withdraw anytime.
        </p>
      </div>
    </div>
  );
}
